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

A request without a valid key gets `401`. Every error is JSON with an `error` text. An error about a setting also has `path`, the setting it is about, such as `mount.dir`.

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

The SABnzbd-compatible API at `/api` is for Sonarr, Radarr and other SAB clients. For custom scripts, the admin API under `/api/v1` is easier to use.

- **Version reported:** `4.5.1`.
- **Auth:** `apikey` parameter (query or form) or `X-Api-Key` header, using the key under Settings > Automation > Download client > Connection. `mode=version` needs no key.
- **Supported modes:** `version`, `get_config`, `get_cats`, `status`, `fullstatus`, `addfile`, `addurl`, `queue` (`name=delete|pause|resume`), `history` (`name=delete`), `retry`, `pause`, `resume`, and `config` (`name=speedlimit`, accepted as a no-op). Any other mode answers `400`.
- **Job IDs and pause/resume:** `mode=pause` and `mode=resume` pause or resume the whole queue. Per-job `mode=queue&name=pause` and `mode=queue&name=resume` take comma-separated IDs in the `value` parameter (they do not read JSON `nzo_ids`). A JSON body with `{"nzo_ids": [...]}` is accepted alongside `value` for `mode=queue&name=delete`, `mode=history&name=delete` and `mode=retry`.
- **Unread cleanup key:** `sab.unread_api_key` works only for `addurl` and for `queue` / `history` listings, and opts added downloads into [Remove unread downloads](/v2/operate/maintenance/#remove-unread-downloads).
- **Format and units:** accepts `GET` and `POST` (query, form, multipart up to 256 MB, or JSON `nzo_ids` on the actions above), always responds in JSON regardless of `output`, and keeps SABnzbd's field units (`mb` is MiB).

To queue or remove NZBs over WebDAV instead of HTTP API calls, upload to or delete from `/nzbs/<category>/`; see [WebDAV](/v2/operate/webdav/).
