---
title: Web UI, Explorer and playback tester
description: Use the infinidysk 2.x web UI to inspect files in Explorer, test playback with live diagnostics, manage the queue, read Stats, and change theme or language.
---

The web UI runs on port 3000 by default (change it with [`INFINIDYSK_LISTEN`](/v2/reference/environment/#startup-variables)) and updates live over Server-Sent Events. Every page works on desktop and mobile screens.

## Overview

The Overview page gives a live operational summary:

- **Needs attention** appears at the top only when something needs action (broken files, stuck Arr downloads, truncated Arr queues, circuit-broken or paused providers, paused queue, unmounted FUSE, or overdue backups).
- **Right now** shows active reads, live throughput, requests per second, article memory usage and fetch errors, with a per-file table showing delivery (`FUSE` or `WebDAV`), client, provider split, read progress, first-byte time and stalls. With a [debrid account](/v2/torrents/debrid-accounts/) it also shows how fast data comes from there.
- **History** lets you inspect `1 h`, `24 h`, `7 d`, `30 d` or `All` activity across Playback, Imports, Health checks and Errors, plus sparkline tiles and expandable **Recent reads**. Usenet and debrid accounts share the chart: solid bars came from Usenet, lined ones from debrid. Click **Usenet** or **Debrid** in the legend to hide one of them.

## Queue

The Queue page combines active jobs at the top with finished history below (50 rows per page).

- **Add NZBs:** upload one or more `.nzb`, `.gz` or `.bz2` files directly and pick a category.
- **Pause / Resume queue:** pause imports globally or per queued job without affecting playback.
- **Failed filter:** by default, the unfiltered view hides failed imports older than 24 hours; switch the status filter to **Failed** to view and retry older failures.
- **Mark all as seen** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>: hides finished imports from the default view in this browser, including failed ones. Search or filter by status to find them again. It deletes nothing.
- **History** goes back 30 days. infinidysk then forgets the entry and keeps the files; see [what infinidysk deletes](/v2/operate/maintenance/#what-infinidysk-deletes-and-when).
- **Usenet and Torrents tabs** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>: with a [debrid account](/v2/torrents/debrid-accounts/), torrents have a tab of their own. It shows running, finished and refused torrents with the reason. See [Add torrents by hand](/v2/torrents/add-by-hand/).
- **Arr queue alerts:** surfaces finished downloads and failed torrents that need manual intervention in an Arr, plus warnings when an Arr queue exceeds 10,000 entries.

## Explorer

Explorer lets you browse, filter, inspect and manage every virtual file in your library.

- **Tree and List views:** defaults to a tree under `/content`. Turn on **System folders** to inspect `/nzbs`, `/.ids`, `/completed-symlinks` and `README`. Searching or applying any filter switches to a flat sortable list.
- **Filters:** filter by filename, health state, item kind (plain file, archive/multipart, folder), repair state, encryption, category, minimum size (GB) and age (`24 h`, `7 d`, `30 d`).
- **File details drawer:** click any file to view its segments, encryption status, `ffprobe` media codecs (video, audio, subtitles, HDR), 90-day read history, mount paths and health history. From here you can **Play**, **Download**, **Copy stream link** (a signed 6-hour `/view` URL), **Export NZB**, **Re-check**, **Repair via Arr**, **Analyze**, or run [PAR2 availability and repair](/v2/how-it-works/health/#par2-repair).
- **Remove files or folders** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>: remove a single file or a whole release folder straight from the row menu or details drawer, with a live preview of affected items and an option to remove the matching history entry too. Deleting in Explorer does not notify an Arr; if an Arr imported the file, remove it in the Arr instead.
- **Torrent files** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>: the details show the debrid account and offer [**Check access**](/v2/torrents/health/#check-access). To list them, set the **Kind** filter to **Torrent file**.

## Playback tester

Click **Play** on any audio or video file in Explorer to open the built-in browser player. It streams over a signed `/view` URL so you can test playback independently of Plex, Jellyfin or FUSE.

- Warns when the browser cannot decode the file's default audio or video codec (for example AC-3, E-AC-3, DTS or TrueHD).
- Automatically attempts up to 3 recoveries if playback stalls for 20 seconds or errors.
- Open **Diagnostics** in the player toolbar to see live browser telemetry (startup time, buffer ahead, seeks, stalls, dropped frames) alongside live server read telemetry (session ID, offset, throughput, first byte, stalls).
- Press **Trace this playback** to start a 15-minute [read trace](/v2/operate/logs-traces/#read-traces) and reload the stream, then inspect the embedded waterfall or press **Export bundle** to download a redacted JSON bundle for a bug report.

## Stats

The Stats page breaks down historical performance across `1 h`, `24 h`, `7 d`, `30 d` and `All` windows:

- **Usenet providers:** live status, fallback level, outages, request/byte share, peak and busy average rates, error and missing rates, and `p50`/`p95`/`p99` latency.
- **By workload:** traffic, errors, misses and latency split across Playback, Imports and Health checks.
- **Fallback rescues:** how many segments fallback providers saved, which provider needed rescuing most, and why primary requests missed.
- **Most read files & By app:** top files and top clients across FUSE and WebDAV in the chosen window. `All` covers the last 90 days.
- **Debrid accounts** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>: **Received** from each service, **Used** by players and checks, **Unused**, requests and waits in the chosen window. **Open now** is the current value.
- **Library & All time:** total playable catalog size and lifetime read totals.

## Settings

Settings are grouped into categories. **Search settings** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.5.0">since 2.5.0</a> finds any setting and takes you to it; see [Find a setting](/v2/reference/settings/#find-a-setting).

## What's new

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>

After an update that brings new features or breaking changes, a notice shows the new version. Choose **See what's new** to read its new features, or **Dismiss** to hide it. The System page opens the same list at any time.

## Theme and language

Open the **Account** menu at the bottom of the sidebar to change per-browser display settings:

- **Theme:** `System`, `Light` or `Dark`.
- **Language** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>: follows your browser language by default, or lets you pick **English**, **Deutsch** (German), or the opt-in **English (Straya)** joke locale. Numbers and dates format according to the chosen language; logs and server messages stay in English.
