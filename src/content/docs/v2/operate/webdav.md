---
title: WebDAV
description: Browse and mount the infinidysk 2.x library over WebDAV, and run without FUSE.
---

WebDAV serves the same tree as the mount, at the root of port 3000: `http://infinidysk:3000/`. See [the mount layout](/v2/reference/paths/#mount-layout).

## Login

WebDAV uses basic authentication with the **Username** and **Password** under Settings > Platform > WebDAV > Connection. The username is `admin` by default, and infinidysk generates a random password on first start. Copy or change it there, or set `INFINIDYSK__WEBDAV__PASSWORD` (or `_FILE`) in your environment.

Media is read-only, unless you let clients [delete downloads](#delete-downloads-from-a-file-manager). You can add an NZB to the queue by uploading it to `/nzbs/<category>/`, and remove a queued NZB by deleting it there. Completed downloads show as `.rclonelink` files, so rclone can present them as symlinks.

## Playback links

Links under `/view/…` carry their own key, so players do not need the WebDAV login. There are three kinds:

| Link | What it carries | How to revoke it |
|------|-----------------|------------------|
| `.strm` files | A signature for one file, made with the **STRM key** | [Rotate the STRM key](/v2/install/import-strategy/#rotating-the-strm-key) under Settings > Automation > Library, then press **Revoke now**. Otherwise the old key works until all files are rewritten and nothing used it for 7 days. |
| **Copy stream link** in Explorer | A signature for one file, valid for 6 hours | It expires. To revoke it earlier, change [`auth.session_key`](/v2/reference/environment/); this also signs everyone out. |
| Links you build yourself | The **Download key** under Settings > Platform > WebDAV > Download links. It opens every file. | Change the Download key |

Changing the Download key does not revoke `.strm` files.

## Delete downloads from a file manager

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>

By default, file managers cannot delete downloads under `/content`. To change this, open **Settings > Platform > WebDAV > Advanced settings**, turn on **Allow deletions** and save. Restart infinidysk to apply the change. Turning it off also needs a restart.

The same switch controls WebDAV and the built-in FUSE mount. Older releases call it **Delete downloads from file managers** under **Settings > System > Experiments**. If you already enabled the `client-delete` experiment, your choice carries over on upgrade.

:::caution
A delete is permanent and there is no confirmation. Anyone who can write to the mount or knows the WebDAV login can delete these downloads.
:::

You can delete downloads only in categories no Arr uses. Category folders, downloads an Arr imported and files open in a player stay protected.

infinidysk refuses all file manager deletes if it cannot check which categories an Arr uses. The same protection applies when an Arr's download client has no category or uses the default one.

Deleting a whole download folder also removes its entry from the download history. Deleting individual files keeps the folder and its history entry, even after the last file is gone.

## Without FUSE

If the container cannot get `/dev/fuse`, 2.x logs a warning and serves WebDAV only. Mount it with rclone pointed at `http://infinidysk:3000/`. Unless you turn on [rclone notifications](#tell-rclone-about-changes), keep `--dir-cache-time` short.

If you do not use the built-in mount, turn off **Built-in FUSE mount** under Settings > Platform > Mount, or set `INFINIDYSK__MOUNT__FUSE: "false"`, and restart. 2.x then skips the mount and its warnings, and leaves anything mounted at the mount directory alone, such as an rclone mount. Keep **Directory** set to where that mount is, as the Arrs see it, so symlinks still point at it.

Example `rclone.conf` for a WebDAV remote (obscure the password first with `rclone obscure "<password>"`). Use an address rclone can reach — for example `http://127.0.0.1:3000/` when rclone runs on the Docker host against the published port, or `http://infinidysk:3000/` when rclone runs in a container on the same Docker network:

```ini
[infinidysk]
type = webdav
url = http://127.0.0.1:3000/
vendor = other
user = admin
pass = <obscured-password>
```

Example mount command when infinidysk and rclone share the same host (and loopback interface):

```bash
rclone mount infinidysk: /mnt/infinidysk \
  --links \
  --allow-other \
  --dir-cache-time 1h \
  --rc \
  --rc-addr 127.0.0.1:5572 \
  --rc-user rc-user \
  --rc-pass "<rc-password>"
```

- When running `rclone mount --allow-other` as a non-root user, enable `user_allow_other` in `/etc/fuse.conf`; see [Run from a Linux archive](/v2/install/linux-archive/#run).
- `--rc-addr 127.0.0.1:5572` works only when infinidysk and rclone share a loopback interface (for example both run directly on the host, or share a network namespace). If infinidysk runs in Docker and rclone runs on the host or in another container, serve the RC server over HTTPS (or end a tunnel on infinidysk's loopback); see [Tell rclone about changes](#tell-rclone-about-changes).
- Without rclone notifications, leave out the `--rc*` flags and shorten `--dir-cache-time` (for example `10s`) so new downloads appear quickly. Keep rclone's VFS file cache off; infinidysk already caches segments below WebDAV.

### Tell rclone about changes

2.x can tell the rclone mount which folders changed, so new downloads and removed files show before rclone's directory cache expires. Before it tells an Arr that a download finished, it asks rclone to forget the listings that changed, so the Arr finds the files at once.

This is off by default. It works for one rclone mount of the WebDAV **root** (`http://infinidysk:3000/`), not of a subfolder.

1. Start the mount with `--rc` and `--links`, so the RC server runs and completed downloads show as symlinks. Protect the RC server with `--rc-user` and `--rc-pass`, and serve it over HTTPS. Plain HTTP works only on loopback, so a tunnel must end on infinidysk's loopback interface. Never expose an unauthenticated RC server.
2. The RC server must be reachable **from infinidysk**. rclone does not connect to infinidysk.
3. If rclone serves more than one mount, run `rclone rc vfs/list --url <rc-url> --user <rc-user> --pass <rc-pass>` to find the name of this one, such as `infinidysk:`.
4. Under Settings > Platform > WebDAV > Remote rclone mount, turn on **Notify rclone of directory changes**. Enter the **RC URL**, the **VFS name** if you found one, and the RC username and password. Restart.

On start, 2.x asks rclone to forget every top folder once, to cover changes made while it was down. If the RC server cannot be reached, 2.x logs one warning and catches up with the next change. Imports do not wait. Each Arr is still told about a finished download, up to about five seconds later. Keep `--dir-cache-time` finite (one hour is fine) so a missed notification still expires.
