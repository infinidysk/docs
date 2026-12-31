---
title: Troubleshooting
description: Fix common mount, upgrade and library problems in infinidysk 2.x.
---

## Mount

### The mount is empty or missing

- Check the log for a warning about `/dev/fuse`. Without it 2.x serves WebDAV only. Add the device, `SYS_ADMIN` and `apparmor:unconfined` as in the [compose file](/v2/install/docker/#compose-file). If you only use WebDAV, [turn the built-in mount off](/v2/operate/webdav/#without-fuse) instead.
- The mount shows on the host and in other containers only when the parent directory is bound with `:rshared` here and `:rslave` in the readers. See [Share the mount](/v2/install/media-servers/#share-the-mount). On Kubernetes, see [Warning: FUSE mount is visible only inside this container](#warning-fuse-mount-is-visible-only-inside-this-container).
- After a crash, readers see "Transport endpoint is not connected" until infinidysk starts again.

### Warning: FUSE mount is visible only inside this container

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

At startup, infinidysk checks whether the mount's parent mount is private. A private parent keeps the mount inside the infinidysk container, so the host, your media server and your Arrs see an empty folder. The check runs in Docker and Podman, on Kubernetes, and in LXC or systemd-nspawn containers. Older versions checked only in Docker and Podman. The warning names the fix for the container it found:

- **Docker or Podman:** bind the parent directory with `:rshared`, for example `/mnt:/mnt:rshared`, as in the [compose file](/v2/install/docker/#compose-file).
- **Kubernetes:** set `mountPropagation: Bidirectional` on the volume mount that holds the mount, and run the container privileged. Kubernetes allows `Bidirectional` only in a privileged container.

```yaml
containers:
  - name: infinidysk
    securityContext:
      privileged: true
    volumeMounts:
      - name: mnt
        mountPath: /mnt
        mountPropagation: Bidirectional
volumes:
  - name: mnt
    hostPath:
      path: /mnt
```

Pods that read the mount, such as your media server, mount the same host path with `mountPropagation: HostToContainer`.

### Warning: FUSE readahead stays at the kernel default

This section also covers `FUSE readahead could not be set from this process`. The warning describes infinidysk's own tuning attempt, not a failed mount. At the kernel's default of 128 KB, read throughput can be lower.

With rootful Docker, add `/sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw` for readahead, as in the [compose file](/v2/install/docker/#compose-file).

With rootless Docker, container root and `SYS_ADMIN` do not grant host-root permissions. A `:rw` bind does not make host-root-owned sysfs files writable by the container. Do not add it solely to silence this warning. A host administrator can set the mount's BDI `read_ahead_kb` from the host. Recheck the value after each remount.

`FUSE kernel limits` reports a one-time reading after the app's tuning attempt. It may precede a host service's update. infinidysk does not reread these limits or monitor that service, so confirm external tuning from the live kernel values and the service's own status. A startup warning does not prove external tuning failed. [Readahead volume](/v2/install/docker/#readahead-volume) explains the rootful bind mount.

### Warning: FUSE background limits are not the configured ones

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

infinidysk gives the kernel its background limits when it mounts: `performance.fuse_max_background` from the performance preset, and a congestion threshold of three quarters of it. They hold from the first read and need no writable fusectl, so they also apply in rootless Docker or Podman and in unprivileged LXC. Older versions wrote them through fusectl after the mount and logged `FUSE background limits could not all be set from this process` when they could not.

This warning means the kernel uses other limits than infinidysk asked for, usually lower ones. That can slow playback. It shows the requested and the actual values.

Without `CAP_SYS_ADMIN`, the kernel caps both limits at the `max_user_bgreq` and `max_user_congthresh` parameters of the `fuse` kernel module. When these caps cause the gap, the warning names them. They are module parameters under `/sys/module/fuse/parameters`, not sysctls. Their defaults grow with the host's memory. To fix it, do one of these:

- With rootful Docker, keep `cap_add: [SYS_ADMIN]`, as in the [compose file](/v2/install/docker/#compose-file). The caps then do not apply.
- On the host, raise both parameters above the requested values, then restart infinidysk so it mounts again:

  ```sh
  echo 1024 | sudo tee /sys/module/fuse/parameters/max_user_bgreq
  echo 768 | sudo tee /sys/module/fuse/parameters/max_user_congthresh
  ```

## Playback

### Playback buffers or stops

These steps rule out one part at a time, from your provider to the player.

1. **Play the file without your media server.** Press **Play** on it in Explorer. The [playback tester](/v2/operate/ui/#playback-tester) uses neither the media server nor the mount, and it warns when your browser cannot play the format. If the file plays well there, go to step 5.
2. **Check whether it is only this file.** Open its details in Explorer and press **Check availability**. When articles are missing, see [Health checks and repair](/v2/how-it-works/health/). For a torrent file, press **Check access** instead; see [A file does not play](/v2/torrents/problems/#a-file-does-not-play).
3. **Check your providers.** Under Settings > Platform > Providers, none should show [Login rejected or Paused](#provider-shows-login-rejected-or-paused). Run the [speed test](/v2/install/providers/#speed-test) for each one. If you use a [download speed limit](/v2/operate/performance/#download-speed-limit), check that it is not too low.
4. **Check the performance preset.** The preset **Max playback** reads further ahead, for high-bitrate files or several streams at once. It needs more memory. See [Presets](/v2/operate/performance/#presets).
5. **Check the mount.** Look in the log for a warning about [readahead](#warning-fuse-readahead-stays-at-the-kernel-default) or [background limits](#warning-fuse-background-limits-are-not-the-configured-ones). Both can slow playback.
6. **Check the reverse proxy,** if players reach infinidysk through one. Turn off response buffering and raise the timeouts. See [Reverse proxy](/v2/operate/reverse-proxy/#streaming-live-updates-and-uploads).

If it still happens, record a [read trace](/v2/operate/logs-traces/#read-traces) while the file plays. It shows each stall and how long it took. Add it to your [bug report](/v2/help/reporting/).

### A media server reads files nobody plays

Media servers also read files in the background, for example to analyze media, make preview thumbnails or detect intros and credits. What is not in the cache is downloaded from your providers or debrid accounts, and some of these tasks read most of the file.

1. Open **Stats** and look at **Most read files** and **By app** to see which files are read, and by which client. [Who is reading](/v2/operate/logs-traces/#who-is-reading) explains the names.
2. Turn off the background tasks you do not need in your media server, or run them only for new items.

### Finding who reads a file

See [Who is reading](/v2/operate/logs-traces/#who-is-reading).

## Downloads and imports

### A torrent is refused, waits or fails

Sonarr and Radarr do not show the reason. Open Queue > **Torrents** in infinidysk, then see [Problems with torrents](/v2/torrents/problems/).

### The Arr cannot import a completed download

The Arr says the path does not exist, the folder is not writable, or access is denied. Check which folder goes where, and which user each app runs as. See [Which path goes where](/v2/install/paths/#common-mistakes).

### Import failed: compressed or encrypted archive

- **Compressed archive:** only stored (uncompressed) RAR4, RAR5 and 7z archive members can be streamed. infinidysk fails compressed releases cleanly so your Arr can blocklist them and grab another copy.
- **Missing or wrong archive password:** pass the password in the NZB (`<meta type="password">`) or in the filename as `name{{password}}.nzb`. Older non-AES archive encryption is not supported. See [Import pipeline](/v2/how-it-works/import-pipeline/#encrypted-archives).

### Provider shows Login rejected or Paused

- **Login rejected:** the provider refused your username or password (or your subscription expired). infinidysk stops retrying automatically so it does not lock your account. Fix the credentials under Settings > Platform > Providers and press **Retry login**.
- **Paused:** the provider's circuit breaker opened after repeated connection failures or timeouts. infinidysk tries again automatically once the cooldown ends. If you use a [SOCKS5 proxy](/v2/install/providers/#provider-proxy), check the proxy status first; proxy failures wait for the proxy without blaming the provider.

## Sign-in

### Sign-in says to try again later

**Too many sign-in attempts. Try again in …** means this client entered a wrong password too often. Wait the time shown, then sign in with the right password. See [Wrong passwords](/v2/operate/reverse-proxy/#wrong-passwords).

If several clients behind a reverse proxy get locked out together, check two possible causes before changing settings:

- **Shared IPv6 `/64`:** clients in the same IPv6 `/64` share one sign-in limit even when the proxy is trusted. Check the forwarded client addresses in your proxy logs to see whether the requests come from the same `/64`.
- **Untrusted proxy or missing header:** check whether the proxy's address is covered by the effective **Trusted proxies** ranges under Settings > System > Network (local and private ranges are trusted by default). If it is not covered, add the proxy's IP or CIDR range there. Also verify that the proxy forwards `X-Forwarded-For`; without it, infinidysk sees every client as the proxy's own address.

### I forgot the admin password

infinidysk 2.x cannot reset a forgotten password yet. Changing it needs the current one, and `INFINIDYSK_ADMIN_PASSWORD` only creates the first account. A reset is planned in [#2443](https://github.com/infinidysk/infinidysk/issues/2443).

You can still get into the UI:

1. Set `INFINIDYSK__AUTH__MODE=local` on the container and recreate it.
2. Open infinidysk from your local network. It does not ask for a password there.

:::caution
While this is set, everyone on your local network can change every setting. If you use a reverse proxy, make sure it forwards the real client address. Otherwise visitors from the internet can count as local.
:::

To sign in without the old password from then on, set up [single sign-on](/v2/operate/sso/) and remove the variable.

## Upgrade from 1.x

### 2.x started empty after the upgrade

2.x imports when it finds a 1.x database: `/config/db.sqlite`, or a PostgreSQL database named by `DATABASE_PROVIDER` and `DATABASE_CONNECTION_STRING` (or by `/config/db-contract.json`). Without either, usually because of a wrong config bind, it starts as a new install. Run [`import-report`](/v2/upgrade/#steps) against the same directory: it says `no C# database` in that case. Stop 2.x, fix the bind, and start again on a fresh copy of the 1.x config. For 1.x on PostgreSQL, see [Upgrade from 1.x on PostgreSQL](/v2/upgrade/postgresql/).

### The upgrade stops while copying 1.x PostgreSQL data

The upgrade screen shows the reason, and 2.x copies again on the next start. See [If the copy fails](/v2/upgrade/postgresql/#if-the-copy-fails).

### Library symlinks do not resolve after the upgrade

The 2.x mount must sit at exactly the path rclone mounted. See [Move off rclone](/v2/upgrade/rclone/).

### Plex re-reads the whole library

Either the time zone changed (set `TZ` to the zone 1.x ran in), or the old rclone mount used `--no-modtime`. See [Move off rclone](/v2/upgrade/rclone/#steps), step 4.

## PostgreSQL

### infinidysk will not start: database.toml is missing

The log says `This install moved to PostgreSQL, but /config/database.toml is missing`. infinidysk refuses to start as an empty install. Restore `database.toml` from your backup to stay on PostgreSQL, or [go back to SQLite](/v2/operate/postgresql/#go-back-to-sqlite).

When the log says `This install moved to PostgreSQL and the SQLite copy was deleted`, you cannot go back to SQLite. Restore `database.toml`. It holds the PostgreSQL URL.

### The switch to PostgreSQL failed

infinidysk started on SQLite again and Settings > System > Database shows the reason. Nothing is lost; it copies again and you can switch once the page shows **In sync**. See [When something goes wrong](/v2/operate/postgresql/#when-something-goes-wrong).

## Updates

### The System page has no Update button

The notice on the System page says why. Only an install that runs from the [Linux archive](/v2/install/linux-archive/) folder updates itself; a container gets a new image instead. See [The Update button](/v2/operate/updates/#the-update-button) for the rules.

### The update could not be downloaded

The System page shows the reason. Nothing changed, and the download was removed.

| The page says | What to do |
|---------------|------------|
| The download server could not be reached | Check that the host reaches `github.com`, then press **Try again**. |
| This release has no download for this system yet | The release is still being published. Try again later. |
| The download does not match its signature | Press **Try again**. If it repeats, [report it](/v2/help/reporting/). Do not install this release by hand unless its [signature check](/v2/install/linux-archive/#download-and-check) passes on your own download. |
| This release is signed with a key this version does not know | The signing key changed since your version. [Update by hand](/v2/install/linux-archive/#by-hand) once, and do the signature check yourself. |
| The new version does not run on this system | Check the [requirements](/v2/install/linux-archive/#requirements) of the new release, and that the install folder is not on a `noexec` filesystem. |
| infinidysk cannot write to its install folder | Give the folder to the user that runs infinidysk. When a systemd unit makes the folder read-only, add it to [`ReadWritePaths=`](/v2/install/linux-archive/#the-folder-is-read-only-for-the-service). Then restart infinidysk. |
| There is not enough free disk space for the download | Free some space, then press **Try again**. |

### The new version was not installed

The new version did not start, and infinidysk went back to the previous one. The System page shows the reason, and the [log](/v2/operate/logs-traces/) has the error of the failed start. Fix the cause and press **Try again**, or [report it](/v2/help/reporting/) with a support pack.

infinidysk goes back by itself only when the release did not change the database. When the release changed the database, the new version exits at each start and the previous version does not run. There is no System page to press **Try again** on. Follow [Go back by hand](/v2/operate/updates/#go-back-by-hand). Do the same when infinidysk does not start at all after an update.

## Still stuck?

Ask in `#infinidysk-development` on [Discord](https://discord.gg/DAya7W6QMa). [Reporting a bug](/v2/help/reporting/) lists what to include.
