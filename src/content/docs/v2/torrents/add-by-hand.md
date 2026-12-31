---
title: Add torrents by hand
description: Add magnet links and torrent files on the Queue page of infinidysk 2.x, choose the debrid account, and see what each state means.
---

You can add a torrent yourself, without Sonarr or Radarr. You need a [debrid account](/v2/torrents/debrid-accounts/) that is enabled.

## Add torrents

1. Open **Queue** and select the **Torrents** tab.
2. Press **Add torrents**.
3. Paste **Magnet links**, one on each line. Or press **Choose files** and pick torrent files. You can do both, for up to 50 torrents at once.
4. Pick the **Debrid account** and the **Category**. The category is the folder under `/content` where the files appear.
5. Choose what the service may do:
   - **Cached only** (TorBox) adds a torrent only when TorBox has it ready.
   - **Already in this account** (Real-Debrid) adds a torrent only when a finished copy is in your account. Nearly every torrent is refused.
   - **Allow downloads** lets the service download what it does not have. This uses a download slot and can take hours.
6. Press **Add torrents**.

When every torrent was added, the dialog closes. Otherwise it lists the result of each one:

| Result | What it means |
|--------|---------------|
| **Added** | infinidysk works on it. |
| **Already in the list** | You added this torrent before, with the same choice. |
| **Refused** | infinidysk or the service did not take it. The reason is below the name. |
| **Not added** | This is not a magnet link or torrent file that infinidysk can use. |

Press **Add more** to correct the rest.

## Which files you get

The same rules apply as for an NZB. infinidysk leaves out samples, programs and other [blocked files](/v2/how-it-works/import-pipeline/#filtering-and-samples). It cannot use archives.

With Real-Debrid you get only common video files, and MP3, FLAC and M4A audio. [Subtitles are missing](/v2/torrents/problems/#subtitles-are-missing-with-real-debrid).

## What each state means

| State | What happens |
|-------|--------------|
| **Waiting to start** | infinidysk has the torrent and has sent nothing yet. |
| **Adding to the account** | infinidysk adds the torrent at the service. |
| **Waiting for the service** | The service looks for the file list of the torrent. |
| **Downloading** | The service downloads it. You see the progress, the speed and the time left. |
| **Checking files** | infinidysk reads a little of the files to see that the service delivers them. |
| **Adding to the library** | infinidysk makes the folder and the files. |
| **Completed** | The files are in the library. |
| **Waiting** | Something holds it up. The reason is below the name. infinidysk goes on by itself. |
| **Paused** | You paused it. |
| **Refused** | Nothing was started. The reason is below the name. |
| **Failed** | It cannot go on without you. The reason is below the name. |

Open **Details** from the row to see the files, the folder, the dates and the full reason.

## Pause, retry and remove

- **Pause** stops the work of infinidysk on one torrent. **Pause torrents** at the top does that for all of them. A download that already runs at the service goes on there. Usenet imports are not affected.
- **Retry** tries a failed torrent again, or one that you added by hand and that was refused.
- **Remove** takes the torrent off the list. Files in your library stay. A download that runs at the service goes on there until you remove it at the service.

:::note[Torrents from an Arr]
Sonarr and Radarr do not see torrents that you add by hand. A torrent that an Arr sent also shows here. When you remove it here, the Arr does not see it any more.
:::

## Find and play the files

Open **Explorer** and look in the category folder. A torrent file has a cloud icon, and its details say **Torrent at TorBox** or **Torrent at Real-Debrid**. Press **Play** to test it.

No cleanup removes these files unless you confirm it. To remove them, use **Remove** in Explorer. Nothing is deleted at the service.

[How long hosted files stay](/v2/torrents/hosted-files/) explains why a file can stop playing later.
