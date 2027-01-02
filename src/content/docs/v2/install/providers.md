---
title: Usenet providers
description: Add Usenet providers in infinidysk 2.x from the catalog, set priority levels and download caps, and send provider connections through a SOCKS5 proxy.
---

This page is about Usenet. To play torrents from TorBox or Real-Debrid, see [Connect a debrid account](/v2/torrents/debrid-accounts/). That works without a Usenet provider.

## Add a provider

Pick your provider from the catalog under Settings > Sources > Usenet (up to 2.5.0: Settings > Platform > Providers). The profile fills in the hostname, port and **backbone**, so you only enter your username, password and connection count.

If your provider is not in the catalog, enter a custom hostname and port. A custom provider can pick a backbone from the catalog; without one it is a group of its own.

Each provider has:

| Field | Notes |
|-------|-------|
| Connections | The most connections your plan allows. |
| Pipeline depth | Requests in flight per connection, 1–16. 4 by default. A higher value helps most when the provider is far away. |
| Priority | Lower numbers are asked first. See below. |
| Download cap | Optional, in GB. Monthly with a reset day, or a prepaid block that resets only by hand. |

Use **Test connection** in the provider dialog to verify your credentials before saving. If a provider later rejects your login, infinidysk pauses it and marks it **Login rejected**; fix the account or credentials and press **Retry login**.

## Backbones

Many providers resell the same article storage, called a backbone. Providers on the same backbone are missing the same articles, so asking a second one after a miss rarely helps. infinidysk treats providers that share a backbone as one group.

The priority editor links providers that share a backbone with a dashed gutter line and a **Same backbone as …** notice. The backbone comes from the catalog and cannot be typed in by hand.

## Priority levels

Providers with the same priority number form one pool and share the load. The next level is asked only when every provider in the level before it missed an article. This is always on.

Drag providers between levels in the priority editor. The UI labels levels **Primary** (`priority: 0`), **Fallback 1** (`priority: 1`), **Fallback 2** (`priority: 2`), and so on. A common setup:

- **Primary (`priority: 0`):** your unlimited providers, on different backbones.
- **Fallback 1 (`priority: 1`):** block accounts, used only for articles the primary level is missing.

## Download caps

When a provider uses up its cap, requests go to other providers until it resets. Health checks skip a provider at its cap first, so playback keeps its data. Monthly quotas reset at 00:00 UTC on the configured reset day.

To adjust a provider's tracked usage — for example when adding a block that is already partly used — open its row menu and choose **Reset usage**. You can enter **Already used (GB)** and, for monthly plans, choose **Make today the monthly reset day**.

## Speed test

**Speed test** in a provider's row actions under Settings > Sources > Usenet measures that provider in MB/s. 2.4.0 redesigned the test; this section describes the new one.

The test downloads articles of SABnzbd's public 10 GB test post. It warms up for 2 seconds and measures for 10 seconds. It uses the provider's saved connections and pipeline depth. An enabled provider keeps one or two connections free for playback. When it has only one connection, the test uses that one at depth 1. A disabled provider uses all its connections.

- **Budget** is the most data the test may download. The dialog shows an estimate when a recent speed is known.
- **Spend block quota** must be on before a test can use a provider with a block quota, or one that likely shares its account.
- **Ignore the download limit for this test** lifts your [download speed limit](/v2/operate/performance/#download-speed-limit) for the test only.

The test waits for imports and background work to pause, and stops when playback starts. What it downloads counts against the provider's download cap. It changes no settings. The result says whether it ran directly or through the [proxy](#provider-proxy).

To compare pipeline depths, save a depth, run the test, and repeat with another one. 2.4.0 removed the automatic pipeline tuning of older versions.

## Provider proxy

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

infinidysk can send every Usenet provider connection through one SOCKS5 proxy. It is off by default, and providers are reached directly. Set it up with **Edit proxy** in the **Provider proxy** panel under Settings > Sources > Usenet.

| Field | Notes |
|-------|-------|
| Use the proxy | Off keeps the other fields for later. |
| Host | The proxy's host name or IP address, without a scheme or port. |
| Port | 1080 by default. |
| Username, Password | Optional. Enter both or neither. |

What goes through the proxy:

- Every provider connection, at every priority level, uses the proxy. Arr, webhook, debrid and other HTTP traffic do not. Debrid services see the IP address of your server.
- The proxy looks up provider names. infinidysk sends it the provider's hostname, not an address.
- With TLS on, the provider's certificate and name are still checked through the tunnel.

If the proxy fails, nothing connects directly. Providers wait for the proxy. A proxy failure does not mark articles missing and does not count against a provider. The log shows one warning, and each affected provider shows the proxy's reason in its status. Only an answer from the proxy that the provider itself is unreachable, refused the connection or timed out counts against that provider.

**Test proxy** in the dialog tries the settings you entered, before you save them. It opens a tunnel to one of your enabled providers and reads its greeting. It does not send your provider login. The provider check on a provider uses the saved proxy.

A saved change applies without a restart. Reads already running finish on their connection. New connections use the new route. The speed test shows when it runs through the proxy. Saving a new route stops a test that is running.

:::caution
SOCKS5 sends the proxy username and password unencrypted. A provider with TLS off also sends its login and articles through the proxy in plain text; the dialog warns about this.
:::

A saved proxy password is only sent to the host and port it was saved with. When you change the host or port, enter the password again or clear it. Support packs mask the proxy host, username and password.

## The catalog

The catalog is maintained by the community. To add or fix a provider, ask in `#infinidysk-development` on [Discord](https://discord.gg/DAya7W6QMa).
