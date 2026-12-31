---
title: Use torrents with Sonarr and Radarr
description: Give Sonarr and Radarr each a torrent login in infinidysk 2.x, fill in the download client, and choose between cached torrents only and downloads.
---

Sonarr and Radarr send torrents to infinidysk as if it were qBittorrent. infinidysk hands each torrent to your debrid account and adds the finished files to the mount. The Arr then imports a symlink or STRM file, the same as for Usenet.

You need a [debrid account](/v2/torrents/debrid-accounts/) in infinidysk, and a torrent indexer in the Arr.

## 1. Add the Arr to infinidysk

Add Sonarr and Radarr under Settings > Automation > Arr instances, if they are not there yet. See [Add the Arr to infinidysk](/v2/install/connect-arr/#add-the-arr-to-infinidysk).

infinidysk needs this to follow which files the Arr imports, replaces and deletes.

## 2. Make one login for each Arr

1. Open Settings > Automation > Download client.
2. Under **Torrents from Sonarr and Radarr**, press **Add login**.
3. Enter the **App name**, for example `Sonarr`. infinidysk fills in a **Username**.
4. Leave the **Password** empty. infinidysk makes a random one.
5. Pick the **Debrid account**.
6. Choose what the service may do. [The next section](#3-choose-what-the-service-may-do) explains the choices.
7. Press **Add login**.

:::caution[One login for each Arr]
Do this again for every Arr, also for a second Sonarr. infinidysk tells the Arrs apart by the login. When two Arrs use the same login, infinidysk refuses every new torrent from both.
:::

## 3. Choose what the service may do

This choice matters most when nobody watches the queue. Until you choose, infinidysk refuses every torrent from this login.

| Service | Choice | What happens when the service does not have the torrent |
|---------|--------|----------------------------------------------------------|
| TorBox | **Cached only** | infinidysk refuses it. The Arr tries its next release within seconds. |
| TorBox | **Allow downloads** | TorBox downloads it. This uses a download slot and can take hours. |
| Real-Debrid | **Already in this account** | infinidysk refuses it. The Arr tries its next release within seconds. |
| Real-Debrid | **Allow downloads** | Real-Debrid downloads it. This uses a download slot and can take hours. |

### TorBox

**Cached only** is the calm choice. TorBox says before the download whether it has a torrent ready. A torrent that is accepted is usually in your library soon. Everything else is refused at once, and the Arr goes on by itself.

An item stays missing when no release of it is ready at TorBox. The Arr shows no message about that.

### Real-Debrid

Real-Debrid does not say what other users cached. This makes both choices harder.

- **Already in this account** takes a torrent only when a finished copy is already in your account. Nearly every torrent is refused. It can work beside Usenet: the Arr takes the torrent if you have it, and goes on to a Usenet release if you do not. Without Usenet, most items stay missing.
- **Allow downloads** adds every torrent to your account. If Real-Debrid has it, it is ready soon. If not, it can wait for hours. The Arr does not look for another release in that time.

### If a download fails later

An accepted torrent can still fail, for example when nobody shares it. Then the Arr keeps it in its queue and does not try another release. **A person has to remove it in the Arr.** In the Arr's queue, remove the torrent and choose to blocklist the release and search again.

infinidysk ends a download that makes no progress for 24 hours. It shows **Failed** under Queue > **Torrents**.

## 4. Add the download client in the Arr

In Sonarr or Radarr, open Settings > Download Clients, add a client and pick **qBittorrent**. Turn on the advanced settings to see all fields.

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

Leave the other fields as they are. Press **Test**, then save.

The host under **qBittorrent connection** is the one your browser uses. The Arr can need another one, as the table says.

:::note[Seeding]
infinidysk does not seed. If an indexer in the Arr has a seed ratio or a seed time, infinidysk refuses its torrents. Do not use an indexer here that requires you to seed.
:::

The Arr must see the mount or the STRM folder, the same as for Usenet. See [Which path goes where](/v2/install/paths/).

## 5. Check that it works

1. Look at the login in infinidysk. It should say **Used by** and the name of the Arr. This can take a minute after the test.
2. Send one torrent from the Arr.
3. Open Queue > **Torrents** in infinidysk. The torrent is there, also when it was refused.

If the login says **No Arr uses it yet**, press **Test** in the Arr's download client again.

## When a torrent is refused

Sonarr and Radarr show **no reason** for a refused torrent. There is no entry in their queue, history or blocklist. infinidysk keeps the reason:

1. Open Queue > **Torrents**.
2. Set the status filter to **Refused**. The reason is below the name.

Each login also shows how many torrents it refused in the last 24 hours.

After a refusal, the Arr tries its next release within seconds. That can be another torrent or a Usenet release. When no release is left, the item stays missing. The Arr tries a refused torrent again when its feed still lists it, or when you search again.

When you pick a release by hand in the Arr, only that one is tried. The Arr then shows that the download client failed to add the torrent. The reason is in infinidysk.

[Problems with torrents](/v2/torrents/problems/) lists the reasons and what to do.

## When the Arr replaces a file

Sonarr and Radarr can replace a file with a better one. When an Arr has a torrent login, infinidysk keeps the old file until the new one is proved to be there. This also covers old files from Usenet.

You do not have to do anything. If the proof is missing for more than a day, the Health page lists the old file under **… file still waits for its replacement**. To stop waiting:

1. Check in the Arr that the new file plays.
2. Open the old file from the Health page.
3. Press **Stop keeping it**.

The file is not deleted at that moment. A [cleanup](/v2/operate/maintenance/#remove-unused-torrent-files) can remove it later, when nothing uses it any more.

## Change something later

- **Another account or choice:** edit the login in infinidysk. It applies to new torrents only. After you pick another account, choose again what the service may do.
- **A new password:** press **Generate** in the login and save. Then enter the new password in the Arr.
- **Remove a login:** the Arr can no longer send torrents or see running ones. Files in your library stay.
- **Remove an Arr and add it again:** infinidysk treats it as a new Arr. It follows the torrents that this Arr got before only after the [daily check](/v2/install/connect-arr/#daily-library-reconciliation) finds their links. For that, set your [library folders](/v2/operate/library-folders/). To change the address or API key of an Arr, edit it. Do not remove it.
