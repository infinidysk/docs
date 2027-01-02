---
title: Environment variables
description: Every environment variable infinidysk 2.x reads, including the INFINIDYSK__ variables that set any setting from Docker Compose.
---

There are two kinds of variables:

- **Startup variables** (`INFINIDYSK_LISTEN`, `PUID`, …) are read once when the process starts. They are not settings and cannot be changed in the UI.
- **Setting variables** (`INFINIDYSK__<SECTION>__<KEY>`, with two underscores) force one setting. Use them to manage settings from a Compose file instead of the UI.

Add `_FILE` to a name to read the value from a file; see [`_FILE` variables](#_file-variables). For a full example without the UI, see [Unattended deployment](/v2/install/unattended/).

## Startup variables

| Variable | Default | What it does |
|----------|---------|--------------|
| `INFINIDYSK_LISTEN` | `0.0.0.0:3000` | Address for the UI, the SABnzbd API and WebDAV. The health check asks the same address. |
| `INFINIDYSK_CONFIG_DIR` | `/config` | The folder infinidysk keeps its files in: the SQLite database, `database.toml`, metrics, logs, backups, the disk cache, and the 1.x install to import. Must be an absolute path; infinidysk creates it when missing. For installs outside Docker; in the container, leave it unset and bind `/config`. See [Container paths](/v2/reference/paths/#container-paths). |
| `INFINIDYSK_DATABASE_URL` | `sqlite:<config folder>/infinidysk.sqlite` | Database. Use `postgres://…` for PostgreSQL. Query parameters other than `sslmode`, `sslrootcert`, `sslcert`, `sslkey`, `statement-cache-capacity`, `host`, `hostaddr`, `port`, `dbname`, `user`, `password`, `application_name` and `options` stop startup. Also as `INFINIDYSK_DATABASE_URL_FILE`. Wins over `database.toml` in the config folder and turns off the move under Settings > System > Database; see [Move to PostgreSQL](/v2/operate/postgresql/#use-infinidysk_database_url-instead). |
| `INFINIDYSK_ADMIN_USERNAME` / `INFINIDYSK_ADMIN_PASSWORD` | unset | Create the local admin account on start, before the UI opens, when none exists. Set both or neither. The password needs at least 8 characters. An existing account always wins: the variables never change its name or password. Also as `_FILE`. |
| `PUID` / `PGID` | `1000` | Owner shown on files in the mount. |
| `TZ` | UTC | Time zone for the maintenance window and file dates. |
| `RUST_LOG` | `info` | Log filter. See [Logs and traces](/v2/operate/logs-traces/). |
| `INFINIDYSK_LOG_DIR` | `logs` in `INFINIDYSK_CONFIG_DIR` when set, else beside the SQLite database, else `/config/logs` | Where log files are written. |
| `INFINIDYSK_METRICS_PATH` | `metrics.sqlite` in `INFINIDYSK_CONFIG_DIR` when set, else beside the SQLite database, else `/config/metrics.sqlite` | The metrics store. Always its own SQLite file, also with PostgreSQL. |
| `INFINIDYSK_FFPROBE` | `ffprobe` | ffprobe binary for media analysis. The image includes it. Without it, analysis is off. |
| `INFINIDYSK_TRACE_MINUTES` | `0` | Traces every file opened in the first this many minutes after start. For bug reports. |
| `INFINIDYSK_API_DOCS` <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> | `false` | `true` serves the [API browser](/v2/reference/api/#api-browser) at `/api/v1/docs`. Replaces 1.x's `ENABLE_API_DOCS`. |
| `INFINIDYSK_EXPERIMENTS` | empty | Comma list of [experiments](#experiments) to switch on, on top of the `experiments` setting. |
| `SQLITE_TMPDIR` / `TMPDIR` | `/var/tmp` | Where SQLite writes its temporary copy when the database is compacted. Needs free space the size of the database. |
| `DATABASE_PROVIDER` / `DATABASE_CONNECTION_STRING` | unset | Only for the [upgrade from 1.x on PostgreSQL](/v2/upgrade/postgresql/): set them as 1.x had them. The import reads the 1.x database with them; remove them once it is done. Also honors the `PG…` variables 1.x's driver read, such as `PGPASSWORD` and `PGPASSFILE`. |
| `INFINIDYSK_IMPORT_FROM` | unset | Set to `altmount:<folder>` for [altmount](/v2/upgrade/altmount/) or `decypharr:<folder>` for [Decypharr](/v2/upgrade/decypharr/). Mount the source read-only and start with a fresh `/config`. Remove after import. |
| `INFINIDYSK_IMPORT_SEEN_AS` | `/config` | Container path altmount saw for its config folder when migrating with `INFINIDYSK_IMPORT_FROM`. |
| `INFINIDYSK_IMPORT_QUEUE_DIR` | unset | Optional read-only mount of altmount's staged queue folder (normally `/tmp/.altmount-queue`) when migrating pending NZB queue items with `INFINIDYSK_IMPORT_FROM`. |

## Setting variables

### Naming

Take the setting path from the [tables below](#all-settings), then:

1. Replace every `.` with `__` (two underscores).
2. Uppercase it.
3. Put `INFINIDYSK__` in front.

| Setting | Environment variable |
|---------|----------------------|
| `mount.dir` | `INFINIDYSK__MOUNT__DIR` |
| `performance.read_ahead_mb` | `INFINIDYSK__PERFORMANCE__READ_AHEAD_MB` |
| `maintenance.window.start` | `INFINIDYSK__MAINTENANCE__WINDOW__START` |
| `providers` | `INFINIDYSK__PROVIDERS` |

### Values

- **Text settings** take the value as written. A numeric password stays text.
- **Numbers and switches** take a plain value: `60`, `true`, `false`.
- **Lists and objects** take JSON: `'["tv","movies"]'`. Quote the whole value in YAML. A comma list such as `tv,movies` is not a list and stops startup.
- **Lists replace, they do not merge.** `INFINIDYSK__PROVIDERS` is the whole provider list. You cannot set one field of one provider.

### Precedence

```
INFINIDYSK__… environment variables
  > settings saved in the UI (the database)
  > built-in defaults
```

- A forced setting shows in the UI as **Set by environment** and cannot be changed there.
- Forced values are never written to the database. Remove the variable to use the saved value or the default again.
- After you change a variable or secret file, [recreate the container](/v2/install/unattended/#what-needs-a-restart) if you use Docker Compose. If you run the binary directly, restart it with the updated environment.

### `_FILE` variables

Add `_FILE` to any `INFINIDYSK__…` name, to `INFINIDYSK_DATABASE_URL` and to `INFINIDYSK_ADMIN_USERNAME` / `INFINIDYSK_ADMIN_PASSWORD`. The value is an absolute path, and the setting is read from that file. Use it with Docker or Compose secrets.

- One line break at the end of the file is removed.
- Setting both `NAME` and `NAME_FILE` stops startup.
- A missing, unreadable or non-UTF-8 file stops startup. The error never shows the content.
- A secret inside a list, such as a provider password, goes in a file with the whole list: `INFINIDYSK__PROVIDERS_FILE`.

### Validation

A bad variable stops startup with one line that names the variable or setting, never its value:

- a name that is not a setting, or an `INFINIDYSK_ADMIN_…` name other than the two above;
- a value of the wrong type, a list that is not JSON, or a JSON property that does not exist or is miscased;
- a value out of range, a relative path or an unknown choice;
- a parent and a child set together, such as `INFINIDYSK__QUEUE` and `INFINIDYSK__QUEUE__CONCURRENCY`.

Values saved in the database keep loading as before; an out-of-range saved value logs a warning and uses the default. Secrets are never logged.

### Check without starting

```sh
docker compose run --rm --no-deps infinidysk config validate
```

Checks the variables for a new install and exits `0` (`fresh-install configuration valid`), `1` (`invalid: <reason>`) or `2` (wrong arguments). It creates nothing and connects nowhere, and it does not see settings saved in an existing database.

### Secrets

The SABnzbd API key, admin API key, session key, WebDAV password, WebDAV download key and STRM key are generated on first start when empty. Set them with variables only if another tool must know them in advance. A key a variable sets is never generated: an empty value stops startup, and so does an object for its section, such as `INFINIDYSK__AUTH`, that leaves the key out.

:::danger
Resolved secrets are visible to anyone who can run `docker inspect` on the container. Keep them in an uncommitted `.env` file or your orchestrator's secret store. Never paste them into issues or logs.
:::

## All settings

Each table lists the setting path, its default and what it takes.

### SABnzbd API (`sab`)

| Setting | Default | Values |
|---------|---------|--------|
| `sab.api_key` | generated | Text. The key Arrs use as the download client. |
| `sab.categories` | `["audio","software","tv","movies"]` | JSON list of category names. |
| `sab.manual_category` | `uncategorized` | Category for NZBs sent without one, or with `*`. |
| `sab.unread_api_key` | empty | Text, different from `sab.api_key`. A second key for streaming clients. [Remove unread downloads](/v2/operate/maintenance/#category-folders-an-arr-uses) may remove what it adds, even in category folders an Arr uses. Not generated. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |

### Sign-in (`auth`)

| Setting | Default | Values |
|---------|---------|--------|
| `auth.mode` | `required` | `required`, `local` (clients on private addresses skip sign-in) or `disabled`. |
| `auth.api_key` | generated | Text. `X-Api-Key` for scripts calling the admin API. Separate from the SAB key. |
| `auth.session_key` | generated | Text. Signs UI session cookies and the stream links you copy in Explorer. Changing it signs everyone out and ends those links. |
| `auth.local_login` | `true` | `true` or `false`. `false` allows only SSO; it can be turned off in the UI only after an SSO sign-in has worked. Set `true` to get back in when the identity provider is down. |
| `auth.oidc.issuer` | empty | Text. Issuer URL exactly as the provider publishes it. Empty turns SSO off. |
| `auth.oidc.client_id` | empty | Text. |
| `auth.oidc.client_secret` | empty | Text. |
| `auth.oidc.redirect_uri` | empty | Text. Empty means the public URL, else the address the browser used, plus `/auth/oidc/callback`. |
| `auth.oidc.scopes` | `openid profile email` | Space-separated. `openid` is always sent. |
| `auth.oidc.username_claim` | `preferred_username` | ID-token claim shown as the username. |
| `auth.oidc.display_name` | empty | Shown on the sign-in button as **Sign in with &lt;name&gt;**. Empty shows `SSO`. Up to 40 plain-text characters. |

See [Single sign-on](/v2/operate/sso/) for the `auth.oidc` and `auth.local_login` settings.

The admin account is not a setting. Create it in the UI, or with `INFINIDYSK_ADMIN_USERNAME` and `INFINIDYSK_ADMIN_PASSWORD` ([startup variables](#startup-variables)).

### WebDAV (`webdav`)

| Setting | Default | Values |
|---------|---------|--------|
| `webdav.user` | `admin` | Text, not empty. |
| `webdav.password` | generated | Text. |
| `webdav.download_key` | generated | Text. The `downloadKey` that `/view` links must carry. |
| `webdav.client_delete` | `false` | Allow [permanent deletes from file managers](/v2/operate/webdav/#delete-downloads-from-a-file-manager) over WebDAV and the built-in FUSE mount in categories no Arr uses. Read at startup. |

### Remote rclone mount (`rclone_rc`)

infinidysk calls the RC server of an rclone mount of the WebDAV root; rclone never calls infinidysk. All read at startup. See [Tell rclone about changes](/v2/operate/webdav/#tell-rclone-about-changes).

| Setting | Default | Values |
|---------|---------|--------|
| `rclone_rc.enabled` | `false` | `true` asks rclone to forget changed directory listings. |
| `rclone_rc.url` | empty | Base URL of the RC server (the `--rc-addr` of the mount), with any path prefix: `https://`, or `http://` on loopback. No credentials, query or fragment. Required when on. An env URL on another server than the saved one stops startup while a password is saved; set `rclone_rc.password` in env too. |
| `rclone_rc.fs` | empty | The mount's VFS name from `rclone rc vfs/list`, such as `infinidysk:`. Empty when rclone serves one mount. |
| `rclone_rc.user` | empty | The `--rc-user` of the mount. Set with the password, or neither. |
| `rclone_rc.password` | empty | The `--rc-pass` of the mount. Never generated. |

### Mount (`mount`)

| Setting | Default | Values |
|---------|---------|--------|
| `mount.dir` | `/mnt/infinidysk` | Absolute path. Where the library is mounted, as the Arrs see it. Read at startup. |
| `mount.fuse` | `true` | `false` turns off the built-in FUSE mount, for WebDAV-only setups. Read at startup. See [WebDAV](/v2/operate/webdav/#without-fuse). |
| `mount.epoch_times` | `false` | `true` shows 1970 dates on media files, like an rclone mount with `--no-modtime`. Read at startup. See [Move off rclone](/v2/upgrade/rclone/). |

### Performance (`performance`)

`performance.preset` sets every other value in this table. Set one of the others to override only that value.

| Setting | Default | Values |
|---------|---------|--------|
| `performance.preset` | `balanced` | `balanced`, `max_playback` or `low_resources`. |
| `performance.read_ahead_mb` | from preset | 1–1250. MB each open file fetches ahead of the reader. |
| `performance.read_ahead_memory_mb` | from preset | 64–65536. MB all open files together may hold in flight. |
| `performance.memory_cache_enabled` | `true` | `true` or `false`. |
| `performance.memory_cache_mb` | from preset | 16–65536. |
| `performance.disk_cache_enabled` | `false` | `true` or `false`. |
| `performance.disk_cache_dir` | `cache` in the config folder (`/config/cache`) | Absolute path outside the mount. |
| `performance.disk_cache_gb` | `25` | 1–100000. |
| `performance.disk_cache_max_age_hours` | `168` | 1–8760. |
| `performance.fuse_max_readahead_kb` | from preset | 128–65536. |
| `performance.fuse_max_background` | from preset | 1–1024. Given to the kernel when the mount starts, with a congestion threshold of three quarters of it. See [FUSE background limits](/v2/help/troubleshooting/#warning-fuse-background-limits-are-not-the-configured-ones). |

| Preset | Read-ahead MB | Read-ahead memory MB | Memory cache MB | FUSE readahead KB | FUSE background |
|--------|---------------|----------------------|-----------------|-------------------|-----------------|
| `balanced` | 60 | 600 | 600 | 5000 | 256 (64 before 2.4.0) |
| `max_playback` | 150 | 2000 | 1250 | 10000 | 128 |
| `low_resources` | 20 | 100 | 150 | 1250 | 32 |

### Network (`network`)

| Setting | Default | Values |
|---------|---------|--------|
| `network.public_url` | empty | `http://` or `https://` address Arrs and media servers use. Required for STRM. See [Reverse proxy](/v2/operate/reverse-proxy/#public-url). |
| `network.trusted_proxies` | every loopback, private and link-local range | JSON list of addresses or CIDR ranges whose `X-Forwarded-For` header is trusted. |
| `network.download_limit_mb_per_s` | no limit | 1–12500. One cap in MB/s on downloads from all providers together. Serving files is not limited. |
| `network.provider_proxy.enabled` | `false` | `true` or `false`. Sends every Usenet provider connection through a SOCKS5 proxy. Arr and webhook traffic never use it. See [Provider proxy](/v2/install/providers/#provider-proxy). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| `network.provider_proxy.host` | empty | Host name or IP address, without a scheme or port. Required when the proxy is on. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| `network.provider_proxy.port` | `1080` | 1–65535. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| `network.provider_proxy.username` | empty | Text, at most 255 bytes. Set with the password, or leave both empty. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| `network.provider_proxy.password` | empty | Text, at most 255 bytes. Sent only to the host and port it was saved for. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |

### Providers (`providers`)

`INFINIDYSK__PROVIDERS` is a JSON list. Each provider takes these fields:

| Field | Default | Values |
|-------|---------|--------|
| `id` | from the name | A UUID. Without one, the ID comes from `name`, else `profile`, else `hostname`, and stays the same across restarts, reordering and credential changes. Two entries with the same ID stop startup. To rename an entry and keep its quota usage, first set `id` to its current ID from `GET /api/v1/settings`, then change `name`. |
| `name` | profile name or hostname | Text. |
| `profile` | none | Catalog profile id, the file name in [`providers/`](https://github.com/infinidysk/infinidysk/tree/main/providers) without `.toml` (for example `newshosting`). The port and backbone come from the profile. |
| `hostname` | profile's first server | With a profile: one of its servers. Without one: required. |
| `port` | `563` | Ignored with a profile. |
| `tls` | `true` | `true` or `false`. |
| `username` | empty | Text. |
| `password` | empty | Text. |
| `max_connections` | `10` | 1–65535. |
| `pipeline_depth` | `4` | 1–16. Requests in flight per connection. |
| `priority` | `0` | Providers with the same number form one pool. Higher numbers are asked only after lower ones miss. |
| `backbone` | none | Without a profile: a backbone id from [`providers/backbones.toml`](https://github.com/infinidysk/infinidysk/blob/main/providers/backbones.toml). Without one, the provider is its own group. |
| `quota` | none | `{"gb": 500, "period": "monthly", "reset_day": 1}` or `{"gb": 500, "period": "block"}`. Decimal GB. |
| `enabled` | `true` | `true` or `false`. |

### Debrid accounts (`debrid`)

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

`INFINIDYSK__DEBRID__ACCOUNTS` is a JSON list of at most 16 accounts. See [Connect a debrid account](/v2/torrents/debrid-accounts/). Each account takes these fields:

| Field | Default | Values |
|-------|---------|--------|
| `id` | from the name | A UUID. The files of an account belong to its ID. Without one, the ID comes from `name`. To rename an account, first set `id` to its current ID from `GET /api/v1/settings`, then change `name`. When you move accounts from the UI to this variable, set the `id` they have, or their files do not play. |
| `name` | required | Text, at most 100 characters. |
| `service` | required | `torbox` or `real_debrid`. |
| `token` | required | Text. The API token. |
| `enabled` | `true` | `true` or `false`. |

### Torrent logins (`torrents`)

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

`INFINIDYSK__TORRENTS__CLIENTS` is a JSON list of at most 64 logins, one for each Arr. See [Use torrents with Sonarr and Radarr](/v2/torrents/sonarr-radarr/). Each login takes these fields:

| Field | Default | Values |
|-------|---------|--------|
| `id` | from the username | A UUID. |
| `name` | required | Text, at most 100 characters. |
| `username` | required | Text, at most 100 characters. Must be unique; case does not matter. |
| `password` | required | Text, at most 100 characters. infinidysk does not make one for a variable. |
| `account` | none | The `id` of a debrid account. Set an `id` on the account to use it here. Without an account, every torrent is refused. |
| `downloads` | none | `false` takes only what the service has ready. `true` also lets it download. Without a value, every torrent is refused. |

### Arr instances (`arr_instances`, `arr`)

`INFINIDYSK__ARR_INSTANCES` is a JSON list. Each instance takes these fields:

| Field | Default | Values |
|-------|---------|--------|
| `id` | from the name | A UUID. Without one, the ID comes from `name` and stays the same across restarts. To rename an instance and keep its webhook URL, first set `id` to its current ID from `GET /api/v1/settings`, then change `name`. |
| `name` | required | Text, not empty. |
| `profile` | required | `sonarr`, `radarr`, `lidarr`, `chaptarr`, `whisparr`, `sportarr` or `holyarrs`. |
| `url` | required | `http://` or `https://` address. For [HolyArrs](/v2/install/connect-arr/#holyarrs), end the URL with `/radarr` for movies or `/sonarr` for shows. |
| `api_key` | required | Text. |
| `enabled` | `true` | `true` or `false`. |

| Setting | Default | Values |
|---------|---------|--------|
| `arr.queue_management` | `true` | Clears downloads whose import is stuck for a known reason from the Arr queues. |

### Notification destinations

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

`INFINIDYSK__NOTIFICATION_DESTINATIONS` replaces the whole list of [notification destinations](/v2/operate/notifications/). The default is `[]`. For credentials, set `INFINIDYSK__NOTIFICATION_DESTINATIONS_FILE` to the path of a file containing the JSON list. While the override is active, the UI can test the configured destinations but cannot edit them.

This example sends failed imports and file alerts to a webhook. Replace the example URL with your receiver's address.

```json
[
  {
    "name": "Operations",
    "enabled": true,
    "allow_private": false,
    "events": ["queue.import.failed", "health.action_needed"],
    "service": {
      "kind": "webhook",
      "url": "https://example.org/notify"
    }
  }
]
```

Supply all five fields shown for each destination. The optional `id` is a UUID. If you omit it, infinidysk derives it from the name, so use distinct names. You can configure up to 32 destinations.

Set `allow_private` to `true` only for a self-hosted Gotify, ntfy or webhook server that needs [private network access](/v2/operate/notifications/#connection-details). Use HTTPS for Gotify and authenticated ntfy. Plain HTTP exposes the token to anyone on the network path.

:::caution[Rolling back]
Before starting a version without notification support, remove `INFINIDYSK__NOTIFICATION_DESTINATIONS` or `INFINIDYSK__NOTIFICATION_DESTINATIONS_FILE` from the deployment. Older versions reject unknown settings at startup. Restoring a database backup leaves environment variables in place.
:::

Choose each [event](/v2/operate/notifications/#choose-events) at most once. An empty list sends nothing.

| Events | Values |
| --- | --- |
| Imports | `queue.import.failed`, `queue.import.completed` |
| File health | `health.action_needed`, `health.recovered` |
| Providers | `provider.unavailable`, `provider.recovered` |

Set `service.kind` and put the other fields inside `service`. Values are strings except for `topic_id`, which is an integer.

| `kind` | Required fields | Optional fields |
| --- | --- | --- |
| `discord`, `slack` | `url` | — |
| `telegram` | `token`, `chat_id` | `topic_id` |
| `gotify` | `url`, `token` | — |
| `ntfy` | `url`, `topic` | `token` |
| `pushover` | `token`, `user_key` | — |
| `webhook` | `url` | `secret` for [signed requests](/v2/operate/notifications/#verify-the-signature) |

### Imports (`imports`)

| Setting | Default | Values |
|---------|---------|--------|
| `imports.strategy` | `symlinks` | `symlinks` or `strm`. See [Choose an import strategy](/v2/install/import-strategy/). |
| `imports.strm_dir` | `/data/completed-downloads` | Absolute path. Where STRM files are written for the Arrs to import. |
| `imports.strm_key` | generated | Text. Signs STRM playback links. |
| `imports.library_dirs` | `[]` | JSON list of `{"path": "/data/media", "arr_path": "/media"}`. Leave `arr_path` out when the Arrs see the same path. See [Library folders](/v2/operate/library-folders/). |

### Queue (`queue`)

| Setting | Default | Values |
|---------|---------|--------|
| `queue.concurrency` | `2` | 1–10. Imports at once. |
| `queue.extra_blocklist` | `[]` | JSON list of file name globs (`*`, `?`) dropped from imports, on top of the built-in list. |
| `queue.nzb_retention_days` | `30` | 0–3650. Days an unused NZB is kept. `0` deletes it at once. |
| `queue.verify_article_offsets` | `false` | `true` reads whole files during import to find missing parts. Slow, and uses provider quota. See [Verify article offsets](/v2/how-it-works/import-pipeline/#verify-article-offsets). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |

### Health (`health`)

See [Health checks and repair](/v2/how-it-works/health/#settings) for what each does.

| Setting | Default | Values |
|---------|---------|--------|
| `health.enabled` | `true` | `true` or `false`. |
| `health.check_percent` | `5` | 5–100. Share of segments each health check probes. |
| `health.import_check_percent` | `5` | 5–100. Share of segments an import probes. Below 100, the [number of articles is also limited](/v2/how-it-works/import-pipeline/#how-much-an-import-checks). |
| `health.auto_repair` | `true` | `true` or `false`. |
| `health.degraded_tolerance` | `true` | `true` or `false`. |
| `health.unowned_action` | `delete` | `delete` or `action_needed`. |
| `health.media_probe` | `true` | `true` or `false`. |
| `health.par2_repair` | `false` | `true` or `false`. Applies after a restart. See [PAR2 repair](/v2/how-it-works/health/#par2-repair). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |

### Maintenance (`maintenance`)

See [Maintenance](/v2/operate/maintenance/).

| Setting | Default | Values |
|---------|---------|--------|
| `maintenance.window.start` | `03:00` | `HH:MM` in `TZ`. |
| `maintenance.window.end` | `06:00` | `HH:MM` in `TZ`. An end before the start ends the next day. Start and end must differ. |
| `maintenance.scheduled` | `["remove-dead-links"]` | JSON list of `remove-dead-links`, `remove-unlinked`, `backup-database`, `remove-unread-downloads` (<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>) and `fetch-recovery-data` (<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>). Database compaction and [Remove unused torrent files](/v2/operate/maintenance/#remove-unused-torrent-files) always run. |
| `maintenance.backup.dir` | `backups` beside the database (`/config/backups`) | Absolute path outside the mount. It must not be the database's own folder. See [Backups and restore](/v2/operate/backups/). |
| `maintenance.backup.keep` | `3` | 1–100. Scheduled and manual backups kept; pinned, uploaded and added backups do not count. |
| `maintenance.recovery_download_mb` | `0` | `0`, or 36 or more. Usenet budget in MB for one run of [Fetch recovery data](/v2/operate/maintenance/#fetch-recovery-data). `0` turns the job off. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |
| `maintenance.unread_days` | `30` | 7 or more. Days without a play before [Remove unread downloads](/v2/operate/maintenance/#remove-unread-downloads) removes a download. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |
| `maintenance.unread_categories` | `[]` | JSON list of folder names under `/content`; case does not matter. Empty means every folder the job may use. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |

### PAR2 repair bucket (`par2_bucket`)

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

Needs the [experiment](#experiments) `par2-bucket`. See [PAR2 repair bucket](/v2/operate/repair-bucket/) for what each does.

| Setting | Default | Values |
|---------|---------|--------|
| `par2_bucket.enabled` | `false` | `true` stores verified repairs in the bucket. |
| `par2_bucket.save_recovery` | `false` | `true` also keeps PAR2 recovery data that a repair already read. Works only while the bucket is on. |
| `par2_bucket.endpoint` | empty | `https://` address of the service, without the bucket or a path. |
| `par2_bucket.bucket` | empty | Name of an existing private bucket. |
| `par2_bucket.region` | `us-east-1` | The bucket's region. A service without regions accepts `us-east-1` or `auto`. |
| `par2_bucket.prefix` | `infinidysk/` | Folder in the bucket for this installation, ending in `/`. Give each installation its own. |
| `par2_bucket.path_style` | `true` | `true` puts the bucket in the path. `false` puts it in the host name. |
| `par2_bucket.access_key_id` | empty | Text. |
| `par2_bucket.secret_access_key` | empty | Text. |

### Metrics (`metrics`)

| Setting | Default | Values |
|---------|---------|--------|
| `metrics.prometheus` | `false` | `true` serves `/metrics` behind the admin API key. |

### Updates (`update`)

| Setting | Default | Values |
|---------|---------|--------|
| `update.check` | `true` | `true` looks for a new release once an hour. `false` makes no request and offers no update. See [Update infinidysk](/v2/operate/updates/#turn-the-check-off). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a> |

### Experiments

| Setting | Default | Values |
|---------|---------|--------|
| `experiments` | `[]` | JSON list of experiment names. Unknown names are dropped. |

Current experiments, which may be removed or become defaults in any release:

| Name | What it does |
|------|--------------|
| `win-floor` | Files posted in articles of 2.1 MB or more may keep two articles per connection in flight. |
| `weight-large` | Articles of 2.1 MB or more count as a full connection's pipeline. |
| `par2-bucket` | Lets you keep PAR2 repairs in your own S3-compatible storage. See [PAR2 repair bucket](/v2/operate/repair-bucket/). <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a> |

The former `client-delete` experiment is now `webdav.client_delete`. The old name in `INFINIDYSK_EXPERIMENTS` or `INFINIDYSK__EXPERIMENTS` still turns it on and locks the switch. To migrate, remove the name from the list and set `INFINIDYSK__WEBDAV__CLIENT_DELETE=true`. Set it to `false` to deny deletes even if the old name remains. If you set the whole `INFINIDYSK__WEBDAV` object, put `client_delete` in that object instead.

The experiment `idle-memory-trim` is gone. Since 2.2.0, infinidysk always gives unused memory back on Linux.

PAR2 repair was the experiment `par2-repair` and is now the setting `health.par2_repair`. The old name in `INFINIDYSK_EXPERIMENTS` or `INFINIDYSK__EXPERIMENTS` still turns it on and locks the setting. Use `INFINIDYSK__HEALTH__PAR2_REPAIR=true` instead. If you set the whole section with `INFINIDYSK__HEALTH`, add `"par2_repair": true` to it: a saved opt-in does not apply while that variable is set.

## Compose example

Secrets use `${VAR:?message}`, so Compose refuses to start when one is missing. Put the values in an uncommitted `.env` file. For secret files, the admin account and a check before the first start, see [Unattended deployment](/v2/install/unattended/).

```yaml
services:
  infinidysk:
    image: ghcr.io/infinidysk/infinidysk-next:latest
    container_name: infinidysk
    restart: unless-stopped
    environment:
      # Startup variables
      PUID: 1000
      PGID: 1000
      TZ: Etc/UTC

      # Settings
      INFINIDYSK__SAB__API_KEY: ${SAB_API_KEY:?set SAB_API_KEY}
      INFINIDYSK__SAB__CATEGORIES: '["tv","movies"]'
      INFINIDYSK__MOUNT__DIR: /mnt/infinidysk
      INFINIDYSK__NETWORK__PUBLIC_URL: https://infinidysk.example.com
      INFINIDYSK__PERFORMANCE__PRESET: balanced
      INFINIDYSK__IMPORTS__LIBRARY_DIRS: '[{"path":"/data/media"}]'
      INFINIDYSK__PROVIDERS: >-
        [{"id":"0190f6c4-0000-7000-8000-000000000001",
        "profile":"newshosting",
        "username":"${USENET_USER:?set USENET_USER}",
        "password":"${USENET_PASS:?set USENET_PASS}",
        "max_connections":50,"priority":0}]
      INFINIDYSK__ARR_INSTANCES: >-
        [{"id":"0190f6c4-0000-7000-8000-000000000002",
        "name":"Sonarr","profile":"sonarr","url":"http://sonarr:8989",
        "api_key":"${SONARR_API_KEY:?set SONARR_API_KEY}"}]
    ports:
      - "3000:3000"
    volumes:
      - ./config:/config
      - /mnt:/mnt:rshared
      - /data/media:/data/media
      - /sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw
    devices:
      - /dev/fuse:/dev/fuse
    cap_add:
      - SYS_ADMIN
    security_opt:
      - apparmor:unconfined
```

## CLI commands

Run the `infinidysk` binary without arguments to start the server. These subcommands run one-off tasks without starting it:

| Command | What it does |
|---------|--------------|
| `infinidysk config validate` | Checks fresh-install environment variables offline without writing files or connecting anywhere. Exits `0` valid, `1` invalid, `2` bad arguments. |
| `infinidysk healthcheck` | Probes `GET /healthz` on `INFINIDYSK_LISTEN`. Prints the JSON response and exits `0` when healthy, `1` otherwise. |
| `infinidysk import-report [config_dir]` | Runs a read-only dry run against a 1.x SQLite config folder (defaults to `INFINIDYSK_CONFIG_DIR` or `/config`). |
| `infinidysk import-report --from decypharr <dir> [--library-dir <folder>]` | Check a [Decypharr snapshot](/v2/upgrade/decypharr/) offline. Repeat `--library-dir` to check symlinks in more folders. |
| `infinidysk import-report --from altmount <dir> [--seen-as <path>]` | Check an [altmount install](/v2/upgrade/altmount/) offline. `--seen-as` is the config folder as altmount called it, `/config` by default. |
| `infinidysk import-rollback --to altmount --dry-run` | Preview the [rollback to altmount](/v2/upgrade/altmount/#roll-back-to-altmount) while compatibility is active. Omit `--dry-run` to apply. |
| `infinidysk import-rollback --to decypharr --dry-run` | Preview [symlink rollback](/v2/upgrade/decypharr/#roll-back-to-decypharr) while compatibility is active. Omit `--dry-run` to apply. |
| `infinidysk openapi` | Prints the admin API's OpenAPI 3.1 JSON spec to stdout without starting the server. |
| `infinidysk version` | Prints the binary's version, commit, build channel and database schema versions as JSON. |

## Upgrading from 1.x

1.x `NZBDAV_CONFIG__…` variables and its older fallbacks (`WEBDAV_USER`, `MOUNT_DIR`, …) are read once, by the [upgrade](/v2/upgrade/) on the first start. The values they hold are imported into the database like any other 1.x setting. After that, 2.x ignores them. To keep a setting managed by Compose, rename it to its `INFINIDYSK__…` name.
