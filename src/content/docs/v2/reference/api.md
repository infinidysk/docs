---
title: Admin API
description: Call the infinidysk 2.x admin API from scripts, read its OpenAPI spec, and turn on the API browser.
---

The web UI runs on the admin API under `/api/v1`. Scripts can use it too: check what an NZB holds before it is imported, add and remove NZBs, read the history, remove files and change settings.

The SABnzbd API at `/api` is a different API, for the Arrs. See [Connect Arr instances](/v2/install/connect-arr/).

## The OpenAPI spec

Every install serves an OpenAPI 3.1 spec of its admin API at `/api/v1/openapi.json`. It needs no sign-in and no setting. It describes the version that serves it, so read it from your own install:

```sh
curl -s http://localhost:3000/api/v1/openapi.json -o openapi.json
```

Any OpenAPI tool can read it, such as a client generator or an API browser. To export the spec offline without starting the server, run `infinidysk openapi`.

## Sign in from a script

Send the admin API key in an `X-Api-Key` header or as `Authorization: Bearer <admin API key>`. The key is under Settings > System > Access > Admin API. To set it yourself, use `INFINIDYSK__AUTH__API_KEY`; see [Secrets](/v2/reference/environment/#secrets). The SABnzbd API key does not work here.

A browser that is signed in to the web UI uses its session cookie instead.

A request with neither a valid key nor a browser session gets `401`, unless [Sign-in](/v2/operate/reverse-proxy/#sign-in) lets that client in without a password. Always send the key from a script. Every error is JSON with an `error` text. An error about a setting also has `path`, the setting it is about, such as `mount.dir`.

## Example: add and remove NZBs

These commands use [`jq`](https://jqlang.org/). Set the address and the key first:

```sh
BASE=http://localhost:3000
KEY=<admin API key>
```

**Inspect an NZB before you add it.** infinidysk reads the first articles, the PAR2 index and the archive headers, and reports what an import would publish. It does not check that every article exists. One inspection runs at a time.

```sh
curl -s -H "X-Api-Key: $KEY" -F nzb=@download.nzb "$BASE/api/v1/nzb/inspect" \
  | jq '{manifest_complete, files: [.files[] | {planned_name, size_bytes}]}'
```

**Add it to the queue.** The answer holds the job id. Add `-F category=<category>` to pick a category; without it, the job gets the manual category. The NZB may be plain, gzip or bzip2. The file name names the job, and `name{{password}}.nzb` also gives the archive password. Adding an NZB that is already queued returns that job.

```sh
JOB=$(curl -s -H "X-Api-Key: $KEY" -F nzb=@download.nzb "$BASE/api/v1/queue" | jq -r .id)
```

**List the queue**, and **remove a job** that has not finished. A job that is importing stops at once. A job that has finished is in the history, so removing it from the queue answers `404`.

```sh
curl -s -H "X-Api-Key: $KEY" "$BASE/api/v1/queue" | jq '.[] | {id, name, status}'
curl -s -X DELETE -H "X-Api-Key: $KEY" "$BASE/api/v1/queue/$JOB"
```

**Read the history.** `path` is the folder the job published under `/content`, while it exists.

```sh
curl -s -H "X-Api-Key: $KEY" "$BASE/api/v1/history?limit=20" \
  | jq '.[] | {id, name, status, path}'
```

**Remove what a job published.** Find the folder's item id in its parent folder, then delete the item. `forget_history=true` also removes the job from the history.

```sh
JOB_PATH=$(curl -s -H "X-Api-Key: $KEY" "$BASE/api/v1/history?limit=20" \
  | jq -r --arg id "$JOB" '.[] | select(.id == $id) | .path')
ITEM=$(curl -s -G -H "X-Api-Key: $KEY" "$BASE/api/v1/files" \
  --data-urlencode "path=$(dirname "$JOB_PATH")" \
  --data-urlencode "search=$(basename "$JOB_PATH")" \
  | jq -r --arg p "$JOB_PATH" '.entries[] | select(.path == $p) | .item_id')
curl -s -X DELETE -H "X-Api-Key: $KEY" "$BASE/api/v1/files/$ITEM?forget_history=true"
```

Removing files does not tell an Arr. If an Arr imported them, remove them in the Arr instead.

## Pin a file

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a>

[Enable the disk cache](/v2/operate/performance/#pin-a-file-for-local-playback) first. An app can pin upcoming files for seven days, then release each one after playback. The app chooses which files to pin.

Use the `item_id` from `GET /api/v1/files` or resolve an exact file path. The resolver accepts a virtual path under `/content`, `/.ids` or `/completed-symlinks`, optionally prefixed with the configured mount directory. If the media server uses a different mount prefix, map it first. For a library symlink, use its target.

The examples use `BASE` and `KEY` from above. Set `FILE` to the virtual file path and choose a stable source name unique to your app.

```sh
ID=$(curl -fsS -G -H "X-Api-Key: $KEY" --data-urlencode "path=$FILE" \
  "$BASE/api/v1/files/resolve" | jq -er .item_id)
PIN="$BASE/api/v1/files/$ID/pin"
SOURCE=next-up

curl -fsS -X PUT -H "X-Api-Key: $KEY" -H "Content-Type: application/json" \
  -d '{"ttl_seconds":604800}' "$PIN?source=$SOURCE"
```

PUT and DELETE require `source`. Use 1–64 lowercase ASCII letters, digits, dots, underscores or hyphens. A file can have up to 64 sources. The explorer uses `manual`. All sources use the same admin permissions. They identify separate requests, so apps should only modify their own source.

Send `{}` for an indefinite pin. A positive `ttl_seconds` starts at acceptance. Another PUT with the same source renews from now and reuses existing progress. A failed pin can be retried with PUT.

**Check readiness.** A response of `202` means the server accepted the work. A response of `200` to PUT means the file is already ready. Poll GET until `state` is `pinned` before relying on local playback.

```sh
curl -fsS -H "X-Api-Key: $KEY" "$PIN" \
  | jq '{state, segments_ready, segments_total, expires_at, sources, reason}'
curl -fsS -H "X-Api-Key: $KEY" "$BASE/api/v1/pins?source=$SOURCE&limit=50&offset=0"
```

The states are `unpinned`, `queued`, `pinning`, `pinned` and `failed`. The list shows only files with a pin, so none of them is `unpinned`. It accepts optional `state` and `source` filters. Each entry shows all sources. The file's `expires_at` is the latest deadline in Unix milliseconds, or `null` when a source has no deadline. Check `reason` on failure.

**Release this app's pin.** DELETE returns `204` even if this source has already expired.

```sh
curl -fsS -X DELETE -H "X-Api-Key: $KEY" "$PIN?source=$SOURCE"
```

For a `409` response, inspect `code`. The values `cache_limit` and `disk_space` distinguish the configured limit from low volume space. Both include `required_bytes` and `available_bytes`. Other reasons include `disabled`, `needs_repair` and `placement`. For `503`, wait for the number of seconds in `Retry-After` before retrying.

## Notifications

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

Use `GET /api/v1/settings` to read `settings.notification_destinations` and the top-level `revision`. Saved credentials and addresses are masked. See [Notifications](/v2/operate/notifications/) for setup and [Notification destinations](/v2/reference/environment/#notification-destinations) for the fields.

- `GET /api/v1/notifications` returns `revision`, the total `dropped` count and delivery results for active destinations. Match results by `id` only when the revisions agree. If the revisions differ, refresh settings first. An edit can reuse an ID for a different receiver.
- `POST /api/v1/notifications/test` takes `revision` and one `destination` object, including its UUID `id`. It sends a real test without saving the destination. Check `ok` and `error` in the response. A `409` means settings changed. Read them again before testing.

## What you can rely on

- The admin API under `/api/v1` is supported for scripts.
- A release may add calls and fields. Ignore fields you do not know.
- A release that changes or removes a call in a way that breaks scripts says so in its release notes.
- The spec your install serves is the reference for that version.

## API browser

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

infinidysk can serve an API browser at `/api/v1/docs`. It shows the admin API and the SABnzbd API, and you can send requests from it. It is off by default. To turn it on, start infinidysk with:

```yaml
environment:
  INFINIDYSK_API_DOCS: "true"
```

Then open it from the System page, or from Settings > System > Access > Admin API. It needs the same sign-in as the web UI. While it is off, `/api/v1/docs` answers `404`.

:::caution
**Send** runs real calls with your admin session, including ones that delete files, restore backups or restart the server.
:::

The browser is [Scalar](https://github.com/scalar/scalar), built into infinidysk. It makes no requests to other hosts. Its features that use Scalar's online services are off.

For the SABnzbd API, open **SABnzbd API** at the top of the sidebar and paste the SABnzbd API key under **Authentication**.

## Live events (SSE)

`GET /api/v1/events` streams Server-Sent Events (`text/event-stream`, with `X-Accel-Buffering: no`) using admin authentication. It emits `queue`, `history`, `health` and `resync` invalidation events plus a `live` snapshot every 2 seconds with active reads, throughput and connection counts.

## SABnzbd API

The SABnzbd-compatible API at `/api`, and at `/sabnzbd/api` (<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>), is for Sonarr, Radarr and other SAB clients. For custom scripts, the admin API under `/api/v1` is easier to use.

- **Version reported:** `4.5.1`.
- **Auth:** `apikey` parameter (query or form) or `X-Api-Key` header, using the **API key** under Settings > Automation > Download client. `mode=version` needs no key.
- **Supported modes:** `version`, `get_config`, `get_cats`, `status`, `fullstatus`, `addfile`, `addurl`, `queue` (`name=delete|pause|resume`), `history` (`name=delete`), `retry`, `pause`, `resume`, `server_stats` and `warnings` (both <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a>; `warnings` is always an empty list), and `config` (`name=speedlimit`, accepted as a no-op). Any other mode answers `400`.
- **Job IDs and pause/resume:** `mode=pause` and `mode=resume` pause or resume the whole queue. Per-job `mode=queue&name=pause` and `mode=queue&name=resume` take comma-separated IDs in the `value` parameter (they do not read JSON `nzo_ids`). A JSON body with `{"nzo_ids": [...]}` is accepted alongside `value` for `mode=queue&name=delete`, `mode=history&name=delete` and `mode=retry`.
- **Unread cleanup key:** `sab.unread_api_key` works only for `addurl` and for `queue` / `history` listings, and opts added downloads into [Remove unread downloads](/v2/operate/maintenance/#remove-unread-downloads).
- **Format and units:** accepts `GET` and `POST` (query, form, multipart up to 256 MB, or JSON `nzo_ids` on the actions above), always responds in JSON regardless of `output`, and keeps SABnzbd's field units (`mb` is MiB).

To queue or remove NZBs over WebDAV instead of HTTP API calls, upload to or delete from `/nzbs/<category>/`; see [WebDAV](/v2/operate/webdav/).
