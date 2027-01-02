---
title: Migrate from Decypharr
description: Check a Decypharr library, import completed Usenet, TorBox and Real-Debrid files into infinidysk 2.x, and restore symlinks if you roll back.
---

Use this one-time import to move a **Decypharr 2.5–2.7.2 library that uses symlinks** to a fresh infinidysk 2.x install. It covers files from Usenet, TorBox and Real-Debrid. Your Arr library stays in place. infinidysk reads the saved metadata and rewrites matching symlinks without downloading the whole library.

The import of Usenet files works <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a>, that of files at TorBox and Real-Debrid <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>. Run the report of [step 2](#2-check-the-library-without-making-changes) with the image you will use. Go on with the debrid part only if the report lists your TorBox or Real-Debrid files.

## What carries over

- Completed Usenet files with usable metadata, including plain files and supported stored archive members.
- Providers, categories and supported Arr connections from `config.json`. Check any settings supplied only through Decypharr's environment variables. They are absent from the snapshot.
- Completed files at TorBox and Real-Debrid, with their accounts. See [Files at TorBox and Real-Debrid](#files-at-torbox-and-real-debrid).

The importer skips local downloads (see [below](#files-at-torbox-and-real-debrid) for the exception), compressed archive members, pending jobs and SAB history. This procedure covers symlinks, and [signed STRM links](#signed-strm-links) with a few more steps. Encrypted stored RAR5 files are supported too.

Imported Usenet files have no original NZB for export, reprocessing or PAR2 repair. They start due for a health check. Arr ownership is matched again after the import.

### Files at TorBox and Real-Debrid

The import uses only what Decypharr saved. Nothing is added, selected or deleted at the service.

- **Accounts.** TorBox and Real-Debrid accounts come along with their main token. Extra download tokens and account proxies do not.
- **Other debrid services** are not supported. Their files stay in Decypharr, and the report counts them. An account without files there does not keep the old mount path.
- **Local downloads.** Videos that Decypharr downloaded to disk (action `download`) come along when its STRM export is on, because the export still streams them. Without the export they stay local files.
- **Logins.** Each Arr or category that sent torrents to Decypharr through a supported account gets a new [torrent login](/v2/torrents/sonarr-radarr/). It refuses every torrent until you choose what the service may do. So the move starts no downloads.
- **State.** The files start as **Unchecked**. infinidysk confirms TorBox files with the first daily check. Real-Debrid files are checked one by one, which takes about a week. A file that is gone shows as [**Lost**](/v2/torrents/health/#when-a-file-is-lost) after a second check, or after a day of refusals. That includes jobs that Decypharr marked as bad.
- **Archives.** Files inside an archive at the debrid service are not imported.
- **Running torrents** are not imported. Let the Arrs import them before you switch.

If a Usenet import from an older infinidysk version is still paused, and that Decypharr has debrid accounts, start over with a fresh `/config`.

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

For additional library roots, add a read-only volume and repeat `--library-dir` for each one. The report does not contact Usenet providers or debrid services. Check the following before proceeding.

- **Mount and links.** Verify the old mount path and the count of matching links. If the mount path is missing, the importer cannot identify old `nzbs/` links or restore symlinks on rollback.
- **Files.** Review skipped, unreadable and inconsistent files. Check that the queue has drained. Compare the importable count with the files you expect.
- **Debrid.** The report counts the jobs and files of each service, and gives the reason for files it cannot import. Read the notes at the end. One of them says when Decypharr must keep running.
- **Providers and Arrs.** Check the detected connections and skipped instances. Files listed under **needs NNTP probe** require a working provider during import. The importer may fetch up to 64 articles per file to verify the layout.

## 3. Choose the mount and start the import

| Your Decypharr library | Mount for infinidysk |
| --- | --- |
| Everything can be imported | infinidysk reuses the old mount path from the snapshot when it is valid. Check that the report shows the path your `__all__` symlinks use. If you need to override the mount, set `INFINIDYSK__MOUNT__DIR` to that exact path. Keep Decypharr stopped. |
| The report says that some files stay with Decypharr, or that its mount is still needed | Use a separate path such as `/mnt/infinidysk`. The old mount stays reserved for Decypharr. Neither path may contain the other, including through a symlink. Expect old links to be unavailable until they are rewritten or Decypharr is back online. |

Start with the [Docker Compose file](/v2/install/docker/#compose-file). Keep its FUSE device, permissions and shared mount. Add the import variable and the two extra volumes below. Use a new, empty directory for `/config`. The example assumes Decypharr used `/mnt/decypharr`. Leave both mount overrides commented out to use the imported settings, or uncomment only the one for your setup.

```yaml
services:
  infinidysk:
    environment:
      INFINIDYSK_IMPORT_FROM: decypharr:/source
      # Everything is imported, if you need to override the detected path
      # INFINIDYSK__MOUNT__DIR: /mnt/decypharr
      # Some files stay with Decypharr, choose a separate path
      # INFINIDYSK__MOUNT__DIR: /mnt/infinidysk
    volumes:
      - ./config-infinidysk:/config
      - /host/path/decypharr:/source:ro
      - /data/media:/data/media
      - /mnt:/mnt:rshared
      - /sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw
```

Give infinidysk write access to the library folders so it can replace links. Make the new mount visible to your Arrs and media server at the [same path](/v2/install/paths/). SQLite is the default. To use [PostgreSQL](/v2/operate/postgresql/), configure a fresh destination database before the first start.

Do not set `INFINIDYSK__DEBRID__ACCOUNTS` during the import. It replaces the imported accounts, and the import stops.

Run `docker compose up -d infinidysk`. If a provider is unavailable, correct its connection settings and restart with the same snapshot, destination and import variable. The import resumes without duplicating committed files. If the source changed, restore the original snapshot or start over with a fresh destination.

### Signed STRM links

Keep the original `strm.secret`, `strm.path`, `strm.enabled`, `app_url` and `url_base` in the stopped snapshot. Check the startup report for imported signed links. Decypharr must have saved stable file IDs.

- Mount the original export **read-only at the exact path in `strm.path`** inside infinidysk. For example, if Decypharr used `/export`, add `/host/path/export:/export:ro` to the volumes. Keep it visible through the rewrite and any rollback. In a container, a regular directory, a writable mount or a mount at a parent path will cause infinidysk to defer the STRM rewrite and block rollback. Check that the host path points to the actual Decypharr export.
- Copy the files into a separate writable library folder. A second bind mount of the export or one of its subfolders still points to the original files. Add only the copy to the library folders.
- Set the public URL in infinidysk. Keep the old signed URLs reachable until the copy is rewritten. If you use a reverse proxy, preserve the path and query string. Test playback and seeking from the copy. Symlinks and signed STRM links retire independently.

## 4. Verify playback and finish the switch

1. Create the admin account and review the import report on **System**. Check providers, categories, WebDAV credentials and any URL prefix. If you use Usenet, update the [SABnzbd connection](/v2/install/connect-arr/) in each Arr with the new address and API key.
2. For torrents, open Settings > Sources > Debrid and check that each account shows **Connected**. Then open Settings > Automation > Download client, open each torrent login, pick the **Debrid account** if it is empty, and choose [what the service may do](/v2/torrents/sonarr-radarr/#3-choose-what-the-service-may-do). Every Arr needs [a login of its own](/v2/torrents/sonarr-radarr/#2-make-one-login-for-each-arr). In each Arr, change the qBittorrent client to [these values](/v2/torrents/sonarr-radarr/#4-add-the-download-client-in-the-arr).
3. Add all [library folders](/v2/operate/library-folders/) in settings. The background scan rewrites matching symlinks to `.ids` links. It recognizes old `nzbs/` links under the Decypharr mount. The new mount keeps its own `/nzbs`.
4. Check the scan progress and any skipped links. Play one file from each source that you use: Usenet and every debrid account. With Usenet, also seek within a stored archive. Verify an existing Arr item and test one new grab. If some files stay with Decypharr, wait for the rewrite to finish, then restart Decypharr for those files only and test their links too.
5. Remove `INFINIDYSK_IMPORT_FROM` and the read-only `/source` volume from Compose. Keep the backup, library volumes and mount settings. Recreate the service with `docker compose up -d infinidysk`. Resume automation and trash removal only after checking the library. For a trial, leave automation paused.

:::caution[Rollback has a deadline]
Compatibility retires after a complete clean scan and seven days without use of the old links. Choosing **Stop accepting now** ends compatibility immediately. Symlinks and signed STRM links retire separately, and automatic rollback ends for each one when it retires. Keep your backup for exact restoration.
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

Rollback restores matching links as absolute `<old mount>/__all__/<folder>/<file>` symlinks, including links that previously used a relative path or `nzbs/`. This includes links to files at TorBox and Real-Debrid. It cannot bring back links that an Arr deleted or replaced after the switch, and it does not transfer new grabs back to Decypharr. Keep infinidysk stopped from now on, and take it out of your Compose file. If it starts again with this configuration, it changes the links again. Restore the original Arr client settings, start Decypharr and verify playback before resuming automation.
