---
title: Settings
description: How infinidysk 2.x stores settings, and the settings you are most likely to change.
---

Settings live in the database and are edited in the UI. Any setting can also be forced with an environment variable named `INFINIDYSK__<SECTION>__<KEY>`, for example:

```yaml
environment:
  INFINIDYSK__MOUNT__DIR: /mnt/remote/infinidysk
```

Forced values show in the UI but are not written back to the database. [Environment variables](/v2/reference/environment/) lists every setting, its variable name and the startup variables.

## Find a setting

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.5.0">since 2.5.0</a>

Choose **Search settings** above the list of categories, or press Ctrl+K (⌘K on a Mac) anywhere in Settings. Type what you are looking for:

- the name of the setting, or a word from its description;
- its key, as in the tables below, such as `queue.nzb_retention_days`;
- an everyday word. For example, "retention" finds how long history and unused NZBs are kept.

Choosing a result opens its category, opens **Advanced settings** if the setting is in there, and marks the setting. It changes nothing.

The address in your browser is then a link to that setting, such as `/settings/imports#queue-retention`. You can bookmark it. When you help someone, the part from `/settings` on works on their server too.

The fields of a provider, an Arr instance or a notification are not separate results. Searching for one, such as "pipeline depth", opens the category it belongs to.

## Useful settings

### Sources

| Setting | Default | What it does |
|---------|---------|--------------|
| Provider proxy<br/>`network.provider_proxy` | Off | Settings > Sources > Usenet. One SOCKS5 proxy for every Usenet provider connection. See [Provider proxy](/v2/install/providers/#provider-proxy). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| Debrid accounts<br/>`debrid.accounts` | None | Settings > Sources > Debrid. TorBox and Real-Debrid accounts; see [Connect a debrid account](/v2/torrents/debrid-accounts/). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a> |

### Delivery

| Setting | Default | What it does |
|---------|---------|--------------|
| Mount directory<br/>`mount.dir` | `/mnt/infinidysk` | Settings > Delivery > Mount. Where the library is mounted. Read at startup. |
| Built-in FUSE mount<br/>`mount.fuse` | On | Settings > Delivery > Mount. Turn it off if you only use WebDAV. Read at startup. |
| Disable file timestamps<br/>`mount.epoch_times` | Off | Settings > Delivery > Mount. For libraries moved off an rclone mount that used `--no-modtime`; see [Move off rclone](/v2/upgrade/rclone/). Read at startup. |
| Notify rclone of directory changes<br/>`rclone_rc.enabled` | Off | Settings > Delivery > WebDAV > Remote rclone mount. Tells an rclone mount of the WebDAV root which folders changed; see [Tell rclone about changes](/v2/operate/webdav/#tell-rclone-about-changes). Read at startup. |
| Performance preset<br/>`performance.preset` | Balanced | Settings > Delivery > Performance. Read-ahead, memory cache and optional disk cache; see [Performance and caching](/v2/operate/performance/). |
| Download speed limit<br/>`network.download_limit_mb_per_s` | No limit | Settings > Delivery > Performance. One cap on the combined download speed from all providers, in MB/s. Serving files to players is not limited. See [Performance and caching](/v2/operate/performance/#download-speed-limit). |

### Automation

| Setting | Default | What it does |
|---------|---------|--------------|
| Import strategy<br/>`imports.strategy` | Symlinks | Settings > Automation > Library. `symlinks` or `strm`; see [Choose an import strategy](/v2/install/import-strategy/). |
| Torrent logins<br/>`torrents.clients` | None | Settings > Automation > Download client. One login for each Arr that sends torrents; see [Use torrents with Sonarr and Radarr](/v2/torrents/sonarr-radarr/). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a> |
| Library folders<br/>`imports.library_dirs` | None | Settings > Automation > Library. See [Library folders](/v2/operate/library-folders/). |
| Notifications<br/>`notification_destinations` | None | Settings > Automation > Notifications. Choose where to send import, file health and provider alerts. See [Notifications](/v2/operate/notifications/). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |
| Imports at once<br/>`queue.concurrency` | 2 | Settings > Automation > Imports. 1–10. |
| Import sample size<br/>`health.import_check_percent` | 5% | Settings > Automation > Imports. Articles checked before an import completes, 5–100%. Below 100%, the [number of articles is also limited](/v2/how-it-works/import-pipeline/#how-much-an-import-checks). Independent of the health sample. At 100%, the import also performs the first health check. |
| Verify article offsets<br/>`queue.verify_article_offsets` | Off | Settings > Automation > Imports. Reads whole files before an import completes; see [Verify article offsets](/v2/how-it-works/import-pipeline/#verify-article-offsets). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |
| Keep unused NZBs<br/>`queue.nzb_retention_days` | 30 days | Settings > Automation > Imports. Days an unused NZB is kept. |

### System

| Setting | Default | What it does |
|---------|---------|--------------|
| Public URL<br/>`network.public_url` | Empty | Settings > System > Network. The address Arrs and media servers use; see [Reverse proxy](/v2/operate/reverse-proxy/#public-url). |
| Trusted proxies<br/>`network.trusted_proxies` | Local and private addresses | Settings > System > Network. Proxies whose `X-Forwarded-For` header is trusted. |
| Check for new versions<br/>`update.check` | On | Settings > System > Network. Looks for a new release once an hour; see [Update infinidysk](/v2/operate/updates/#turn-the-check-off). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| Single sign-on<br/>`auth.oidc` | Off | Settings > System > Access > Single sign-on. Sign in to the UI through an OIDC provider; see [Single sign-on](/v2/operate/sso/). |
| Password sign-in<br/>`auth.local_login` | On | Settings > System > Access > Single sign-on. Turn off to allow only SSO. |
| Prometheus metrics<br/>`metrics.prometheus` | Off | Settings > System > Access. Serves `/metrics` behind the admin API key; see [Prometheus metrics](/v2/operate/prometheus/). |

Health settings are listed in [Health checks and repair](/v2/how-it-works/health/#settings). UI theme and language preferences are per-browser in the sidebar Account menu; see [Web UI, Explorer and playback tester](/v2/operate/ui/#theme-and-language).
