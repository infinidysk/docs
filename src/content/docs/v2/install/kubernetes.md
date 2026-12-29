---
title: Run on Kubernetes with Helm
description: Install infinidysk 2.x on Kubernetes with the official OCI Helm chart, configure secrets and storage, and optionally share the FUSE mount.
---

infinidysk ships an official Helm chart as an OCI package alongside every 2.x release: `oci://ghcr.io/infinidysk/charts/infinidysk`.

By default, the pod runs non-root and serves WebDAV, the SABnzbd API and the UI on port 3000 (compatible with the Restricted Pod Security standard). The built-in FUSE mount is an explicit, privileged opt-in.

## Requirements

- **Helm 4.** Helm 3 is not tested.
- Linux x64 or arm64 nodes.
- Persistent storage for `/config` with working file locks (a local or block storage class; do not assume arbitrary NFS or `ReadWriteMany` works for SQLite or `/config/infinidysk.lock`).
- For FUSE: a node and namespace policy that allow privileged pods, `hostPath` volumes and `/dev/fuse` on the node.
- For optional resources: an Ingress controller, Gateway API CRDs with a Gateway, or the Prometheus Operator. The chart installs none of them.

## Install

Pick a version from the [2.x releases](https://github.com/infinidysk/infinidysk/releases?q=tag%3Av2). The chart version is the release tag without the leading `v` (for example `2.4.0`). There is no `latest` chart tag.

Install with the chart defaults (non-root WebDAV mode):

```sh
CHART_VERSION=2.4.0
helm upgrade --install infinidysk oci://ghcr.io/infinidysk/charts/infinidysk \
  --version "${CHART_VERSION}" \
  --namespace infinidysk --create-namespace \
  --timeout 15m --wait
```

To customize settings, secrets, FUSE or Ingress from the sections below, save them to `values.yaml` and pass `--values values.yaml` to the command above.

Open the UI through a private port-forward to complete first-run setup before exposing an Ingress or HTTPRoute:

```sh
kubectl --namespace infinidysk port-forward service/infinidysk 3000:3000
```

:::note[Long 1.x imports]
Helm 4's default watcher fails if a Deployment passes its 600-second progress deadline. For a large [upgrade from 1.x](/v2/upgrade/), replace `--timeout 15m --wait` with `--wait=legacy --timeout 60m`. A Helm timeout stops Helm only; the pod keeps importing.
:::

## Secrets and settings

Manage credentials in Kubernetes Secrets rather than plaintext values files:

| Chart value | What the Secret holds |
|-------------|-----------------------|
| `existingEnvSecret` | Application environment variables verbatim (for example `INFINIDYSK_ADMIN_USERNAME`, `INFINIDYSK_ADMIN_PASSWORD`, `INFINIDYSK__PROVIDERS`, `INFINIDYSK__ARR_INSTANCES`). |
| `database.existingSecret` | PostgreSQL URL under `database.key` (default `url`). Overrides `/config/database.toml` without copying SQLite data. |
| `adminApiKey.existingSecret` | Admin API key (`auth.api_key`) under `adminApiKey.key` (default `api-key`). Required when `serviceMonitor.enabled: true`. |

Create an environment Secret from files so credentials stay out of shell history. Do this before the install. A Secret needs the namespace to exist:

```sh
kubectl create namespace infinidysk
kubectl --namespace infinidysk create secret generic infinidysk-env \
  --from-file=INFINIDYSK__PROVIDERS=./providers.json \
  --from-file=INFINIDYSK_ADMIN_USERNAME=./admin-username \
  --from-file=INFINIDYSK_ADMIN_PASSWORD=./admin-password
```

The files must not end with a newline, because the newline becomes part of the value. Use an editor that adds none. In Bash or Zsh you can also type the value without showing it or saving it in the history. Run this, type the password and press Enter:

```sh
read -rs value && printf '%s' "$value" > admin-password && unset value
```

Then name the Secret in `values.yaml`. Without this line the chart does not use it:

```yaml
existingEnvSecret: infinidysk-env
```

`secretSettings` works like `settings` below, but the chart stores the values in a Secret it creates. They still appear in your values file and in Helm's release storage, so a Secret you manage is safer.

Non-secret settings can go in the flat `settings` map using dotted paths from [Environment variables](/v2/reference/environment/#all-settings):

```yaml
settings:
  network.public_url: https://infinidysk.example.com
  queue.concurrency: 3
  maintenance.window:
    start: "03:00"
    end: "06:00"
```

The chart turns each entry into an `INFINIDYSK__…` variable. Changing an external Secret does not automatically restart the pod; run `kubectl --namespace infinidysk rollout restart deployment/infinidysk` afterwards.

## Share the FUSE mount

:::caution[Prepare the node first]
- Create the host directory yourself, for example `/var/lib/infinidysk-mount`. The chart does not create it, and the pod does not start without it.
- The directory must be on a shared mount, or other pods see an empty folder.
- At startup infinidysk detaches whatever is mounted at `infinidysk` inside that directory. Make sure nothing else uses it. The [chart README](https://github.com/infinidysk/infinidysk/blob/main/charts/infinidysk/README.md#sharing-the-fuse-mount) has a check to run before the first install.
:::

A FUSE mount reaches other pods only through a shared directory on the **same node**. Pin infinidysk and every consumer pod (Arrs, media server) to the same node:

```yaml
fuse:
  enabled: true
  hostMountPath: /var/lib/infinidysk-mount
nodeSelector:
  kubernetes.io/hostname: your-linux-node
```

On each Arr or media server pod, mount the same host path with `HostToContainer` propagation:

```yaml
nodeSelector:
  kubernetes.io/hostname: your-linux-node
containers:
  - name: media-server
    volumeMounts:
      - name: infinidysk-mount
        mountPath: /mnt
        mountPropagation: HostToContainer
volumes:
  - name: infinidysk-mount
    hostPath:
      path: /var/lib/infinidysk-mount
      type: Directory
```

The library is at `/mnt/infinidysk` in both pods. Turning `fuse.enabled: true` runs the infinidysk container privileged as root and mounts `/dev/fuse`, `/sys/devices/virtual/bdi` and the host path with `Bidirectional` propagation. Rootless FUSE and device-plugin FUSE are not supported.

If you stay on the default `fuse.enabled: false`, read the library over [WebDAV](/v2/operate/webdav/) or with [STRM imports](/v2/install/import-strategy/).

STRM imports and [library folders](/v2/operate/library-folders/) need your media volume in the pod. Add it with `extraVolumes` and `extraVolumeMounts`, at the path your Arrs use. For STRM, also turn on the strategy and set a [public URL](/v2/operate/reverse-proxy/#public-url) your media server can reach. Leave out `settings` when you only need the library folders:

```yaml
settings:
  imports.strategy: strm
  imports.strm_dir: /data/completed-downloads
  network.public_url: https://infinidysk.example.com
extraVolumes:
  - name: media
    persistentVolumeClaim:
      claimName: media
extraVolumeMounts:
  - name: media
    mountPath: /data
```

## Storage and single-replica rule

- The chart always runs one pod. Never run two releases against the same `/config` claim or host mount directory.
- An upgrade stops the old pod before it starts the new one (`strategy: Recreate`), so expect a short gap. If a new pod starts while an old one is still stopping, it waits: infinidysk holds `/config/infinidysk.lock` until it has shut down and unmounted.
- The `/config` PVC (`<release>-config`) is kept on uninstall. Back up before upgrading; `helm rollback` does not roll back the database.
- The chart sets a readiness probe on `/healthz` and intentionally sets no startup or liveness probe, so long 1.x imports or retries are never killed mid-run.

## Ingress, Gateway API and Prometheus

All three are off by default:

```yaml
settings:
  network.public_url: https://infinidysk.example.com

ingress:
  enabled: true
  className: your-class
  host: infinidysk.example.com
  tlsSecret: infinidysk-tls

httpRoute:
  enabled: true
  parentRefs:
    - name: your-gateway
      namespace: your-gateway-namespace
  hostnames:
    - infinidysk.example.com

adminApiKey:
  existingSecret: infinidysk-admin-api
serviceMonitor:
  enabled: true
  labels:
    release: your-prometheus
```

Playback uses long HTTP responses. Turn off response buffering and raise read and idle timeouts in your Ingress controller or Gateway; see [Reverse proxy](/v2/operate/reverse-proxy/#streaming-live-updates-and-uploads).

For every chart value and full pre-migration host-mount checks, see [`charts/infinidysk/README.md`](https://github.com/infinidysk/infinidysk/blob/main/charts/infinidysk/README.md) and [`values.yaml`](https://github.com/infinidysk/infinidysk/blob/main/charts/infinidysk/values.yaml) in the repository.
