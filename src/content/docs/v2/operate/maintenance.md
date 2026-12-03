---
title: Maintenance
description: The daily maintenance window in 2.x and the jobs that remove unlinked files, remove dead links, compact the database and back it up.
---

Maintenance jobs are housekeeping tasks. Each one can run by hand, as a dry run, or once in every daily maintenance window. They live under Settings > System > Maintenance.

## The window

The window runs from 03:00 to 06:00 by default, in the container's time zone. Set `TZ` on the container (for example `TZ=Europe/Oslo`); without it the server uses UTC.

Every scheduled job runs once per window, one after another. A restart inside the window runs only what is left. A job still running when the window ends is stopped and runs again in the next one.

**Run now** and **Dry run** ignore the window. A dry run lists what the job would do and changes nothing. One job runs at a time.

## Remove unlinked files

Deletes downloads nothing in your library uses. A file is **unlinked** when no symlink or STRM file in a library folder points to it and its job is no longer in the download history. Files you only played through the mount or WebDAV count as unlinked.

It needs your [library folders](/v2/operate/library-folders/). The job refuses to delete anything when:

- no library folder is set, or one is missing, unreadable or empty;
- fewer than 5 pointers are found;
- a library conversion is running or unfinished;
- an Arr does not answer, or one of its root folders is outside every library folder.

Files open in a player are skipped.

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

## Remove dead links

Removes symlinks and STRM files in your library that point to downloads that no longer exist, for example ones a health check deleted. Sonarr and Radarr drop the file and search again for monitored media. Scheduled by default.

When more than 5% of the links would go, it removes nothing and waits for review.

## Compact database

Gives unused space in the SQLite files back to the disk. Always scheduled; skipped on PostgreSQL. In the window it runs only when at least 25% and 100 MB can be reclaimed, and never while imports run.

## Back up database

Writes a checked copy of the SQLite database to the backup folder and keeps the newest ones. Off by default; skipped on PostgreSQL. See [Backups and restore](/v2/operate/backups/).
