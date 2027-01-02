---
title: Problems with torrents
description: What the messages about debrid accounts, refused torrents, archives, missing subtitles and lost files in infinidysk 2.x mean, and how to fix them.
---

Sonarr and Radarr do not show the reason. Look in infinidysk:

- **A torrent:** open Queue > **Torrents**. The reason is below the name. Press the info icon (**Details**) to see all of it.
- **An account:** open Settings > Sources > Debrid.
- **A file that does not play:** open it in Explorer, or look under **Torrent files** on the Health page.

## Refused torrents

Sonarr and Radarr try the next release after a refusal.

A refused torrent can still be in your account. **Details** then says so. Remove it there only if no file in your library plays from it. After a magnet link with **Allow downloads** it can also use a download slot.

:::caution[Files in your library play from the torrents in your account]
If you delete a finished torrent at the service, its files in your library stop working. Before you remove one there, search for its files in Explorer.
:::

To change a login, open Settings > Automation > Download client and edit it.

- **TorBox does not have this torrent ready, and this download client may not start downloads.** This is normal with **Cached only**. To let TorBox download, choose [**Allow downloads**](/v2/torrents/sonarr-radarr/#3-choose-what-the-service-may-do).
- **This torrent is not finished in the Real-Debrid account, and this download client may not start downloads.** This is normal with **Already in this account**, which refuses nearly every torrent. To let Real-Debrid download, choose [**Allow downloads**](/v2/torrents/sonarr-radarr/#real-debrid).
- **No debrid account is chosen for this download client. Choose one in the settings.** The login has no account, for example because the account was removed. Pick a **Debrid account** in the login.
- **Choose in the settings whether this download client may start downloads at the debrid service.** Nobody has chosen yet, or you picked another account. The login says **Refuses every torrent: choose whether the service may download**. Choose in the login.
- **… use the same login, so each would take the downloads of the others.** Make [a login for each Arr](/v2/torrents/sonarr-radarr/#2-make-one-login-for-each-arr).
- **The app asks to seed this torrent, and infinidysk never seeds.** The indexer in the Arr has a seed setting. See [Seeding](#seeding).
- **The app asks to add torrents stopped.** In the Arr's download client, set **Initial State** to **Start**.
- **This torrent holds its files in archives, which cannot be streamed.** Take another release. See [Archives](#archives).
- **Full disc releases are not supported.** The torrent is a Blu-ray or DVD folder. Take another release.
- **No importable files found.** or **No video files found.** The torrent has nothing that this Arr can import. Take another release.
- **Real-Debrid calls this torrent an infringing file and refused it.** Real-Debrid blocks such torrents for good, and its terms forbid them. It also sends this error for some minutes after many adds. Wait a few minutes. If it happens again, take another release.
- **TorBox holds these files under another torrent, which infinidysk cannot use yet.** Take another release.
- **… none of its trackers is a plain public announce address, so they are not passed on.** The service does not have the torrent ready, and infinidysk does not let it download this one. See [Private torrents](#private-torrents).
- **This torrent is already in another category or has failed. Remove it there first.** The Arr sent this torrent before. Remove it under Queue > **Torrents**.
- **This torrent is in the Real-Debrid account already, with other files selected. If no file in your library plays from it, remove it there and try again. Otherwise take another release.** You, another program or an earlier import added it.

## Torrents that infinidysk cannot use

These are not in the list and not counted. The reason is in the [log](/v2/operate/logs-traces/). When you add one by hand, the dialog shows it.

- **This torrent is marked private, and private torrents are not supported.** Take another release. See [Private torrents](#private-torrents).
- **This torrent has only a v2 info hash, which is not supported.** The torrent uses only the newer torrent format. Take another release.
- **This is not a magnet link.** or **This is not a valid torrent file: …** The link or file is damaged, or it is something else. Get it again.
- **The torrent file is larger than 10 MB.** Try the magnet link of the torrent.

## Torrents that wait or fail

**Waiting** is not an error. infinidysk tries again by itself. **Failed** needs you. Stop the download at the service if it still runs there. For a torrent from an Arr, also [remove it in the Arr](/v2/torrents/sonarr-radarr/#if-a-download-fails-later).

- **Real-Debrid takes a new torrent every 20 seconds. Waiting for its turn.** Several torrents were added at once, or infinidysk has just started. Wait.
- **The debrid account has no free download slot.** Wait, or stop a **running** download at the service that you do not need.
- **TorBox keeps this torrent in its own queue until a download slot is free.** All download slots of your plan are taken. TorBox starts the torrent by itself, but it can take many hours. Wait, or stop a running download at TorBox that you do not need.
- **The debrid account has used up its allowance.** Wait until the service resets it.
- **Real-Debrid's firewall refused the request.** The firewall of the service stopped this request. Your account is fine. infinidysk tries again later.
- **The debrid service finds no details of this torrent. Nobody may be sharing it.** or **Real-Debrid could not read the magnet link.** The service did not get the file list. infinidysk waits 24 hours for TorBox, and Real-Debrid gives up after a few minutes. Take another release. TorBox can go on after that and keep a download slot busy, so remove the torrent there too.
- **The debrid service makes no progress with this download. Nobody may be sharing it.** There was no progress for 24 hours. Take another release.
- **TorBox packed this torrent into an archive, which cannot be played.** or **Real-Debrid packed several files of this torrent into one archive.** Take another release. See [Archives](#archives).
- **The torrent is no longer in the … account.** Somebody or another program removed it at the service. Press **Retry**.
- **A wanted file is not selected in the … account.** or **This torrent has other files selected in the Real-Debrid account.** The torrent was added with other files. If no file in your library plays from it, remove it at the service, then press **Retry**. Otherwise take another release.

## Account errors

The states of an account, such as **Signed out**, are in [What the states mean](/v2/torrents/debrid-accounts/#what-the-states-mean).

- **This is a different account at the service. Add it as a new account.** Press **Add account** and sign in there.
- **This debrid account is already in the list.** Use the entry that is there.
- **… file cannot be played because its … account was removed.** Press **Add the account again**.

## Private torrents

Do not use a private tracker with infinidysk. It expects you to share what you download, and infinidysk does not seed. infinidysk refuses a `.torrent` file that is marked private. A magnet link does not say that it is private.

infinidysk also never sends a tracker address with a personal key to the service. When a torrent has only such trackers, infinidysk uses it only if the service has it ready. It does not let the service download it.

## Seeding

infinidysk refuses a torrent when the Arr asks to seed it. In Sonarr and Radarr, each indexer has seed fields, such as **Seed Ratio** and **Seed Time**. All of them must be empty, also the one for season packs.

For an indexer that requires you to seed, set a real torrent client as its download client in the Arr.

## Archives

infinidysk cannot play files that are packed in an archive at a debrid service. This also applies to stored archives, which it can play from Usenet.

infinidysk refuses a torrent when it can see that it holds only archives. A service can also pack the files after the download. The torrent then fails.

## Subtitles are missing with Real-Debrid

Real-Debrid delivers only common video files, and MP3, FLAC and M4A audio. When any other file is selected with them, it packs everything into one archive. infinidysk therefore selects only the files that Real-Debrid can deliver, and leaves out separate subtitle files.

- Subtitles inside the video file still work.
- Add separate subtitles with a subtitle program that writes them into your library folder.
- With TorBox you also get the separate subtitle files.

For the same reason, infinidysk refuses an album at Real-Debrid when a part of it is in another audio format.

## The Arr does not import a torrent

First read the warning in the queue of Sonarr or Radarr. The Queue page in infinidysk has the reason too: open **Downloads** under **… download needs you in the Arr**. Then find the torrent in Queue > **Torrents**.

- **It shows Failed:** [remove it in the Arr](/v2/torrents/sonarr-radarr/#if-a-download-fails-later).
- **It shows Completed:** act on the warning.
  1. If the path does not exist, check that the Arr sees the mount or the STRM folder. See [Common mistakes](/v2/install/paths/#common-mistakes).
  2. For any other reason, import or remove the torrent in the Arr yourself. [Clear stuck imports](/v2/install/connect-arr/#add-the-arr-to-infinidysk) does not act on torrents.
- **It shows another state:** wait.

A season pack that still waits for a file can show a warning too. Then wait.

## The Arr cannot connect

- **The test fails with a wrong username or password:** copy both again from the login in infinidysk. After several wrong passwords, infinidysk also refuses the right one for some time. The [log](/v2/operate/logs-traces/) then says `too many failed logins`. Wait, then test again.
- **The test fails with another error:** check **URL Base**. It must be `/qbittorrent`. The field is one of the advanced settings.
- **The login says that no connected Arr matched it:** add the Arr under Settings > Automation > Arr instances, or check its connection there.

## A file does not play

1. Open the file in **Explorer**. A message at the top says when the account is the reason.
2. Press **Check access**.
3. If the check works, the service delivers the parts that it read. When more than 8 MB of the file failed before, press it again until all of them are checked. After that the cause is the player, the mount or the network. Follow [Playback buffers or stops](/v2/help/troubleshooting/#playback-buffers-or-stops).
4. If the check fails, read the state. [What Health shows](/v2/torrents/health/#what-health-shows) says what to do.

## Still stuck?

[Reporting a bug](/v2/help/reporting/) lists what to include. The support pack leaves out debrid tokens and the usernames and passwords of torrent logins. It contains file and release names, so share it only with people you trust.
