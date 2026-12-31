---
title: Problems with torrents
description: What the messages about debrid accounts, refused torrents, archives, missing subtitles and lost files in infinidysk 2.x mean, and how to fix them.
---

Look for the reason in infinidysk first. Sonarr and Radarr do not show it.

- **A torrent:** open Queue > **Torrents**. The reason is below the name. **Details** shows all of it.
- **An account:** open Settings > Sources > Debrid.
- **A file that does not play:** open it in Explorer, or look under **Torrent files** on the Health page.

## Refused torrents

infinidysk refuses a torrent when it knows at once that it cannot use it. Nothing was started at the service. Sonarr and Radarr then try their next release.

| Message | Cause | Fix |
|---------|-------|-----|
| **TorBox does not have this torrent ready, and this download client may not start downloads.** | The login is set to **Cached only**. | Nothing. This is normal. To let TorBox download, choose [**Allow downloads**](/v2/torrents/sonarr-radarr/#3-choose-what-the-service-may-do). |
| **This torrent is not finished in the Real-Debrid account, and this download client may not start downloads.** | The login is set to **Already in this account**. | The same. With this choice, nearly every torrent is refused. |
| **No debrid account is chosen for this download client. Choose one in the settings.** | The login has no account, for example because the account was removed. | Edit the login and pick a **Debrid account**. |
| **Choose in the settings whether this download client may start downloads at the debrid service.** … | Nobody has chosen yet what the service may do. This also happens after you pick another account. | Edit the login and choose. |
| **… use the same login, so each would take the downloads of the others.** … | Two Arrs have the same username. | Make [a login for each Arr](/v2/torrents/sonarr-radarr/#2-make-one-login-for-each-arr). |
| **The app asks to seed this torrent, and infinidysk never seeds.** … | The indexer in the Arr has a seed ratio or a seed time. | See [Seeding](#seeding). |
| **The app asks to add torrents stopped.** … | **Initial State** in the Arr's download client is not **Start**. | Set it to **Start**. |
| **This torrent holds its files in archives, which cannot be streamed.** | The files are packed, for example as RAR. | None. See [Archives](#archives). |
| **Full disc releases are not supported.** | The torrent is a Blu-ray or DVD folder. | Take another release. |
| **No importable files found.** or **No video files found.** | The torrent has nothing that this Arr can import. | Take another release. |
| **Real-Debrid refused this torrent. It blocks some torrents for good, and it pauses an account for some minutes after many adds.** | Real-Debrid gives the same answer in both cases. | Wait some minutes. If it happens again with the same torrent, take another release. |
| **This torrent is in the Real-Debrid account already, with other files selected. Remove it there, then try again.** | You or another program added it with other files. | Remove it in your Real-Debrid account, if you do not need it there. |

## Torrents that are never taken

infinidysk cannot use these torrents. It writes the reason in the [log](/v2/operate/logs-traces/). When you add one by hand, the dialog shows it.

| Message | Cause | Fix |
|---------|-------|-----|
| **This torrent is marked private, and private torrents are not supported.** | See [Private torrents](#private-torrents). | Take another release. |
| **This torrent has only a v2 info hash, which is not supported.** | The torrent uses only the newer torrent format. | Take another release. |
| **This is not a magnet link.** or **This is not a valid torrent file: …** | The link or file is damaged, or it is something else. | Get the link or file again. |
| **The torrent file is larger than 10 MB.** | The file list is too large. | Try the magnet link of the torrent. |

## Torrents that wait or fail

**Waiting** is not an error. infinidysk goes on by itself. **Failed** needs you. For a torrent from an Arr, also [remove it in the Arr](/v2/torrents/sonarr-radarr/#if-a-download-fails-later).

| Message | Cause | Fix |
|---------|-------|-----|
| **Real-Debrid takes a new torrent every 20 seconds. Waiting for its turn.** | Several torrents were added at once. | Wait. |
| **The debrid account has no free download slot.** | Your plan runs no more downloads at once. | Wait, or remove downloads at the service that you do not need. |
| **The debrid account has used up its allowance.** | A limit of your plan is reached. | Wait until the service resets it. |
| **The debrid service finds no details of this torrent. Nobody may be sharing it.** | The service could not get the file list for 24 hours. | Take another release. |
| **The debrid service makes no progress with this download. Nobody may be sharing it.** … | The download stood still for 24 hours. | Take another release. |
| **The torrent is no longer in the … account.** | Somebody or another program removed it at the service. | Press **Retry**. |
| **A wanted file is not selected in the … account.** … | The torrent was added with other files. | Remove the torrent at the service, then press **Retry**. |
| **All torrents are paused.** | Somebody pressed **Pause torrents**. | Press **Resume torrents**. |

## Accounts

| Message | Cause | Fix |
|---------|-------|-----|
| **Token rejected** | The token was replaced or deleted at the service. | Create a new token there. Press **Enter new token**. |
| **No access with this plan** | The plan ended or does not allow API access. | Renew or change it at the service. Press **Reconnect**. |
| **Not confirmed yet** | The service has not answered. | Check that the server reaches the internet. infinidysk tries again by itself. |
| **This token belongs to a different account. Add it as a new account.** | You entered the token of another user. | Press **Add account** for the other user. |
| **This debrid account is already in the list.** | The same user is there already. | Use the account that is there. |
| **… file cannot be played because its … account was removed.** | The account is not in the settings any more. | Press **Add the account again**. |

## Private torrents

infinidysk refuses torrents that are marked private. A private tracker expects you to share what you download, and infinidysk does not seed.

infinidysk also never sends a tracker address with a personal key to the service. When a torrent has only such trackers, infinidysk uses it only if the service has it ready. It does not let the service download it. The message then says **none of its trackers is a plain public announce address**.

## Seeding

infinidysk does not seed, so it refuses a torrent when the Arr asks for it. In Sonarr and Radarr, each indexer has a **Seed Ratio** and a **Seed Time**. infinidysk takes torrents only from indexers where both are empty.

If an indexer requires you to seed, do not use it with infinidysk. Set the download client of that indexer in the Arr to a real torrent client.

## Archives

A player needs to jump to any place in a file. That does not work with files packed in an archive at a debrid service. This also applies to stored archives, which infinidysk can play from Usenet.

- **Before the download:** infinidysk refuses a torrent when it can see that it holds only archives.
- **After the download:** a service can pack files into an archive by itself. infinidysk then shows **TorBox packed this torrent into an archive, which cannot be played.** or **Real-Debrid packed several files of this torrent into one archive.** Take another release.

## Subtitles are missing with Real-Debrid

Real-Debrid delivers only common video files, and MP3, FLAC and M4A audio. When any other file is selected with them, it packs everything into one archive. infinidysk therefore selects only the files that Real-Debrid can deliver, and leaves out separate subtitle files.

- Subtitles inside the video file still work.
- Add separate subtitles with a subtitle program that writes them into your library folder.
- With TorBox you also get the separate subtitle files.

For the same reason, infinidysk refuses an album at Real-Debrid when a part of it is in another audio format.

## The Arr does not import a finished torrent

The torrent shows **Completed** in infinidysk, but it stays in the Arr's queue.

1. Read the message in the Arr's queue. infinidysk shows it too, on the **Usenet** tab of the Queue page, under **… download needs you in the Arr before it can import**.
2. If the Arr says that the path does not exist, check that it sees the mount or the STRM folder. See [Common mistakes](/v2/install/paths/#common-mistakes).
3. For any other reason, import or remove the torrent in the Arr yourself. [Clear stuck imports](/v2/install/connect-arr/#add-the-arr-to-infinidysk) does not act on torrents.

## The Arr cannot connect

- **The test fails with a wrong username or password:** copy both again from the login in infinidysk. After several wrong passwords, infinidysk blocks the sender for some time.
- **The test fails with another error:** check **URL Base**. It must be `/qbittorrent`. The field is one of the advanced settings.
- **The login says that an app uses it, but none of the Arr instances in the settings does:** add that Arr under Settings > Automation > Arr instances.

## A file does not play

1. Open the file in **Explorer**. A message at the top says when the account is the reason.
2. Press **Check access**.
3. If the check works, the service delivers the file. The cause is then the player, the mount or the network. Follow [Playback buffers or stops](/v2/help/troubleshooting/#playback-buffers-or-stops).
4. If the check fails, read the state. [What Health shows](/v2/torrents/hosted-files/#what-health-shows) says what to do.

A player that waits for a file when the account stops can hang for up to a minute.

## Still stuck?

[Reporting a bug](/v2/help/reporting/) lists what to include. The support pack leaves out debrid tokens and the usernames of torrent logins. It contains file and release names, so share it only with people you trust.
