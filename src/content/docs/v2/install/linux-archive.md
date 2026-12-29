---
title: Run from a Linux archive
description: Run infinidysk 2.x on Linux without Docker, from the archive attached to each release.
---

Each 2.x release has a Linux archive next to the container image. It holds the same binary as the image. Use it on a host without Docker, for example a Debian or Ubuntu LXC container on Proxmox.

This sets up a new 2.x install. Coming from 1.x? Read [Upgrade from 1.x](/v2/upgrade/) first.

:::caution
The built-in FUSE mount has been tested directly on Ubuntu, on x64 and arm64, with infinidysk running as root. It has not been tested in an LXC container or as another user. [WebDAV](/v2/operate/webdav/) works without it.
:::

## Requirements

- Linux on x64 or arm64.
- glibc 2.39 or newer: Ubuntu 24.04 or newer, Debian 13 or newer. Debian 12 does not work.
- `fuse3` (it provides `fusermount3`) for the mount. In an LXC container the host must pass `/dev/fuse` in (on Proxmox: the container's FUSE feature). Without `/dev/fuse`, infinidysk logs a warning and serves WebDAV only; you can also [turn the mount off](/v2/operate/webdav/#without-fuse).
- `ffmpeg` (it provides `ffprobe`) for media analysis. If `ffprobe` is not on `PATH`, set `INFINIDYSK_FFPROBE`.
- CA certificates.

On Debian and Ubuntu: `apt install ca-certificates ffmpeg fuse3`.

## Download and check

1. Download `infinidysk-<tag>-linux-x64.tar.gz` or `infinidysk-<tag>-linux-arm64.tar.gz` from the [newest 2.x release](https://github.com/infinidysk/infinidysk/releases?q=tag%3Av2).
2. Compare its SHA-256 with the `sha256:` digest GitHub shows next to the file:

   ```bash
   sha256sum infinidysk-<tag>-linux-<arch>.tar.gz
   ```

3. Optional: check the signature. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

   Each archive is signed with [minisign](https://jedisct1.github.io/minisign/). Download `infinidysk-<tag>-linux-<arch>.tar.gz.minisig` from the same release, and `ci.pub` from the [`release-keys` folder](https://github.com/infinidysk/infinidysk/tree/main/release-keys) of the repository. Then run:

   ```bash
   minisign -Vm infinidysk-<tag>-linux-<arch>.tar.gz -p ci.pub
   ```

   It must print `Signature and comment signature verified`, and the trusted comment must name this tag and this file. A release is signed with one key of that folder. If `ci.pub` does not verify, try the other key.

4. Extract it:

   ```bash
   tar -xzf infinidysk-<tag>-linux-<arch>.tar.gz
   ```

   The folder `infinidysk-<tag>-linux-<arch>/` holds `infinidysk`, `LICENSE`, `version.txt` and `commit.txt` (the full commit the binary was built from).

   Keep the four files together. The [Update button](/v2/operate/updates/#the-update-button) needs them next to the binary.

   An update keeps the folder and its name, so you can extract into a folder without a version in its name instead. Give that folder to the user that runs infinidysk (`<user>`). Without that, infinidysk cannot write to it and the Update button does not show:

   ```bash
   sudo mkdir -p /opt/infinidysk
   sudo tar -xzf infinidysk-<tag>-linux-<arch>.tar.gz --strip-components=1 -C /opt/infinidysk
   sudo chown -R <user> /opt/infinidysk
   ```

   As root, leave out `sudo`. When infinidysk runs as root, leave out the `chown` too.

## Run

Keep the program and its data apart. `INFINIDYSK_CONFIG_DIR` is the data folder; it must be an absolute path:

```bash
INFINIDYSK_CONFIG_DIR=/var/lib/infinidysk ./infinidysk-<tag>-linux-<arch>/infinidysk
```

If you extracted into `/opt/infinidysk`, start that copy:

```bash
INFINIDYSK_CONFIG_DIR=/var/lib/infinidysk /opt/infinidysk/infinidysk
```

infinidysk creates the data folder if it is missing. Then continue with [First start](/v2/install/docker/#first-start). The port, the mount folder and all other variables work as in Docker; see [Environment variables](/v2/reference/environment/).

When infinidysk runs as a user other than root, `fusermount3` allows the mount for other users (your media server) only with `user_allow_other` in `/etc/fuse.conf`.

### Run with systemd

Example unit at `/etc/systemd/system/infinidysk.service` for an install extracted into `/opt/infinidysk`:

```ini
[Unit]
Description=infinidysk
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=infinidysk
Group=media
StateDirectory=infinidysk
Environment=INFINIDYSK_CONFIG_DIR=/var/lib/infinidysk
Environment=TZ=Etc/UTC
# Set UMask=0007 if Arrs run as another user in the shared group and import STRM files.
ExecStart=/opt/infinidysk/infinidysk
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

`StateDirectory=infinidysk` creates `/var/lib/infinidysk` owned by `User`:`Group` automatically on first start. If you point `INFINIDYSK_CONFIG_DIR` elsewhere, create that directory owned by `User` before starting the unit.

For the built-in FUSE mount, create the default mount directory owned by the service user before enabling the unit (WebDAV-only installs do not need it):

```bash
sudo install -d -o infinidysk -g media /mnt/infinidysk
```

When infinidysk runs as root, omit `-o infinidysk -g media`. Alternatively, set `mount.dir` to a path inside a folder the service user can write to.

Do not add mount-namespace hardening directives (`ProtectSystem=`, `ReadWritePaths=`, `PrivateTmp=`, and similar) to a unit that runs the built-in FUSE mount: systemd isolates the service's mount namespace and disables mount propagation to the host, so host Arr and media-server processes see an empty mount directory. If you run WebDAV-only with read-only hardening, add `/opt/infinidysk` to `ReadWritePaths=` so the Update button can replace the binary; see [The folder is read-only for the service](#the-folder-is-read-only-for-the-service).

Replace `User`, `Group` and `TZ` with your own values, then enable and start the unit:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now infinidysk
```

## Update

### With the Update button

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

When a new stable release with the same major version is out, the System page offers it. Press **Update**, then **Install and restart**. infinidysk downloads the archive, checks its signature, replaces its files and starts the new version. [Update infinidysk](/v2/operate/updates/) has the details.

An install that runs as root in an LXC container usually has no button, because infinidysk detects the container. The System page then says to pull a new image, but you update [by hand](#by-hand).

The button needs three things from the install:

- infinidysk runs from the extracted folder, with `LICENSE`, `version.txt` and `commit.txt` next to the binary.
- The user that runs infinidysk can write to that folder.
- The binary has no file capabilities (`setcap`).

infinidysk checks them when it starts. Restart it after you change one.

A pre-release build has no button, and the button does not install a new major version. Both update [by hand](#by-hand). [The Update button](/v2/operate/updates/#the-update-button) has all the rules.

The previous version stays in `.previous/` inside the folder until the next update.

#### The folder is read-only for the service

A systemd unit can make the install folder read-only for infinidysk, also when the user owns it. `ProtectSystem=strict`, `ProtectHome=read-only` and `ReadOnlyPaths=` do this. The System page then says that infinidysk cannot write to the folder. Add the folder to the unit and restart the service:

```ini
[Service]
ReadWritePaths=/opt/infinidysk
```

### By hand

1. Stop infinidysk.
2. Back up the folder in `INFINIDYSK_CONFIG_DIR`.
3. Download the new archive, check it and extract it into a new folder, as in [Download and check](#download-and-check).
4. Start the new `infinidysk` with the same `INFINIDYSK_CONFIG_DIR`.

When the Update button could not check the signature of this release, the signature check in [Download and check](#download-and-check) is not optional. Do not install an archive that fails it.
