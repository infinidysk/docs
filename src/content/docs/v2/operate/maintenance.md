---
title: Maintenance
description: The daily maintenance window in 2.x and the jobs that remove unlinked files, remove unread downloads, remove dead links, compact the database and back it up.
---

Maintenance jobs are housekeeping tasks. Each one can run by hand or once in every daily maintenance window. They live under Settings > System > Maintenance.

## What infinidysk deletes, and when

| What | When | On by default |
|------|------|---------------|
| Download history entries | 30 days after the download finished. The files stay. | Always |
| Unused NZBs | After **Keep unused NZBs**, 30 days by default | Yes |
| Files that the Arr no longer has and no library link leads to | When the Arr reports it, or at the [daily check](/v2/install/connect-arr/#daily-library-reconciliation) | Yes, with an Arr connected |
| Broken files no Arr imported | When a [health check](/v2/how-it-works/health/#settings) confirms the damage | Yes on a new install. After an upgrade from 1.x or a migration, they stay in **Needs action**. |
| STRM files no Arr imported | Once a day, when the download or its history entry is gone | Always |
| Unused torrent files | [Remove unused torrent files](#remove-unused-torrent-files) | Always, when there are torrent files |
| Library links to files that are gone | [Remove dead links](#remove-dead-links) | Yes |
| Unlinked files | [Remove unlinked files](#remove-unlinked-files) | No |
| Downloads nobody played for a number of days | [Remove unread downloads](#remove-unread-downloads) | No |

A download stays while your library links to it. A download you never linked is protected by its history entry only for the first 30 days. After that, **Remove unlinked files** can delete it when that job is on.

## The window

The window runs from 03:00 to 06:00 by default, in the container's time zone. Set `TZ` on the container (for example `TZ=Europe/Oslo`); without it the server uses UTC.

Every scheduled job runs once per window, one after another. A restart inside the window runs only what is left. A job still running when the window ends is stopped and runs again in the next one.

**Run now** and **Dry run** ignore the window. A dry run lists what the job would do and changes nothing. **Compact database** and **Back up database** have no dry run. One job runs at a time.

## Fetch recovery data

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

This job uses Usenet quota. It needs [PAR2 repair](/v2/how-it-works/health/#par2-repair), an active [repair bucket](/v2/operate/repair-bucket/), **Save recovery data** and a download budget of at least 36 MB per run. Scheduling is off by default. A budget of 0 turns off this job.

Save your budget, then choose **Dry run**. The estimate uses only the local catalog. Unknown sizes are listed separately. The job visits new imports first, then resumes older work. It yields to playback, imports and repairs. A scheduled run stops at the end of the window even if there is budget left.

The job keeps up to 16 distinct recovery packets per eligible set. At 2.5 MB per packet, that is about 40 MB per set plus the index and headers. The job never spends a repair attempt.

The budget tracks estimated Usenet traffic, including discovery and retries. Before each request the job sets aside enough for one maximum-size article. An interrupted transfer can use that full amount. The job stops when the remaining budget cannot cover another article. Your provider may count traffic differently.

## Remove unlinked files

Deletes downloads nothing in your library uses. A file is **unlinked** when no symlink or STRM file in a library folder points to it and its job is no longer in the download history. infinidysk forgets history entries after 30 days. Files you only played through the mount or WebDAV count as unlinked.

It needs your [library folders](/v2/operate/library-folders/). The job refuses to delete anything when:

- no library folder is set, or one is missing, unreadable or empty;
- fewer than 5 pointers are found;
- a library conversion is running or unfinished;
- an Arr does not answer, or one of its root folders is outside every library folder. A root folder that is a symlink counts by where it leads, and the report names the folder to add. See [A root folder behind a link](#a-root-folder-behind-a-link).

Files open in a player are skipped.

### A root folder behind a link

An Arr's root folder can lie behind a symlink to another disk. When infinidysk cannot follow that link, it does not see what is used there. **Remove unlinked files** and **Remove unused torrent files** then delete nothing. The report says **… leads through the link … to a folder that infinidysk does not see. Mount the disk behind the link in this container too**.

Mount that disk in the infinidysk container at the path the link leads to. If the report then asks you to add the folder, add it to your [library folders](/v2/operate/library-folders/).

### The 20-hour wait

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

A file goes only when two runs at least 20 hours apart both found it unlinked. A library folder that is out of view for one run, for example during a remount, costs nothing.

- The first run that finds a file unlinked only records it. A run 20 or more hours later deletes it if it is still unlinked.
- A file that is linked again, or back in the download history, is forgotten.
- A record older than 30 days starts over.
- Before it deletes, the run walks the library folders again. A file whose link is back stays.
- Dry runs, held runs and stopped runs record nothing.

The first **Run now** after you upgrade to 2.1.0 deletes nothing. It records what it finds, and a run 20 or more hours later removes those files. The report and the run history show how many files are still waiting.

### Review holds

The job deletes nothing and waits for you to review the list when it finds newly unlinked files and one of these is true:

- more than 90% of the files checked are newly unlinked;
- a library folder from the last run was removed from settings <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>;
- more than 20 files are newly unlinked, and they are more than 10% of the files the last run found linked <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>.

A newly unlinked file is one no earlier run recorded. The held report names the check that held it.

You can confirm a held report or a dry run. Files a run found unlinked at least 20 hours ago go when you confirm. For the other files, confirming starts the 20-hour wait. The button says which: **Remove N files now**, **Schedule removal of N files**, or both. The next run does not hold again for the same files. After a library folder is removed from settings, every file's wait starts over.

## Remove unused torrent files

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

Removes files of [debrid accounts](/v2/torrents/debrid-accounts/) that nothing needs any more. It removes them from infinidysk only. **Nothing at the debrid service is deleted.** The job runs in every window when there are torrent files.

When an Arr deletes a torrent file, infinidysk only stops tracking it. This job removes the file later. A file is unused when all of these are true:

- no Arr has it or waits for it;
- no symlink or STRM file in your library folders points to it;
- it is in no download list or history;
- nobody plays it.

A file goes only when two runs at least 20 hours apart both found it unused.

The job needs your [library folders](/v2/operate/library-folders/). They must cover every root folder of every enabled Arr, and hold at least five symlinks or STRM files in total. A root folder that is a symlink counts by where it leads; see [A root folder behind a link](#a-root-folder-behind-a-link). Until then every file stays, and the report says which folder to add.

Files that no Arr ever had, such as [torrents you added by hand](/v2/torrents/add-by-hand/), stay until you confirm. Press **Dry run**, read the list and confirm it. Files that have not waited 20 hours yet need another review later.

The job also waits for your review when a library folder was removed from settings or lost most of its links since the last run, or when too many files are unused at once. It keeps waiting for your review until you confirm a report that names that folder.

The other jobs on this page do not remove torrent files. **Remove dead links** only names library links to torrent files that are gone. It never removes them. Delete them yourself if you do not need them.

## Remove unread downloads

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

Deletes downloads nobody played for a while, with their history. It is for downloads no Arr imports, such as ones you add by hand or a streaming client adds, and play from the mount or WebDAV. Off by default.

Under the job, set:

- **Unread for (days)**: a download goes once none of its files was played for this many days. Default 30, at least 7.
- **Target category folders**: the folders under `/content` the job may remove from, such as `manual`. Case does not matter. Empty means every folder the job may use.

A play counts when one open of a file reads 10 MB or 1% of the file, whichever is smaller. Play times are saved at most once a day per file, so a download stays at least a day longer than the setting.

### What keeps a download

A download stays whole when any of its files:

- is open in a player;
- was imported by an Arr;
- is linked from a symlink or STRM file in your [library folders](/v2/operate/library-folders/);
- is in another download's history.

Links count as of the last walk of your library folders, just before the run removes anything. The job does not need library folders, but without them no link keeps a download.

### Category folders an Arr uses

The job leaves alone every download in a category folder that an enabled Arr downloads into, even when you list that folder. The one exception is a download a streaming client added with the **unread cleanup key**.

Use this when a streaming client and your Arrs share categories, such as `movies` and `tv`:

1. Under Settings > Automation > Download client, generate an **Unread cleanup key**. It must differ from the API key. To set it with a variable, use `INFINIDYSK__SAB__UNREAD_API_KEY`.
2. Enter it as the streaming client's SABnzbd API key. Keep your Arrs on the regular API key.

The unread cleanup key can add NZBs by URL and read the queue and history, nothing else. The cleanup applies to downloads added with it after you set it. If the same NZB is also sent with the regular API key while it is queued, the download stays protected.

The job needs to know which categories each Arr uses. When an enabled Arr was not checked since its settings changed, the run removes nothing. Run it again once the Arrs page shows every Arr checked.

### Runs

- Each run removes at most 100 downloads, oldest first. The next run goes on.
- A dry run lists what would go. Confirm it to remove the listed downloads that still qualify.
- A run stops when settings are saved, or an Arr's categories change, while it runs. Run it again.

Play times are recorded from the first start of 2.1.0. Recording starts over after a restore, after a crash, and whenever infinidysk may have missed a read. This keeps the job from deleting a file whose last play was not saved. Until play times cover the whole unread period, the **Unread for (days)** you set, a run removes nothing and says when it can. Once the history is cleared, a download's finish time is when its folder was made.

## Remove dead links

Removes symlinks and STRM files in your library that point to downloads that no longer exist, for example ones a health check deleted. Sonarr and Radarr drop the file and search again for monitored media. Scheduled by default.

When more than 5% of the links would go, it removes nothing and waits for review. If your import from 1.x skipped files, it holds every dead link for review, because some may belong to those files.

## Compact database

Gives unused space in the SQLite files back to the disk. These are the library database and the metrics store. On PostgreSQL only the metrics store is compacted, because PostgreSQL reclaims its own space. The disk needs free space of about twice the size of the file, and SQLite's temporary folder needs room for the file once more. Without that room, the run is skipped. Always scheduled. In the window it runs only when at least 25% and 100 MB can be reclaimed, and never while imports run.

## Back up database

Writes a checked copy of the SQLite database to the backup folder and keeps the newest ones. Off by default; skipped on PostgreSQL. See [Backups and restore](/v2/operate/backups/).
