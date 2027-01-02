---
title: Logs and traces
description: Where infinidysk 2.x writes its logs, how to trace a read, what a support pack holds, and how to see who reads the mount.
---

## Logs

Log events are written to `/config/logs/infinidysk.log`, so after a crash the log usually shows what happened before it. The last lines can be missing after a crash or a very large burst of events. The file rotates at 10 MB and three old files are kept. Set `INFINIDYSK_LOG_DIR` to write them elsewhere.

The System page shows the newest 2,000 events, including the previous run after a restart. Filter the list by maintenance task, search text or log level (Errors, Warnings, Info, Debug).

`RUST_LOG` sets the log filter, `info` by default. `RUST_LOG=info,infinidysk_mount::ops=debug` logs every mount request with the operation, path, calling process, error and duration.

## Read traces

A read trace records every read of a file, for playback problems. On the System page, start a trace for 15, 30 or 60 minutes then play the file through the mount or WebDAV. A trace covers every file opened after you start it. A file that is already open is not traced, so open it again.

**Trace this playback** in the [playback tester](/v2/operate/ui/#playback-tester) also turns tracing on for every new read, for 15 minutes. It then plays the file again and shows its trace.

Select a trace in the table to open its detail page (`/system/traces/<id>`). It shows:

- **Summary metrics:** client, bytes read, stream first byte, stalls, longest stall, cache hits, attempts, hedges and seeks. Mount traces also show FUSE kernel timings (open reply, ordering wait, handle lock wait and time outside infinidysk).
- **What the reader waited on:** stall time broken down across 10 causes (budget, permit, connection, pipeline, latency, transfer, decode, disk, shared fetch and other).
- **Read-ahead:** a 1-second timeline of ready and in-flight segments against your window and connection limits.
- **Segments waterfall:** per-segment provider attempts, waits, stalls and serve times.

For a [torrent file](/v2/torrents/debrid-accounts/), the page lists the requests to the debrid service under **Requests for the file**. One line says how the waiting time splits into the link, the first byte, the transfer and the rest. A long time for the link points to the API of the service. A long time for the first byte points to its file host.

Download the raw trace as **JSON lines** (`.jsonl`) for your own inspection, or use **Export for a bug report** (`.ndjson`). The bug-report export keeps only the extension of each path, blanks item ids and replaces provider names. It keeps who read the file (the process or the WebDAV client).

## Support pack

**Download support pack** on the System page builds a ZIP file for a bug report. You can add a short note (saved as `NOTE.txt`, up to 10,000 characters) and choose whether to include read traces. The pack holds recent log events, warnings and errors from the log files, your settings with secrets masked, system status, and optionally read traces.

With a debrid account, it also holds the state of each account, the latest torrents with the reason of a failure, and up to 50 torrent files in trouble. It never holds a token, a link or a login of a debrid service.

Passwords, API keys, debrid sign-ins and tokens, the usernames of providers and torrent logins, credentials in URLs and public IP addresses are removed. Paths, hostnames, release names and private addresses stay, so check it before you post it publicly.

## Who is reading

The Overview page and read traces show who opened each read.

- **WebDAV** shows the user agent and address. Behind a reverse proxy, add the proxy to [trusted proxies](/v2/operate/reverse-proxy/#trusted-proxies) so the real client is shown.
- **The mount** shows the process name, pid, user and group. The kernel reports readers as seen from the infinidysk container, so a reader on the host or in another container (Plex, for example) shows as `pid unavailable` with only its user. Sharing the mount with `:rshared` does not change this.

To see those process names, add `pid: host` to the service:

```yaml
services:
  infinidysk:
    pid: host
```

:::caution
`pid: host` lets the container see every process on the host. Only add it if you accept that.
:::

On the host, `sudo lsof +f -- <mount dir>` or `sudo fuser -vm <mount dir>` lists the processes that hold files open right now.
