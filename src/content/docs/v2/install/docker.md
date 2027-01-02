---
title: Run with Docker
description: Start a new infinidysk 2.x install with Docker Compose.
next: { label: Usenet providers, link: /v2/install/providers/ }
---

This sets up a new 2.x install. Coming from 1.x? Follow [Upgrade from 1.x](/v2/upgrade/) instead, so your library and history carry over.

## Before you start

You need:

- A Linux host on x64 or arm64, with Docker Compose.
- `/dev/fuse` on that host, for the mount. Without it, infinidysk serves [WebDAV](/v2/operate/webdav/) only.
- An account at a Usenet provider, or a TorBox or Real-Debrid account for [torrents](/v2/torrents/debrid-accounts/). One of them is enough.
- Something that sends NZBs or torrents: an Arr with an indexer, [AIOStreams](/v2/install/stremio/) for NZBs, or files that you add yourself.

## Compose file

```yaml
services:
  infinidysk:
    image: ghcr.io/infinidysk/infinidysk-next:latest
    container_name: infinidysk
    restart: unless-stopped
    # pid: host # optional: name the processes that read the mount, see Logs and traces
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Etc/UTC # your time zone, e.g. Europe/Oslo; the maintenance window follows it
    ports:
      - "3000:3000"
    volumes:
      - ./config:/config
      - /mnt:/mnt:rshared
      - /sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw
    devices:
      - /dev/fuse:/dev/fuse
    cap_add:
      - SYS_ADMIN
    security_opt:
      - apparmor:unconfined
```

Change these values before you start it:

- **`PUID` and `PGID`:** the user and group that own the files in the mount. Use the user and group that your Arrs run as.
- **`TZ`:** your time zone.
- **`/mnt`:** the folder that holds the mount, which is `/mnt/infinidysk`. To mount somewhere else, change this line and set `INFINIDYSK__MOUNT__DIR`.

Without `/dev/fuse`, leave out `devices`, `cap_add`, `security_opt` and the last two volumes, and [turn the mount off](/v2/operate/webdav/#without-fuse).

`latest` follows the newest stable 2.x release. To stay on one release, use its `v2.x.y` tag. To try changes before they are released, use `edge`; see [Image](/v2/#image).

## First start

1. Run `docker compose up -d`.
2. Open `http://<host>:3000` and create the admin account.
3. Add your [Usenet providers](/v2/install/providers/) or connect a [debrid account](/v2/torrents/debrid-accounts/).
4. Choose between symlinks and STRM files. See [Choose an import strategy](/v2/install/import-strategy/).
5. Plan your folders. See [Which path goes where](/v2/install/paths/).
6. Connect your Arrs. See [Connect Arr instances](/v2/install/connect-arr/), and for torrents [Use torrents with Sonarr and Radarr](/v2/torrents/sonarr-radarr/). With only a debrid account, skip the SABnzbd part.
7. Share the mount or public URL with your media server. See [Connect your media server](/v2/install/media-servers/).

:::caution
Create the admin account before you expose port 3000 to an untrusted network. Until an admin exists, anyone who reaches the page can create one. To create it from the Compose file instead, see [Unattended deployment](/v2/install/unattended/).
:::

## Update

When the `image:` line names one release (a `v2.x.y` tag), change the tag to the new release first. With `latest` or `edge` there is nothing to change.

Make a backup first, of [SQLite](/v2/operate/backups/#before-an-update) or [PostgreSQL](/v2/operate/postgresql/#backups-on-postgresql). Some releases change the database, and an older version cannot open it afterwards. To go back, you then need the backup as well as the old tag.

Then pull the new image and recreate the container:

```bash
docker compose pull
docker compose up -d
```

A container never updates itself. The System page shows **Container image** on its **Updates** line and tells you when a new release is out. See [Update infinidysk](/v2/operate/updates/).

## Where things are

- **Port 3000** serves the UI, the SABnzbd API, the qBittorrent API for torrents and WebDAV.
- **The mount** is at `/mnt/infinidysk` by default. Change it under Settings > Delivery > Mount, or with `INFINIDYSK__MOUNT__DIR`. It is not your library: your Arrs and media server use normal folders. See [Which path goes where](/v2/install/paths/).
- **The database** is `/config/infinidysk.sqlite`. To use PostgreSQL instead, see [Move to PostgreSQL](/v2/operate/postgresql/).
- **Logs** go to `/config/logs/infinidysk.log` and the System page.

The full list is in [Ports, paths and mount layout](/v2/reference/paths/).

## FUSE in Docker

- `/dev/fuse`, `SYS_ADMIN` and `apparmor:unconfined` let the container mount. Without `/dev/fuse`, 2.x logs a warning and serves [WebDAV](/v2/operate/webdav/) only. WebDAV-only setups can [turn the mount off](/v2/operate/webdav/#without-fuse) and drop these.
- `:rshared` on the parent directory makes the mount visible on the host and in other containers. They bind it with `:rslave`; see [Connect your media server](/v2/install/media-servers/).
- The `/sys/devices/virtual/bdi` volume lets infinidysk raise the kernel's readahead for the mount. It is optional; see [Readahead volume](#readahead-volume).

### Readahead volume

The mount works without this volume. It only makes sequential reads faster.

- The kernel limits how far ahead it reads on a FUSE mount with a per-mount setting, `read_ahead_kb`. The default is 128 KB, and infinidysk cannot ask for more at mount time.
- The only way to change it is to write to `/sys/class/bdi/<device>/read_ahead_kb`, which points into `/sys/devices/virtual/bdi`.
- Docker mounts `/sys` read-only, so that write fails. With rootful Docker, binding `/sys/devices/virtual/bdi` with `:rw` makes only that directory writable; the rest of `/sys` stays read-only.

With 128 KB, a player reading a file from start to end sends many small reads to infinidysk. A larger window means fewer, larger reads, and more of the file is on its way before the player asks for it. That gives smoother playback, mostly on high-bitrate files.

The value comes from the preset under Settings > Delivery > Performance, or from `performance.fuse_max_readahead_kb` (see [Environment variables](/v2/reference/environment/)).

If infinidysk cannot write the readahead setting, it logs `FUSE readahead could not be set from this process` (older versions say `FUSE readahead stays at the kernel default`). The mount still works, but this warning does not establish whether an external service tunes it later.

The bind-mount advice above assumes rootful Docker. Rootless Docker may lack access to host-owned tuning files even with `SYS_ADMIN`. The background limits do not need this volume: infinidysk sets them when it mounts. See [FUSE tuning warnings](/v2/help/troubleshooting/#warning-fuse-readahead-stays-at-the-kernel-default) for rootless limitations and external tuning.

## Health check

The image has a built-in health check, so the compose file needs no `healthcheck:` block. `docker ps` shows the container as `starting`, `healthy` or `unhealthy`.

Healthy means all of these hold:

- The server answers on its port.
- The database answers.
- The import worker runs.
- The mount is mounted and answers. Without `/dev/fuse`, or with the built-in mount turned off, the mount is not checked.

A normal start turns healthy within seconds. The first start after an [upgrade from 1.x](/v2/upgrade/run/) stays `starting` until the import is done. If the import takes longer than the 10-minute start period, the container shows `unhealthy` until it ends.

The check runs inside the container, so it cannot see whether `:rshared` carries the mount to the host. Check that once from your media server; see [Connect your media server](/v2/install/media-servers/#share-the-mount).

### Wait for the mount

Containers that read the mount can wait until infinidysk is healthy:

```yaml
services:
  plex:
    depends_on:
      infinidysk:
        condition: service_healthy
```

`docker compose up` then starts the media server after the mount is up. If infinidysk turns unhealthy first, for example during a long 1.x import, Compose does not start the media server. Run `docker compose up -d` again once infinidysk is healthy.

### Change the timing

The built-in check runs every 30 seconds and marks the container unhealthy after 3 failures in a row. Override it in the compose file:

```yaml
services:
  infinidysk:
    healthcheck:
      interval: 15s
      retries: 5
```

### What it asks

The check runs `infinidysk healthcheck`, which asks `GET /healthz` on the address in `INFINIDYSK_LISTEN` and exits 0 when healthy, 1 otherwise. It needs no `curl` and never reads the mount itself, so a stuck mount cannot hang it.

`/healthz` answers without sign-in and shows no settings or secrets. It answers 200 when healthy and 503 while starting or unhealthy:

```json
{"status":"healthy","checks":{"database":"pass","mount":"pass","queue":"pass"}}
```

Each check is `pass`, `fail`, `pending` (not ready yet) or `off` (does not apply, for example `mount` without `/dev/fuse` or with the built-in mount turned off). During the first start after an upgrade, the body has one `import` check instead. The reason a check fails is in the [log](/v2/operate/logs-traces/), not in the answer.
