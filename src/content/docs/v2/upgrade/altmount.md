---
title: Migrate from altmount
description: Move an existing altmount install (SQLite or PostgreSQL) to infinidysk 2.x with read-only import, in-place pointer rewrites and rollback.
---

infinidysk 2.x includes a one-time importer for a stopped altmount install. It reads altmount's config folder read-only and writes into a fresh infinidysk `/config`, without downloading your library again.

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>

## What carries over

- **Files and metadata:** v1 and v3 `.meta` files, shared `.nzbz` stores (regenerated as NZB blobs so PAR2 files stay available), plain files, stored RAR/7z/multipart members, AES-encrypted archive members and nested plain or AES archives.
  - Plain files, uniform v3 stored/AES members and block-0 nested slices convert offline with zero Usenet article fetches.
  - v1 archive members, files whose sizes fell back to raw NZB bytes and mid-chain nested AES slices probe one article per segment run or mid-chain IV block during import.
- **Preserved `.ids` links:** files that kept a unique UUID from an earlier nzbdav install keep that UUID as their `ItemId`, so existing `/.ids` symlinks work on minute one.
- **Database:** both SQLite and PostgreSQL altmount databases (migration 34 or later). altmount's database is read-only and never modified.
- **Settings and history:** Usenet providers (matched to the built-in catalog, with carried-over quota usage), Arr instances (Radarr, Sonarr, Lidarr, Whisparr and Sportarr), SABnzbd API key and categories, download history and pending queue rows whose NZBs are readable.

## What does not carry over

:::caution[Before you start]
- **Import strategy `NONE` is not supported.** Direct mount setups have no symlinks or STRM files to rewrite, so compatibility could never retire. Switch altmount to `SYMLINK` or `STRM` before migrating.
- **Old altmount schemas.** Upgrade altmount to database migration 34 or later before importing.
- **Unsupported file shapes** are skipped and counted in the report: rclone crypt, `HEADERS` encryption, multi-clip disc images and nested archives that mix encrypted and unencrypted sources.
- **Local PAR2 patches** are not imported. Files that depended on local patches are marked unchecked and due for a health check right away so infinidysk can verify and repair them.
- **Accounts and logins** are not imported. Create your infinidysk admin account on first visit (or set `INFINIDYSK_ADMIN_USERNAME` and `INFINIDYSK_ADMIN_PASSWORD`).
- **Readarr instances** are skipped with a migration note because infinidysk 2.x dropped Readarr support; see [Chaptarr](/v2/install/connect-arr/#chaptarr).
:::

## Steps

### 1. Run a dry-run report

Mount your altmount config folder read-only and run `import-report --from altmount`. This reads your config, database (SQLite or PostgreSQL) and metadata tree without writing anything, and prints counts with no secrets or media titles:

```sh
docker run --rm \
  -v /host/path/altmount:/altmount:ro \
  ghcr.io/infinidysk/infinidysk-next:latest \
  import-report --from altmount /altmount
```

If altmount saw its config folder at a container path other than `/config`, pass `--seen-as`:

```sh
docker run --rm \
  -v /host/path/altmount:/altmount:ro \
  ghcr.io/infinidysk/infinidysk-next:latest \
  import-report --from altmount /altmount --seen-as /data/config
```

Review the report before cutover:

- Confirm the database migration is supported and the import strategy is `SYMLINK` or `STRM`.
- Check for top-level folder collisions with infinidysk's root folders (`content`, `nzbs`, `completed-symlinks`, `README`).
- Check skipped counts, probe counts and patch-dependent file counts.

### 2. Drain and stop altmount

1. Pause downloads in your Arr apps and let altmount's active import queue drain.
2. Stop altmount. Do not run altmount and infinidysk at the same time; both would use your Usenet provider connections and compete over the same mount path.

### 3. Start infinidysk with a fresh `/config`

Start infinidysk using a **fresh** `/config` directory, the altmount config folder mounted read-only, the same mount path and library folders, and `INFINIDYSK_IMPORT_FROM=altmount:/altmount`:

```yaml
services:
  infinidysk:
    image: ghcr.io/infinidysk/infinidysk-next:latest
    container_name: infinidysk
    restart: unless-stopped
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Etc/UTC
      INFINIDYSK_IMPORT_FROM: altmount:/altmount
      # Optional: if altmount saw its config folder at a path other than /config:
      # INFINIDYSK_IMPORT_SEEN_AS: /data/config
      # Optional: if altmount had pending NZBs staged in /tmp/.altmount-queue:
      # INFINIDYSK_IMPORT_QUEUE_DIR: /altmount-queue
    ports:
      - "3000:3000"
    volumes:
      - ./config-infinidysk:/config
      - /host/path/altmount:/altmount:ro
      # - /host/path/altmount-queue:/altmount-queue:ro
      - /mnt:/mnt:rshared
      - /host/path/media:/data/media
      - /sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw
    devices:
      - /dev/fuse:/dev/fuse
    cap_add:
      - SYS_ADMIN
    security_opt:
      - apparmor:unconfined
```

- While the import runs, the web UI shows progress and the full report. SABnzbd API and WebDAV endpoints return `503` with `Retry-After: 60` until the import completes.
- If the import is interrupted or hits a transient provider error, restart the container with the same `INFINIDYSK_IMPORT_FROM` mount to resume without duplicating committed items.
- **PostgreSQL altmount installs:** infinidysk reads `database.dsn` from altmount's `config.yaml`, copies the required tables in a single read-only snapshot into a temporary file inside infinidysk's own `/config`, and deletes the snapshot before finishing. By default infinidysk imports into SQLite; set `INFINIDYSK_DATABASE_URL` if you want infinidysk itself on PostgreSQL right away, or [move to PostgreSQL](/v2/operate/postgresql/) afterwards.

### 4. Finish setup in the UI and Arr apps

1. Open `http://<host>:3000`, create your admin account and review the import report.
2. In each Arr app:
   - Keep the existing SABnzbd API key and `/sabnzbd` URL base (infinidysk serves `/sabnzbd/api` permanently alongside `/api`). Update the host or port if they changed (infinidysk listens on port `3000`).
   - **Delete altmount's old `/api/arrs/webhook` notification.** infinidysk does not use that endpoint and shows a warning on the Arr instance in the UI while an enabled `/api/arrs/webhook` notification is still present.
3. Resume your Arr apps. Arr ownership rebuilds through reconciliation (`health.unowned_action` is set to `action_needed` so unowned files are never deleted automatically).

### 5. Verify playback and pointer rewrite

Old altmount path-based symlinks (`<old mount>/<virtual path>`) and `/api/files/stream` STRM URLs keep playing right away through compatibility flags.

While nothing streams or imports, infinidysk's library sweep rewrites pointers in place:

- Matching symlinks are replaced with native `/.ids/<shard>/<uuid>` symlinks at the same library path.
- Matching `.strm` files are replaced with native signed `/view/.ids/...` URLs at the same library path (needs a [public URL](/v2/operate/reverse-proxy/#public-url); without one they stay as they are), with a fresher `mtime` so Jellyfin and Emby re-read them without losing watch state or triggering an Arr rescan.

Check Settings > Automation > Library (see [Library folders](/v2/operate/library-folders/)) to monitor altmount symlink and STRM compatibility:

- Play at least one migrated file and confirm a new grab imports cleanly.
- Each mode tracks compatibility hits and rewritten files independently, and retires automatically once a full library sweep finds zero legacy pointers left and 7 quiet days pass with zero compatibility hits.
- You can also retire either mode early with **Stop accepting now** after confirming playback works on native pointers. Once both modes retire, infinidysk clears its `legacy_paths` table.

### 6. Clean up the import variable

Remove `INFINIDYSK_IMPORT_FROM` (and `INFINIDYSK_IMPORT_SEEN_AS` / `INFINIDYSK_IMPORT_QUEUE_DIR`) and the `:ro` altmount volume from your Compose file. Leaving `INFINIDYSK_IMPORT_FROM` set after completion does not re-import; infinidysk logs one reminder warning and starts normally. Keep the altmount folder itself: a [rollback](#roll-back-to-altmount) of `.strm` files needs it.

## Roll back to altmount

### Before the library sweep rewrites pointers

Stop infinidysk and start altmount. infinidysk never wrote to altmount's config folder, metadata or database, so altmount resumes where it stopped.

### After the library sweep has rewritten pointers

While altmount compatibility has not retired (so `legacy_paths` is still present), infinidysk can reverse-rewrite symlinks back to `<old mount>/<virtual path>` and `.strm` files back to altmount's `/api/files/stream` URLs.

:::caution[STRM rollback overwrites manual edits]
Reverse-rewriting a `.strm` file rebuilds its full altmount URL from `legacy_paths` and overwrites any manual edit made to that `.strm` file after the sweep ran. Always run `--dry-run` first and verify the report before applying.
:::

1. Stop infinidysk and keep altmount stopped.
2. Run a dry run first. The `-v` line mounts the altmount config folder again, because you removed it from the Compose file after the import. If you set `INFINIDYSK_IMPORT_SEEN_AS` for the import, add `--seen-as` with the same path. For a library with symlinks only, leave out `-v`, `--altmount-dir` and `--seen-as`.

   ```sh
   docker compose run --rm --no-deps \
     -v /host/path/altmount:/altmount:ro infinidysk \
     import-rollback --to altmount --dry-run \
     --altmount-dir /altmount
   ```

   Flags for `import-rollback --to altmount`:
   - `--dry-run`: preview counts without changing any files.
   - `--altmount-dir <dir>` (with optional `--seen-as <path>`): read the altmount STRM `download_key` from the stopped altmount install (SQLite or PostgreSQL) when restoring `.strm` files.
   - `--altmount-key <key>`: pass the raw altmount API key or 64-hex `download_key` directly instead of `--altmount-dir` (mutually exclusive with `--altmount-dir`).
   - `--library-dir <dir>`: repeat to scan specific library folders instead of the saved `imports.library_dirs`.

3. Run the command again without `--dry-run` to restore the pointers, then start altmount. Anything newly imported while on infinidysk is not carried back to altmount.
