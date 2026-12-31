---
title: Health of torrent files
description: Why files at TorBox and Real-Debrid can disappear, what the Health page of infinidysk 2.x shows then, and what to do.
---

A torrent file is a file in your library that comes from a debrid service. It is not on your disk, and the service decides how long it stays. Your library link can be fine while the file behind it is gone.

## What the services do

| Service | What happens |
|---------|--------------|
| TorBox | Removes the files of a torrent 30 days after anybody at TorBox last downloaded them. |
| Real-Debrid | Links to the files stop working after some months, even when the torrent still shows as finished in your account. |

These are rules of the services, and they can change. infinidysk does not read files only to keep them there.

:::caution[This is not a backup]
Do not use a debrid account as the only place for a file that you cannot get again.
:::

## How infinidysk checks

While **Routine checks** is on under Settings > Automation > Health monitoring, infinidysk asks each account once a day which files it has. At Real-Debrid it also asks about the link of each file, about once a week.

These checks read no data of the files. They show that the service says it has a file. **Only a read proves that a file plays.**

infinidysk does not trust one bad answer:

- When the service says that a file is gone, infinidysk asks again at least 15 minutes later. Only a second such answer counts.
- When the service says that it cannot serve a file now, infinidysk waits for a day. If every answer in that day is the same, the file counts as lost.
- When the service does not answer, or your token or plan has a problem, no file counts as lost.

## What Health shows

Open **Health** and look at **Torrent files**. It has one part for each account and lists the files with a problem.

| State | What it means | What to do |
|-------|---------------|------------|
| **Available** | The last check found no problem. | Nothing. |
| **Unchecked** | Nobody has checked this file yet. | Nothing, or press **Check access**. |
| **Not confirmed** | The last check got no clear answer. | Wait. infinidysk checks again. |
| **Unavailable** | The service says that it cannot serve the file now. | Wait. This can pass. |
| **Maybe lost** | The service said once that it does not have the file. | Wait. A second check decides. |
| **Lost** | The service no longer has the file, or could not serve it for a day. | [Replace or remove it](#when-a-file-is-lost). At Real-Debrid, first press **Check access**: infinidysk checks a lost file there again only when somebody plays it. |
| **Read failed** | A player or a check asked for data and did not get it. | Press **Check access**. |
| **Back again** | The service has a lost file again. | Press **Check access** to prove that it can be read. |
| **Account down** | The account serves nothing now. | [Look at the account](/v2/torrents/debrid-accounts/#what-the-states-mean). |

The Overview page also shows these problems. You can get a message with the events **File needs action** and **File recovered** in [Notifications](/v2/operate/notifications/#choose-events).

### Check access

**Check access** is on the Health page and in the details of a file in Explorer. It asks the service about the file and then reads up to 8 MB of it. That counts as traffic of your account. It can take up to 45 seconds.

If parts of the file failed before, the check reads those first. When there is more to read, press it again to go on. When the service does not answer, nothing changes. Try again later.

## When a file is lost

[Automatic replacement](/v2/how-it-works/health/#repair) is for Usenet files only. For a torrent file, you decide.

**An Arr has the file.** Health says **Choose another release in the Arr that has this file.**

1. Open the episode or movie in Sonarr or Radarr.
2. Start an interactive search and pick another release.

The Arr can pick a torrent or a Usenet release. infinidysk [keeps the old file](/v2/torrents/sonarr-radarr/#when-the-arr-replaces-a-file) until the new one is confirmed.

**No Arr has the file.** Health says **No Arr has this file. Open it to remove it from infinidysk.** Open the file and press **Remove**.

## When many files stop at once

This is almost always the account, not the files. Open Settings > Sources > Debrid. If the account is disabled, removed, without a plan or has a rejected token, fix that. The files play again when the service confirms the account.

:::caution
Do not delete files in the Arr because of an account problem.
:::

## What infinidysk never does

- It does not delete anything at the service.
- It does not switch a file to another account or another release.

When an Arr deletes a torrent file, infinidysk stops tracking it. The job [Remove unused torrent files](/v2/operate/maintenance/#remove-unused-torrent-files) removes it from infinidysk later. The copy at the service stays until you or the service remove it.
