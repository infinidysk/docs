---
title: Stremio via AIOStreams
description: Stream Usenet in Stremio with infinidysk 2.x and AIOStreams. AIOStreams searches your indexers, and infinidysk plays the result.
---

You can use infinidysk 2.x with Stremio through [AIOStreams](https://github.com/Viren070/AIOStreams). You do not need an Arr or a library for this.

- **AIOStreams searches.** infinidysk 2.x has no search and no indexers of its own, and it has no Stremio addon. You add your indexers in AIOStreams.
- **infinidysk plays.** AIOStreams sends the address of the NZB you pick to infinidysk through the [SABnzbd API](/v2/reference/api/#sabnzbd-api). infinidysk downloads the NZB from there and imports it, and the player streams the file over [WebDAV](/v2/operate/webdav/). The file is not downloaded to disk first.

:::note[Coming from 1.x?]
The Search Profile and its manifest URL are a [1.x feature](/v1/guides/stremio/). They do not work with 2.x. Use the NzbDAV service below instead.
:::

## 1. Collect the details from infinidysk

You need [Usenet providers](/v2/install/providers/) in infinidysk first. Then copy:

- the **API key** under Settings > Automation > Download client. If your Arrs use the same categories and infinidysk should clean up what you watched, copy the [**Unread cleanup key**](/v2/operate/maintenance/#category-folders-an-arr-uses) instead;
- the **Username** and **Password** under Settings > Delivery > WebDAV > Connection.

## 2. Add the service in AIOStreams

In AIOStreams, open **Services** and add **NzbDAV**. infinidysk was called NzbDAV before, and 2.x uses this service.

| Field | What to enter |
|-------|---------------|
| URL | The address of infinidysk that AIOStreams can reach, without `/api`. AIOStreams uses it for the API and for WebDAV, also when you set a Public URL. In the same Docker network: `http://infinidysk:3000`. |
| Public URL | The address your player can reach, such as `https://infinidysk.example.com`. Needed only when the player cannot reach the first address and AIOStreams does not proxy the streams. |
| API key | The key from step 1. |
| WebDAV username and password | From step 1. |
| AIOStreams Auth Token | Optional. A `username:password` pair from `AIOSTREAMS_AUTH`. AIOStreams then proxies the streams, so players do not need to reach infinidysk. It also helps with players that refuse stream addresses that contain a login. When its proxy fails, AIOStreams gives the player the direct address, which contains your WebDAV login. |

The names can differ a little between AIOStreams versions. The [AIOStreams Usenet guide](https://aiostreams.org/guides/usenet/) has the current ones.

If players or AIOStreams reach infinidysk from outside your network, put it behind a [reverse proxy](/v2/operate/reverse-proxy/) with HTTPS. Without HTTPS, the API key and the WebDAV login can be read on the way.

## 3. Add your indexers

Add the **Newznab** addon in AIOStreams for each indexer. If you use Prowlarr or NZBHydra2, add its own addon instead; it connects all your indexers at once. Start with one indexer. Many indexers at once can make a search time out.

Then save, install the addon in Stremio and play a Usenet result.

## Clean up what you watched

No Arr manages these downloads, so they stay in infinidysk until something removes them. [Remove unread downloads](/v2/operate/maintenance/#remove-unread-downloads) deletes downloads nobody played for a number of days. It is off by default.

If your Arrs use the same categories, it removes only downloads added with the [Unread cleanup key](/v2/operate/maintenance/#category-folders-an-arr-uses). Remove downloads you added with the regular API key yourself in Explorer.

## If it does not play

Pick a result in Stremio, then open **Queue** in infinidysk.

- **Nothing arrived.** Check the URL, the API key and the WebDAV login in AIOStreams. The URL must not end in `/api`. With a wrong WebDAV login, AIOStreams can stop before it sends anything.
- **The import failed.** The history entry shows the reason. **Could not fetch the NZB** means that infinidysk cannot download it from your indexer. For other reasons, try another result.
- **It imported but does not play.** Check the WebDAV login. Then check who must reach the stream address, which is the Public URL when you set one, and the URL otherwise:
  - **Direct playback:** the player must reach it. This is the case without an Auth Token, or when the AIOStreams proxy fails. Some players refuse addresses that contain a login. Set the Auth Token then.
  - **Proxied playback:** the player must reach AIOStreams, and AIOStreams must reach the stream address.
- **AIOStreams shows no Usenet results.** The search runs in AIOStreams. Check your indexers and their timeout there.
