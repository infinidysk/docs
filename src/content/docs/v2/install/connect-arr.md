---
title: Connect Arr instances
description: Add infinidysk 2.x as a SABnzbd download client in Sonarr, Radarr and other Arrs, and add the Arrs to infinidysk.
---

infinidysk speaks the SABnzbd API, so every Arr adds it as a SABnzbd download client for Usenet.

Sonarr and Radarr can also send torrents, when you have a TorBox or Real-Debrid account. For that they add infinidysk a second time, as a qBittorrent client. See [Use torrents with Sonarr and Radarr](/v2/torrents/sonarr-radarr/). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

## Add the download client

In each Arr, add a **SABnzbd** download client:

| Field | Value |
|-------|-------|
| Host | `infinidysk` (the container name) when the Arr is on the same Docker network. Otherwise the address of the Docker host. |
| Port | `3000` on the same Docker network. Otherwise the host port in your Compose file, also `3000` in the [example](/v2/install/docker/#compose-file). |
| API key | The **API key** field under Settings > Automation > Download client. Not the unread cleanup key, which is for streaming clients. |
| Category | One of the **Categories** under Settings > Automation > Download client, for example `tv` or `movies` |

The download client has no path field. infinidysk tells the Arr where each completed download is: in the mount with symlinks, in the STRM folder with STRM. The Arr must see that folder. The same path as in infinidysk is simplest; otherwise add a Remote Path Mapping. See [Which path goes where](/v2/install/paths/#when-paths-cannot-match).

:::caution[Do not use the mount as a root folder]
Set the Arr's root folder to a normal folder, for example `/data/media/tv`, never a folder in the mount. The mount is read-only for the Arrs, so imports fail there. See [Which path goes where](/v2/install/paths/).
:::

Press **Test** in the Arr, then save. To check the whole path, send one download from the Arr. It shows on the **Queue** page in infinidysk, and the Arr imports it when it is done.

### Remove Completed

Leave **Remove Completed** on in the download client settings of the Arr. Sonarr, Radarr and Lidarr turn it on for every new download client. A client you added years ago can still have it off, so check older ones.

After an import, the Arr removes the download from the infinidysk history. Your files stay, and your library links keep working.

With it off, the history entry stays until infinidysk forgets it, by default 30 days after the download finished. Until then, [Remove unlinked files](/v2/operate/maintenance/#remove-unlinked-files) skips that download, even when nothing in your library uses it anymore.

## Add the Arr to infinidysk

Add each Arr under Settings > Automation > Arr instances with its URL and API key. Choose the type for each instance. Use **HolyArrs** for both of its compatibility APIs. See [HolyArrs setup](#holyarrs) before adding it.

Use the final server URL. If you change the server address or path, enter the API key again. infinidysk follows redirects within the same origin. It also accepts an upgrade from HTTP to HTTPS on the same host using the default ports.

infinidysk then finds out which categories each Arr owns by reading its download clients. You do not map categories by hand. The instance shows what was found.

For Arrs with full queue and library support, infinidysk 2.x does the following.

- tells the Arr to check its queue as soon as a job completes or fails;
- registers a webhook in the Arr, so it knows which library file came from which download;
- clears stuck queue entries the Arr cannot import (already imported, not an upgrade, sample, needs extraction) and, where it helps, blocklists the release and searches again;
- runs daily library reconciliation against the Arr to remove items whose library file was deleted;
- asks the Arr for a replacement when [health checks](/v2/how-it-works/health/) find a broken file.

Clearing stuck entries and automatic replacement are for Usenet. infinidysk only reports a stuck or failed torrent, and [you decide about a lost torrent file](/v2/torrents/health/#when-a-file-is-lost).

Queue clearing is on by default. To handle stuck entries yourself, turn off **Clear stuck imports** under Settings > Automation > Imports > Arr queue.

Whisparr works like Sonarr and Radarr. Both Whisparr and Sportarr support symlinks and STRM imports.

### Sportarr

infinidysk can do less with Sportarr than with the other Arrs:

- **No automatic replacement.** A broken file moves to **Needs action** on the Health page. Replace it in Sportarr yourself. Clearing a stuck import can blocklist the release, but does not search again.
- **No automatic removal.** When Sportarr deletes a file, infinidysk keeps its item.
- **Library folders are required** to match files with Sportarr. infinidysk finds out which files Sportarr imported through the symlinks and STRM files in your [library folders](/v2/operate/library-folders/).

### HolyArrs

Use this profile for the main versions of movies and shows. You can connect either library or both. Music and alternate versions are outside the scope of this profile.

1. In infinidysk, select **Symlinks** for imports. Add the [library folders](/v2/operate/library-folders/) that HolyArrs uses. Map each folder to the path HolyArrs sees.
2. Mount the infinidysk filesystem at the same path in both containers. In HolyArrs set `HOLYARRS_FOLLOW_LINKS=1` and set `HOLYARRS_LINK_TARGETS` to that mount path. Leave **Place a link** off. This lets HolyArrs keep the permanent `.ids` target when the completed download disappears from history.
3. Add infinidysk as a SABnzbd downloader in HolyArrs. Set separate categories for shows and movies. Give music its own category. Turn off per-version category overrides. An override can leave a file unprotected until a scan finds its link.
4. In HolyArrs, open **Settings > API Keys**, enable **Answer Seerr and Overseerr**, then select **Make key** for each library you use. Use an account with settings permission so infinidysk can register its webhook. Leave file deletion disabled.
5. Under **Settings > Automation > Arr instances** in infinidysk, select **HolyArrs**. Enter the server URL, including any proxy prefix, and choose the library. Save one entry per row you need.

| Library | Example saved URL | API key |
| --- | --- | --- |
| Movies | `http://holyarrs:6262/radarr` | Movies |
| Shows | `http://holyarrs:6262/sonarr` | Shows |

If you already added one of these URLs as Sonarr or Radarr, discovery pauses that entry. Change its type to **HolyArrs**. Keep the same URL and library. Use a new entry for a different library.

If you set Arr instances through the environment, the UI locks the list. Edit the [full list](/v2/install/unattended/#lists-and-ids) in `INFINIDYSK__ARR_INSTANCES` or the file named by `INFINIDYSK__ARR_INSTANCES_FILE`. Change only that entry's `profile` to `holyarrs` so its name, ID and URL stay the same.

With Docker Compose, run `docker compose up -d --force-recreate infinidysk` after changing either the variable or the file. A restart alone can leave the old configuration in place. If you run the binary directly, restart it with the updated environment.

**Test** checks the server and key. After saving, check that the downloader shows as verified and the webhook has a URL. If the webhook fails, check settings permission and the public URL of infinidysk. HolyArrs must reach that address directly, without a redirect. Daily scans still work while the hook is unavailable.

HolyArrs polls for completed downloads and handles stuck imports and replacements. Import and rename events ask infinidysk to check the current library links. A file missing from the list may still have another copy. The scan keeps it. If a mapped root is empty or unreadable, removal of unlinked files and unread downloads waits until the root is populated and readable.

If you move the mount, keep the previous path available until you update the links in HolyArrs. infinidysk skips those folders during library conversion.

When another Arr releases a shared download, infinidysk keeps the file if HolyArrs may still use it. The file can remain indefinitely if **Remove unlinked files** is off.

### Daily library reconciliation

Once a day, infinidysk reads each enabled Arr's library inventory and deletes virtual items whose Arr file no longer exists, catching webhook deliveries that were missed while infinidysk was down, and those it could not match to a file. For [Sportarr](#sportarr) and [HolyArrs](#holyarrs) this scan only updates ownership. It never deletes files.

If you remove a title from the Arr and keep its files, infinidysk keeps them too, as long as their links stay in one of your [library folders](/v2/operate/library-folders/).

When an Arr reports a delete or an upgrade, infinidysk acts at once only if the file's number and path in the Arr both fit its own record. Otherwise the daily check decides, up to a day later. Before that check deletes a file, it looks at the links in your library folders, and keeps every file that a link still leads to.

If infinidysk cannot identify a Sonarr or Radarr instance, it postpones cleanup. If an upgrade reuses the same library path during that time, the previous download can remain after the connection recovers. Run [Remove unlinked files](/v2/operate/maintenance/#remove-unlinked-files) after the old download leaves history. The job skips downloads still in history.

Torrent files are not deleted here. infinidysk stops tracking them, and [Remove unused torrent files](/v2/operate/maintenance/#remove-unused-torrent-files) removes them later. When Sonarr or Radarr has a torrent login, infinidysk first [keeps a missing file](/v2/torrents/sonarr-radarr/#when-the-arr-replaces-a-file) until the new one is confirmed, or until it knows that nothing replaces it.

A run that would delete more than 5% of an Arr's owned items deletes nothing and holds the list under **Library cleanup on hold** on the Health page. Review the listed paths there and choose **Keep all** or **Delete files**. **Delete files** deletes only the files that the Arr still lacks and that no link leads to.

A run also deletes nothing for an Arr while you have set library folders, but infinidysk cannot see part of that Arr's library: a link or a library folder cannot be read, or the Arr lists a file that infinidysk has no record of and that is missing in your library folders. The log names it, and infinidysk tries again later. Mount that folder to let the daily check decide again. For an Arr with a torrent login, infinidysk holds the list in this case too, also when that file is outside your library folders. Then add the Arr's root folder to them.

### Very long Arr queues

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

Queue clearing reads the first 10,000 entries of each Arr's queue. Sonarr before version 5 lists one entry per episode, so a few large season packs can fill that quickly.

When a queue is longer, the Queue page shows **The &lt;Arr&gt; queue is too long to read in full**, and the Overview page lists it at the top. Stuck downloads past the first 10,000 entries are not cleared. A download whose entries run past the end of the read also waits. Both are handled once the queue is shorter. Clear the Arr's queue backlog to bring it under the limit.

If your Arrs reach infinidysk through a reverse proxy, set the public URL; see [Reverse proxy](/v2/operate/reverse-proxy/).

## Lidarr

Lidarr categories always hand off as [symlinks](/v2/install/import-strategy/), so Lidarr and your media server must see the mount.

Files on the mount are read-only, so Lidarr cannot write tags into them. In Lidarr, set **Write Metadata to Audio Files** to **Never** under Settings > Metadata. While it is on, the Arr instance in infinidysk shows a warning. infinidysk only reads this setting; it never changes it.

## Chaptarr

Chaptarr's SABnzbd client has two category fields: one for audiobooks and one for ebooks. Give each its own category, for example `audiobooks` and `books`, and add both to **Categories** under Settings > Automation > Download client first. infinidysk then knows which kind of book each download holds, so a broken audiobook is only replaced by an audiobook. If both fields name the same category, that category holds both kinds.

Chaptarr categories always hand off as [symlinks](/v2/install/import-strategy/), so Chaptarr and your media server must see the mount.

:::caution[Readarr is no longer supported]
Readarr is abandoned upstream, so 2.x supports Chaptarr instead. 2.x does not start while a Readarr instance is configured; only early pre-releases accepted one. Before you update, remove it under Settings > Automation > Arr instances (or from [`INFINIDYSK__ARR_INSTANCES`](/v2/reference/environment/#arr-instances-arr_instances-arr)), then add Chaptarr after the update. If you already updated, start the previous version to remove it, or set `INFINIDYSK__ARR_INSTANCES` to a list without it.

The [upgrade from 1.x](/v2/upgrade/) does not carry Readarr instances over.
:::
