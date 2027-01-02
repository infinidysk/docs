---
title: Health checks and repair
description: How 2.x finds missing articles, when it asks an Arr for a replacement, and the settings that control it.
---

Health checks look for files whose articles have gone missing from your providers, ideally before you press play. A file that cannot be fixed is replaced through its Arr.

This page is about files from Usenet. Files from TorBox and Real-Debrid have other checks and other states. See [Health of torrent files](/v2/torrents/health/).

## Principles

- Nothing is deleted or replaced on weak evidence. Timeouts, provider errors and authentication failures never count as missing data.
- Two confirmed misses at least 15 minutes apart are needed before anything destructive happens.
- Health work yields to playback and imports.
- A file open in a player is never hidden or replaced.

## What a check does

A check asks your providers whether a sample of the file's articles exist (5% by default, at least 5), then downloads three of them and verifies their checksums. For MP4 files it also reads the container layout.

New releases are checked often; a check is due again after about as long as the release has been posted, up to 90 days. A file that failed during playback goes to the front of the queue.

## States

| State | Meaning |
|-------|---------|
| Unchecked | Imported, not checked yet. |
| Healthy | The last check found nothing wrong. |
| Degraded | A few articles are missing, within limits a player can survive; gaps are filled during playback. |
| Suspect | One confirmed miss; a second check follows in 15 minutes. |
| Repairing | Damage confirmed; a replacement is being requested. |
| Hidden | The Arr accepted a replacement request; the file is hidden until the new one imports, or for up to 24 hours. |
| Needs action | infinidysk cannot or may not fix it; it is listed under **Needs action** on the Health page. |
| Ignored | Not a media file, so it is not checked. |

## Repair

When a file is confirmed broken and its Arr is known, 2.x blocklists the release in that Arr, waits up to two minutes for the Arr to queue a replacement, and otherwise deletes the Arr's file and starts a search. Each file gets three attempts, with a growing wait between them.

The rejected release is remembered for 14 days, so the Arr cannot import the same copy again. At most three searches per episode or movie run in 30 minutes.

### Replacement limit <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

Automatic replacement stops after 3 replacements of the same episode, movie, album or book through one Arr in any 14 days. The count covers every file of that media, so a run of different bad releases cannot go on forever.

- A replacement that passes its health check still counts. A sampled check can pass while playback finds damage later.
- A replacement the Arr had already queued on its own does not count.
- A file that holds several episodes needs room under the limit for each of them.

At the limit the file is kept and listed under **Needs action** on the Health page. Its message says when the next automatic replacement is allowed. **Try another replacement** allows one more now. The file's own three attempts still apply.

### Replacement outcome <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

When the Arr imports a single file for the replaced episode or movie, its first conclusive check is added to the replaced file's health history. The entry says the replacement passed its sampled health check, or failed it.

The outcome stays unknown, and the history says so, when the new file covers only part of a replaced season pack, when the Arr imports several files, and for albums and books.

A broken file no Arr imported (unowned) is deleted by default. Installs upgraded from 1.x, or migrated from altmount or Decypharr, keep it in **Needs action** instead.

## Using the Health page

- **Needs action:** Select files on the current page or across all pages to run bulk **Re-check**, **Try another replacement**, or **Remove** actions.
- **Library cleanup on hold:** Appears when [daily Arr library reconciliation](/v2/install/connect-arr/#daily-library-reconciliation) finds more than 5% of an Arr's files missing. For an Arr with a torrent login it also appears when files are missing while infinidysk cannot see part of the Arr's library. You can **Keep all** or **Delete files**.
- **Rejected releases:** Lists releases currently blocklisted for 14 days after replacement requests.
- **History:** Searchable 30-day log of health check results, filterable by outcome.

## Order of work

Health work runs in this order: playback rechecks, due repairs, due confirming checks of suspect files and hidden-file follow-ups, unchecked files, rechecks you start, then routine checks. A large backlog of new files does not delay repairs, or the second check that confirms damage. The schedule on the Health page shows work due now in the same order, then later work by due time.

## PAR2 repair

PAR2 repair is off by default. Turn on **PAR2 repair** under Settings > Automation > Health monitoring (`health.par2_repair`, <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>), save and restart. Before 2.4.0 it was the experiment `par2-repair`. If you used that, it stays on after the update.

PAR2 repair rebuilds missing articles from the release's PAR2 recovery data:

- when an import fails because articles are missing;
- when a broken file has no Arr, or its Arr has used up its replacement attempts;
- for a file a health check finds degraded, before it fails.

The last two need **Replace broken files automatically**. Imports and repairs you start yourself work without it. For a broken file that an Arr can replace, the Arr comes first.

In the Explorer, file details offer **Check availability** and **Repair with PAR2**. A check sends small availability requests for every article and spot-checks a few bodies; it does not download the file or verify every byte. A repair needs the original NZB. The Health page lists pending work and the latest 20 results, and can cancel a job.

Rebuilt articles are verified and saved in the config folder. Library paths do not change, and playback reads the repaired bytes. Saved repairs are part of backup, restore and cleanup. Playback keeps priority over repair work. You can also [keep verified articles in a private S3-compatible bucket](/v2/operate/repair-bucket/).

The limits are fixed:

| Limit | Value |
|-------|-------|
| Attempts per repair | 3, six hours apart |
| Missing slices | 8 per PAR2 set |
| Time per attempt | 1 hour |
| Source data read per attempt | 100 GB |
| Release set size | 16 GB |
| Working memory | 256 MB |
| Availability requests while idle | 64 at a time |
| Saved repairs | 4 GB locally. With a bucket, live articles can leave disk only after the remote bytes are verified again |

What to expect:

- **One repair covers the whole release** and reads it about three times. This counts toward your provider quota.
- **An import can wait hours for its repair.** If the saved repair is lost before the import finishes, the import fails and the Arr can look for another release.
- **Every file in the release needs PAR2 data,** subtitles and other small files too.
- **New damage within six hours of a repair waits.** You can start a repair by hand in the file details.
- **A broken file that no Arr imported stays in Needs action** once its release had a repair, also when such files are set to be deleted.
- **Turning off automatic replacement** does not cancel repairs that are already queued. Cancel them on the Health page.
- **Turning PAR2 repair off** keeps the saved repairs, and playback still uses them. Their cleanup stops, so up to 4 GB stays on disk. An import that waits for a repair fails within about 15 minutes.

infinidysk must be able to write to `/config/repairs`, and other users must not. If the group or others can write to it, repairs fail. After you fix the permissions, start a failed repair again by hand.

Scheduled health checks find the files to repair. The optional [recovery data job](/v2/operate/maintenance/#fetch-recovery-data) saves parity for later use without starting a repair.

## Settings

Under Settings > Automation > Health monitoring:

| Setting | What it does |
|---------|--------------|
| **Routine checks** | Run routine checks, also the daily check of debrid accounts. Playback failures are still recorded when off. On by default. |
| **Health sample size** | `health.check_percent`: articles checked by scheduled checks, re-checks and playback reports, 5–100%. 5% by default. |
| **Analyze media automatically** | Read each good media file once with ffprobe and show its codecs in the Explorer. Never changes health. On by default. |
| **Replace broken files automatically** | Ask the Arr for a replacement. Off keeps broken files in **Needs action** instead. On by default. |
| **Broken files not imported by an Arr** | Delete them (the default), or keep them in **Needs action**. A file whose release had a PAR2 repair is always kept. |
| **Keep files with small gaps** | Allow playback over small gaps. Off treats any confirmed miss as missing. On by default. |
| **PAR2 repair** | Rebuild missing articles from the release's PAR2 data. See [PAR2 repair](#par2-repair). Applies after a restart. Off by default. |

The separate **Import sample size** control is under Settings > Automation > Imports; see [Settings](/v2/reference/settings/).

Below 100%, an import checks [a limited number of articles](/v2/how-it-works/import-pipeline/#how-much-an-import-checks). Set `INFINIDYSK__HEALTH__IMPORT_CHECK_PERCENT=100` to check every article during import while keeping `INFINIDYSK__HEALTH__CHECK_PERCENT=5` for later checks. Omitting the import setting uses its default of 5; `null` is not accepted. Saved changes apply to subsequent import attempts; an attempt already running keeps its starting value. Full availability checks do not download and verify the entire file.
