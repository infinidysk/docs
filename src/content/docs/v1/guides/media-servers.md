---
title: "Media servers"
next: { label: Backups and upgrades, link: /v1/guides/backups-upgrades/ }
---
## Plex

Use **Symlinks — Plex** import strategy and an [rclone mount](/v1/guides/mounting-webdav/).

1. Library folders should follow the symlinks under your media root (often via Arr hardlink/move into `/mnt/media/...` that still points at `.ids` content).
2. Prefer analysis settings that do not thrash the entire WebDAV tree continuously.
3. Watch Overview **Active Reads** — unexpected sustained bandwidth often means library scans or VFS cache churn.

## Emby / Jellyfin {#emby-jellyfin}

Use **STRM Files** when the server supports `.strm` playback:

1. Completed downloads dir shared with Arr.
2. **Base URL** reachable from Emby/Jellyfin (same Docker network or public HTTPS).
3. WebDAV auth must remain valid for STRM URLs.

Alternatively, mount WebDAV with rclone and treat the library like Plex if you prefer filesystem entries.

:::note[Jellyfin shows 0m 0s and no audio languages for STRM items]
Jellyfin does not probe `.strm` files during library scans or manual metadata refreshes. Duration,
codecs and audio/subtitle languages appear only after an item is played for the first time; until
then the item lists `0m 0s` and offers no audio-language choice. This is Jellyfin behavior, not an
infinidysk fault, and NFO files cannot supply audio languages.

If you need media info at scan time, use **Symlinks** with an rclone mount instead — Jellyfin then
probes files during scans, at the cost of reading file headers from Usenet. Populating media info
for STRM imports is tracked in [#1691](https://github.com/infinidysk/infinidysk/issues/1691).
:::

## Path and permission tips

- Match `PUID`/`PGID` across infinidysk, rclone (`--uid`/`--gid`), and Arr.
- Keep TLS in front of any URL Emby/Jellyfin fetches remotely.
- After strategy changes, use Maintenance tasks to recreate STRM files or convert to symlinks.

[Import strategies](/v1/guides/import-strategies/) · [Infinite library](/v1/use-cases/infinite-library-arr/)
