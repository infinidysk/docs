---
title: Add torrents by hand
description: Add magnet links and torrent files on the Queue page of infinidysk 2.x, choose the debrid account, and see what each state means.
---

You can add a torrent yourself, without Sonarr or Radarr. You need a [debrid account](/v2/torrents/debrid-accounts/) that is enabled.

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

## Add torrents

1. Open **Queue** and select the **Torrents** tab.
2. Press **Add torrents**.
3. Paste **Magnet links**, one on each line. Or press **Choose files** and pick `.torrent` files. You can do both, for up to 50 torrents at once.
4. Pick the **Debrid account** and the **Category**. The category is the folder under `/content` where the files appear.
5. Choose [what the service may do](/v2/torrents/sonarr-radarr/#3-choose-what-the-service-may-do): **Cached only** or **Already in this account**, or **Allow downloads**.
6. Press **Add torrents**.

When every torrent was added, the dialog closes. Otherwise it lists the result of each one:

| Result | What it means |
|--------|---------------|
| **Added** | infinidysk works on it. |
| **Already in the list** | You added this torrent before. If it failed, press **Retry** in the list. To change the choice, remove it from the list first. |
| **Refused** | infinidysk or the service did not take it. The reason is below the name. |
| **Not added** | infinidysk cannot use this link or file, or the torrent is in the list with another account. The reason is below the name. |

Press **Add more** to correct the rest.

## Which files you get

The same rules apply as for an NZB. infinidysk leaves out samples, programs and other [blocked files](/v2/how-it-works/import-pipeline/#filtering-and-samples). It cannot use archives.

With Real-Debrid you get only common video files, and MP3, FLAC and M4A audio. Separate subtitle files are left out; see [Subtitles are missing with Real-Debrid](/v2/torrents/problems/#subtitles-are-missing-with-real-debrid).

## What each state means

| State | What happens |
|-------|--------------|
| **Waiting for the service** | The service looks for the file list of the torrent. |
| **Checking files** | infinidysk reads a little of the files to see that the service delivers them. |
| **Waiting** | Something holds it up. The reason is below the name. infinidysk tries again by itself. |
| **Refused** | infinidysk or the service did not take it. The reason is below the name. |
| **Failed** | It cannot go on without you. The reason is below the name. |

The other states say what happens now.

A refused torrent can [still be in your account](/v2/torrents/problems/#refused-torrents).

Press the info icon (**Details**) in the row to see the files, the folder, the dates and the full reason.

## Pause, retry and remove

- **Pause** stops the work of infinidysk on one torrent. **Pause torrents** at the top does that for all of them. A download that already runs at the service goes on there. Usenet imports are not affected.
- **Retry** tries a failed torrent again, or one that you added by hand and that was refused.
- **Remove** takes the torrent off the list. Files in your library stay. A download that runs at the service goes on there until you stop it at the service.

:::note[Torrents from an Arr]
Sonarr and Radarr do not see torrents that you add by hand. A torrent that an Arr sent also shows here. When you remove it here, the Arr does not see it any more.
:::

## Find and play the files

Open **Explorer** and look in the category folder. A torrent file has a cloud icon, and its details say **Torrent at TorBox** or **Torrent at Real-Debrid**. Press **Play** to test it.

No cleanup removes these files unless you confirm it. To remove them, use **Remove** in Explorer. Nothing is deleted at the service.

[Health of torrent files](/v2/torrents/health/) explains why a file can stop playing later.
