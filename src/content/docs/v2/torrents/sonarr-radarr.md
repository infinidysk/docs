---
title: Use torrents with Sonarr and Radarr
description: Give Sonarr and Radarr each a torrent login in infinidysk 2.x, fill in the download client, and choose between cached torrents only and downloads.
---

Sonarr and Radarr send torrents to infinidysk as if it were qBittorrent. infinidysk hands each torrent to your debrid account and adds the finished files to the mount. The Arr then imports a symlink or STRM file, the same as for Usenet.

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

You need a [debrid account](/v2/torrents/debrid-accounts/) in infinidysk, and a torrent indexer in the Arr.

## 1. Add the Arr to infinidysk

Add Sonarr and Radarr under Settings > Automation > Arr instances, if they are not there yet. See [Add the Arr to infinidysk](/v2/install/connect-arr/#add-the-arr-to-infinidysk).

infinidysk needs this to follow which files the Arr imports, replaces and deletes. Set your [library folders](/v2/operate/library-folders/) too. The [cleanup](/v2/operate/maintenance/#remove-unused-torrent-files) and some checks need them.

If your settings come from environment variables, set [`INFINIDYSK__ARR_INSTANCES`](/v2/reference/environment/#arr-instances-arr_instances-arr) and [`INFINIDYSK__IMPORTS__LIBRARY_DIRS`](/v2/reference/environment/#imports-imports) first.

## 2. Make one login for each Arr

1. Open Settings > Automation > Download client.
2. Under **Torrents from Sonarr and Radarr**, press **Add login**.
3. Enter the **App name**, for example `Sonarr`. infinidysk fills in a **Username**.
4. Leave the **Password** empty. infinidysk makes a random one.
5. Pick the **Debrid account**.
6. Choose [what the service may do](#3-choose-what-the-service-may-do).
7. Press **Add login**.

If your logins come from environment variables, the button is missing. See [Torrent logins](/v2/reference/environment/#torrent-logins-torrents).

:::caution[One login for each Arr]
Do this again for every Arr, also for a second Sonarr. infinidysk tells the Arrs apart by the login. When two Arrs use the same login, infinidysk refuses every new torrent from both.
:::

## 3. Choose what the service may do

This choice matters most when nobody watches the queue. Until you choose, infinidysk refuses every torrent from this login.

| Service | Choice | What happens when the service does not have the torrent |
|---------|--------|----------------------------------------------------------|
| TorBox | **Cached only** | infinidysk refuses it. The Arr tries the next release within seconds. |
| TorBox | **Allow downloads** | TorBox downloads it. This uses a download slot and can take hours. |
| Real-Debrid | **Already in this account** | infinidysk refuses it. The Arr tries the next release within seconds. |
| Real-Debrid | **Allow downloads** | Real-Debrid downloads it. This uses a download slot and can take hours. |

infinidysk waits up to 20 seconds for the service to answer. If there is no answer by then, if the account has no free slot or allowance, or while torrents are paused, it accepts the torrent anyway. If that torrent fails later, you have to [remove it in the Arr](#if-a-download-fails-later). So do not leave torrents paused while the Arrs search.

### TorBox

**Cached only** is the best choice when nobody watches the queue. TorBox says before the download whether it has a torrent ready. infinidysk refuses everything else, and the Arr tries the next release.

An item stays missing when no release of it is ready at TorBox. The Arr shows no message about that.

### Real-Debrid

Real-Debrid does not say what other users cached. If you rely on torrents, choose **Allow downloads**.

- **Allow downloads** adds every torrent to your account. If Real-Debrid has it, it is ready soon. If not, it can wait for hours. The Arr does not look for another release in that time.
- **Already in this account** takes a torrent only when a finished copy is already in your account. Nearly every torrent is refused. This only suits an Arr that also uses Usenet.

### If a download fails later

An accepted torrent can still fail, for example when nobody shares it. Then the Arr keeps it in its queue and does not try another release. The Overview page then says **… download needs you in the Arr**. The Queue page has the reason. **You have to remove it in the Arr.** In the Arr's queue, remove the torrent and choose to blocklist the release and search again.

infinidysk gives up on a download that makes no progress for 24 hours. The service can go on with it and use a download slot, so stop it there too.

## 4. Add the download client in the Arr

In Sonarr or Radarr, open Settings > Download Clients, add a client and pick **qBittorrent**. Turn on the advanced settings to see all fields.

If the Arr also uses Usenet, keep its SABnzbd client and add this one beside it. The Arr's **Delay Profiles** decide which one it takes first. By default it takes Usenet when the quality is the same.

infinidysk shows the values under **qBittorrent connection** and **Torrent logins**. Use the copy buttons.

| Field in the Arr | Value |
|------------------|-------|
| Host | `infinidysk` (the container name) when the Arr is on the same Docker network. Otherwise the address of the Docker host. |
| Port | `3000` on the same Docker network. Otherwise the host port in your Compose file. |
| Use SSL | Off, unless the Arr reaches infinidysk through HTTPS. |
| URL Base | `/qbittorrent` |
| Username | The username of this Arr's login. |
| Password | The password of this Arr's login. Copy it from the list in infinidysk. |
| Category | Keep the Arr's default, or enter another name. infinidysk makes the folder. |
| Initial State | **Start**. infinidysk refuses torrents that are added stopped. |
| Remove Completed | On. The files stay in your library. |
| All seed fields (in each torrent indexer, not here) | Empty. |

Leave the other fields as they are. Press **Test**, then save.

The host under **qBittorrent connection** is the one your browser uses. The Arr can need another one.

:::caution[infinidysk does not seed]
It refuses torrents from an indexer that has a seed ratio or a seed time. Do not use a private tracker, or an indexer that requires you to seed.
:::

The Arr must see the mount or the STRM folder, the same as for Usenet. See [Which path goes where](/v2/install/paths/) and [Without FUSE](/v2/operate/webdav/#without-fuse).

## 5. Check that it works

1. Look at the login in infinidysk. It should say **Used by** and the name of the Arr. This can take a minute after the test.
2. Send one torrent from the Arr.
3. Open Queue > **Torrents** in infinidysk. The torrent shows **Completed** when its files are ready.
4. Look in the Arr. It imports the files within a few minutes.
5. Play the file in your media server.

If the login says **No Arr uses it yet**, press **Test** in the Arr's download client again.

## When a torrent is refused

Sonarr and Radarr show **no reason** for a refused torrent, and no entry in their queue, history or blocklist. Look in infinidysk:

1. Open Queue > **Torrents** and set the status filter to **Refused**. The reason is below the name. When the Arr tries the same torrent again, the entry shows the latest try.
2. If the torrent is not there, look in the [log](/v2/operate/logs-traces/). Private torrents and unreadable `.torrent` files are only there.

The Arr tries the next release within seconds. That can be another torrent or a Usenet release. When no release is left, the item stays missing until the Arr's feed or a new search finds one.

When you pick a release by hand in the Arr, only that one is tried. The Arr then shows that the download client failed to add the torrent.

[Problems with torrents](/v2/torrents/problems/) lists the reasons and what to do.

## When the Arr replaces a file

Sonarr and Radarr can replace a file with a better one. The Arr changes its own link at once, so you play the new file. When the Arr has a torrent login, infinidysk keeps the old file on the mount until infinidysk confirms the new one. This also covers old files from Usenet.

You do not have to do anything. After more than a day without confirmation, the Health page lists the old file under **… file still waits for its replacement**. If it says that infinidysk cannot see the new file, add the folder of that file to your [library folders](/v2/operate/library-folders/). If it cannot read the new file, check that the library folder is mounted and readable.

To stop waiting before infinidysk confirms the new file:

1. Play the new file in your media server.
2. Open the old file from the Health page.
3. Press **Stop keeping it**.

Then infinidysk deletes a Usenet file at once if no Arr uses it any more. A torrent file stays until the [cleanup](/v2/operate/maintenance/#remove-unused-torrent-files) finds that nothing uses it.

## Change something later

- **Another account or choice:** edit the login in infinidysk. It applies to new torrents only. After you pick another account, choose again what the service may do.
- **A new password:** press **Generate** in the login and save. Then enter the new password in the Arr.
- **Remove a login:** the Arr can no longer send torrents or see running ones. Files in your library stay.
- **Remove an Arr and add it again:** infinidysk treats it as a new Arr. It follows the Arr's earlier torrents again only after the [daily check](/v2/install/connect-arr/#daily-library-reconciliation) finds their links in your library folders. To change the address or API key of an Arr, edit it. Do not remove it.
