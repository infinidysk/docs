---
title: Connect Arr instances
description: Add infinidysk 2.x as a SABnzbd download client in Sonarr, Radarr and other Arrs, and add the Arrs to infinidysk.
---

infinidysk speaks the SABnzbd API, so every Arr adds it as a SABnzbd download client.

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

## Add the Arr to infinidysk

Add each Arr under Settings > Automation > Arr instances with its URL and API key. Each instance has a type (Sonarr, Radarr, Lidarr, Chaptarr, Whisparr or Sportarr); there is one list for all of them.

infinidysk then finds out which categories each Arr owns by reading its download clients. You do not map categories by hand. The instance shows what was found.

With an Arr connected, 2.x:

- tells the Arr to check its queue as soon as a job completes or fails;
- registers a webhook in the Arr, so it knows which library file came from which download;
- clears stuck queue entries the Arr cannot import (already imported, not an upgrade, sample, needs extraction) and, where it helps, blocklists the release and searches again;
- runs daily library reconciliation against the Arr to remove items whose library file was deleted;
- asks the Arr for a replacement when [health checks](/v2/how-it-works/health/) find a broken file.

Queue clearing is on by default. To handle stuck entries yourself, turn off **Clear stuck imports** under Settings > Automation > Imports > Arr queue.

Whisparr works like Sonarr and Radarr. Both Whisparr and Sportarr support symlinks and STRM imports.

### Sportarr

infinidysk can do less with Sportarr than with the other Arrs:

- **No automatic replacement.** A broken file moves to **Needs action** on the Health page. Replace it in Sportarr yourself. Clearing a stuck import can blocklist the release, but does not search again.
- **No automatic removal.** When Sportarr deletes a file, infinidysk keeps its item.
- **Library folders are required** to match files with Sportarr. infinidysk finds out which files Sportarr imported through the symlinks and STRM files in your [library folders](/v2/operate/library-folders/).

### Daily library reconciliation

Once a day, infinidysk reads each enabled Arr's library inventory and deletes virtual items whose Arr file no longer exists, catching any webhook deliveries that were missed while infinidysk was down. For [Sportarr](#sportarr) it only updates which files Sportarr imported, and deletes nothing.

If a reconciliation run would delete more than 5% of an Arr's owned items, it deletes nothing and holds the list under **Library cleanup on hold** on the Health page. Review the listed paths there and choose **Keep all** or **Delete files**.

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
