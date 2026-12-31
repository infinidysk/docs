---
title: Ports, paths and mount layout
description: The port, container paths and mount directories of infinidysk 2.x.
---

## Port

Port 3000 serves everything: the UI, the SABnzbd API, the qBittorrent API for [torrents](/v2/torrents/sonarr-radarr/) (`/qbittorrent`), WebDAV, `.strm` playback links (`/view/…`), the [health check](/v2/install/docker/#health-check) (`/healthz`) and, when turned on, Prometheus metrics (`/metrics`). Change the address with `INFINIDYSK_LISTEN`.

## Container paths

`/config` is the config folder. Outside Docker, set [`INFINIDYSK_CONFIG_DIR`](/v2/reference/environment/#startup-variables) to keep these files in another folder; the `/config` paths below then start with that folder instead.

| Path | What it is |
|------|------------|
| `/config/infinidysk.sqlite` | The database, unless it moved to [PostgreSQL](/v2/operate/postgresql/) or `INFINIDYSK_DATABASE_URL` points elsewhere. |
| `/config/database.toml` | The PostgreSQL URL after a [move to PostgreSQL](/v2/operate/postgresql/). Holds the database password. |
| `/config/infinidysk.sqlite.pre-postgres` | The SQLite database as it was at the move to PostgreSQL. Needed to [return to SQLite](/v2/operate/postgresql/#go-back-to-sqlite). It can have `-wal` and `-shm` files beside it. |
| `/config/infinidysk.sqlite.pre-postgres.retired` | An empty marker, written when you [delete that copy](/v2/operate/postgresql/#delete-the-sqlite-copy). Keep it: it stops infinidysk from starting empty when `database.toml` is missing. |
| `/config/metrics.sqlite` | The metrics store. Stays SQLite, also with PostgreSQL. |
| `/config/v1-postgres-import.sqlite` | Temporary copy of a 1.x PostgreSQL database during the [upgrade](/v2/upgrade/postgresql/). Deleted when the import is done. |
| `/config/backups/` | [Database backups](/v2/operate/backups/), unless you set another backup folder. Holds secrets. |
| `/config/infinidysk.sqlite.before-restore` | The database a [restore](/v2/operate/backups/#undo-a-restore) replaced, kept for undo. |
| `/config/logs/` | Log files. See [Logs and traces](/v2/operate/logs-traces/). |
| `/config/cache/` | The disk cache, when turned on, unless you set another folder under Settings > Platform > Performance. |
| `/config/repairs/` | Saved [PAR2 repair](/v2/how-it-works/health/#par2-repair) articles (up to 4 GB). |
| `/config/infinidysk.lock` | File lock held while infinidysk is running, so a replacement process waits until the previous one stops and unmounts. |
| `/mnt/infinidysk` | The mount, by default. Set under Settings > Platform > Mount. |

## Mount layout

The mount and WebDAV show the same tree:

| Directory | What it holds |
|-----------|---------------|
| `content/` | Imported files, by category and job. Read-only, unless you let clients [delete downloads](/v2/operate/webdav/#delete-downloads-from-a-file-manager). |
| `completed-symlinks/` | Links to completed downloads, mirroring `content/`. Arrs import from here with the symlink strategy. |
| `.ids/` | Every file by its id. Library symlinks point here. |
| `nzbs/` | Queued NZBs, by category. |
| `README` | A short description of the tree. |

None of these is an Arr root folder or a media server library. See [Which path goes where](/v2/install/paths/).

To share the mount with other containers, see [Share the mount](/v2/install/media-servers/#share-the-mount).
