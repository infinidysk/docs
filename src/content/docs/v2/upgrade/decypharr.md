---
title: Migrate from Decypharr
description: Check a Decypharr Usenet library, import completed files into infinidysk 2.x, keep debrid separate and restore symlinks if you roll back.
---

Use this one-time import to move a **Decypharr 2.5–2.7.2 Usenet library that uses symlinks** to a fresh infinidysk 2.x install. Your Arr library stays in place. infinidysk reads the saved metadata and rewrites matching symlinks without downloading the whole library.

:::caution[Check your build before switching]
The importer was added after infinidysk 2.2.0. Use a [build](/v2/#image) that includes [Decypharr migration](https://github.com/infinidysk/infinidysk/pull/2213). Run the report below with the same image you plan to deploy. If it does not recognize `--from decypharr`, stop and choose a newer build.
:::

## What carries over

- Completed Usenet files with usable metadata, including plain files and supported stored archive members.
- Providers, categories and supported Arr connections from `config.json`. Check any settings supplied only through Decypharr's environment variables. They are absent from the snapshot.

The importer skips local downloads, compressed archive members, pending jobs and SAB history. This procedure covers symlinks. If you rely on [signed STRM links](https://github.com/infinidysk/infinidysk/pull/2222) or [encrypted stored RAR5 files](https://github.com/infinidysk/infinidysk/pull/2223), confirm your build includes that support before switching. Keep torrents and debrid accounts in Decypharr.

Imported files have no original NZB for export, reprocessing or PAR2 repair. They start due for a health check. Arr ownership is matched again after the import.

## 1. Prepare the source

1. Pause Arr automation and automatic trash removal in your media server. Drain the Decypharr queue. If you use direct mount mode (`action=none`), switch to symlinks and verify the links first.
2. Record the old mount path. Leave Decypharr's folder naming unchanged. Stop Decypharr and back up its data directory and your library symlinks. Preserve the symlinks themselves when making the backup.
3. Locate the data directory containing `config.json`, `db/` and `usenet/meta/`. Use the stopped directory or a consistent snapshot. Keep it separate from the new `/config`.

## 2. Check the library without making changes

Replace the host paths below and change `latest` to the tag you checked. Mount the **Arr library folder** at its usual path inside the container so relative links resolve correctly. This is the folder containing the links, separate from the virtual mount they point into.

```sh
docker run --rm \
  -v /host/path/decypharr:/source:ro \
  -v /data/media:/data/media:ro \
  ghcr.io/infinidysk/infinidysk-next:latest \
  import-report --from decypharr /source --library-dir /data/media
```

For additional library roots, add a read-only volume and repeat `--library-dir` for each one. The report does not contact Usenet providers. Check the following before proceeding.

- **Mount and links.** Verify the old mount path and the count of matching links. If the mount path is missing, the importer cannot identify old `nzbs/` links or restore symlinks on rollback.
- **Files.** Review skipped, unreadable and inconsistent files. Check that the queue has drained. Compare the importable count with your expected Usenet files.
- **Providers and Arrs.** Check the detected connections and skipped instances. Files listed under **needs NNTP probe** require a working provider during import. The importer may fetch up to 64 articles per file to verify the layout.

## 3. Choose the mount and start the import

| Your Decypharr library | Mount for infinidysk |
| --- | --- |
| Usenet only | infinidysk reuses the old mount path from the snapshot when it is valid. Check that the report shows the path your `__all__` symlinks use. If you need to override the mount, set `INFINIDYSK__MOUNT__DIR` to that exact path. Keep Decypharr stopped. |
| Usenet and debrid | Use a separate path such as `/mnt/infinidysk`. The old mount stays reserved for Decypharr. Neither path may contain the other, including through a symlink. Expect old links to be unavailable until they are rewritten or Decypharr is back online. |

Start with the [Docker Compose file](/v2/install/docker/#compose-file). Keep its FUSE device, permissions and shared mount. Add the import variable and the two extra volumes below. Use a new, empty directory for `/config`. The example assumes Decypharr used `/mnt/decypharr`. Leave both mount overrides commented out to use the imported settings, or uncomment only the one for your setup.

```yaml
services:
  infinidysk:
    environment:
      INFINIDYSK_IMPORT_FROM: decypharr:/source
      # Usenet only, if you need to override the detected path
      # INFINIDYSK__MOUNT__DIR: /mnt/decypharr
      # Usenet and debrid, choose a separate path
      # INFINIDYSK__MOUNT__DIR: /mnt/infinidysk
    volumes:
      - ./config-infinidysk:/config
      - /host/path/decypharr:/source:ro
      - /data/media:/data/media
      - /mnt:/mnt:rshared
      - /sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw
```

Give infinidysk write access to the library folders so it can replace links. Make the new mount visible to your Arrs and media server at the [same path](/v2/install/paths/). SQLite is the default. To use [PostgreSQL](/v2/operate/postgresql/), configure a fresh destination database before the first start.

Run `docker compose up -d infinidysk`. If a provider is unavailable, correct its connection settings and restart with the same snapshot, destination and import variable. The import resumes without duplicating committed files. If the source changed, restore the original snapshot or start over with a fresh destination.

### If your build supports signed STRM links

Keep the original `strm.secret`, `strm.path`, `strm.enabled`, `app_url` and `url_base` in the stopped snapshot. Check the startup report for imported signed links. Decypharr must have saved stable file IDs.

- Mount the original export **read-only at the exact path in `strm.path`** inside infinidysk. For example, if Decypharr used `/export`, add `/host/path/export:/export:ro` to the volumes. Keep it visible through the rewrite and any rollback. In a container, a regular directory, a writable mount or a mount at a parent path will cause infinidysk to defer the STRM rewrite and block rollback. Check that the host path points to the actual Decypharr export.
- Copy the files into a separate writable library folder. A second bind mount of the export or one of its subfolders still points to the original files. Add only the copy to the library folders.
- Set the public URL in infinidysk. Keep the old signed URLs reachable until the copy is rewritten. If you use a reverse proxy, preserve the path and query string. Test playback and seeking from the copy. Symlinks and signed STRM links retire independently.

## 4. Verify playback and finish the switch

1. Create the admin account and review the import report on **System**. Check providers, categories, WebDAV credentials and any URL prefix. Update the [SABnzbd connection](/v2/install/connect-arr/) in each Arr with the new address and API key.
2. Add all [library folders](/v2/operate/library-folders/) in settings. The background scan rewrites matching symlinks to `.ids` links. It recognizes old `nzbs/` links under the Decypharr mount. The new mount keeps its own `/nzbs`.
3. Check the scan progress and any skipped links. Play an existing file, seek within a stored archive, verify an existing Arr item and test one new grab. On a mixed install, wait for the rewrite to finish, then restart Decypharr for debrid only and test those links too.
4. Remove `INFINIDYSK_IMPORT_FROM` and the read-only `/source` volume from Compose. Keep the backup, library volumes and mount settings. Recreate the service with `docker compose up -d infinidysk`. Resume automation and trash removal only after checking the library.

:::caution[Rollback has a deadline]
Compatibility retires after a complete clean scan and seven days without use of the old links. Choosing **Stop accepting now** ends compatibility immediately. Both remove the mappings needed for automatic rollback. Keep your backup for exact restoration.
:::

## Roll back to Decypharr

Pause automation and trash removal again. Stop infinidysk before restarting Decypharr. If no links have changed, restart Decypharr with its original settings. Otherwise, while compatibility is still active, use the same infinidysk configuration, database and library mounts to preview the changes.

If you also need to restore signed STRM links, mount both the stopped snapshot at `/source` and the original export at `strm.path` read-only. Add `--decypharr-dir /source --decypharr-url https://old.example` to **both** rollback commands. Use the original HTTP or HTTPS origin without a path. The command reads the path and signing secret from the snapshot.

```sh
docker compose stop infinidysk
docker compose run --rm --no-deps infinidysk \
  import-rollback --to decypharr --dry-run
```

Check the restore counts, skipped links and errors. To limit the scan to specific roots, pass `--library-dir /data/media` for each root in both rollback commands. When the preview is correct, apply it.

```sh
docker compose run --rm --no-deps infinidysk \
  import-rollback --to decypharr
```

Rollback restores matching links as absolute `<old mount>/__all__/<folder>/<file>` symlinks, including links that previously used a relative path or `nzbs/`. It does not transfer new grabs back to Decypharr. Restore the original Arr client settings, start Decypharr and verify playback before resuming automation.
