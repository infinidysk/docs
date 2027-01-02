---
title: Performance and caching
description: Choose a performance preset, size read-ahead, memory cache and disk cache, limit download speed, and tune infinidysk 2.x for low-memory hosts.
---

Performance settings live under Settings > Delivery > Performance. The top of the page shows your **Since start** cache hit rate and how many bytes were served from memory, disk, shared fetches and known-missing skips without hitting Usenet.

## Presets

Pick a preset first, then override individual controls only if you need to. Every override can be reset back to the preset with **Reset to &lt;Preset&gt;**.

| Preset | Best for | Read-ahead per file | Read-ahead memory (all files) | Memory cache | FUSE readahead | FUSE background |
|--------|----------|---------------------|-------------------------------|--------------|----------------|-----------------|
| **Balanced** (default) | Most Docker and Linux hosts with 2 GB+ free RAM. | 60 MB | 600 MB | 600 MB | 5,000 KB | 256 (64 before 2.4.0) |
| **Max playback** | High-bitrate 4K libraries, multiple simultaneous streams, plenty of RAM. | 150 MB | 2,000 MB | 1,250 MB | 10,000 KB | 128 |
| **Low resources** | Memory-constrained containers, small VPSes or single-stream setups. | 20 MB | 100 MB | 150 MB | 1,250 KB | 32 |

The preset also decides how far infinidysk reads ahead in [torrent files](/v2/torrents/debrid-accounts/). They have their own memory limit and do not use the memory cache or the disk cache.

Changes to **Read-ahead memory, all files**, **Mount read-ahead** and **Mount background requests** apply after a restart. Everything else applies immediately.

## Read-ahead and memory cache

- **Read-ahead per file (`performance.read_ahead_mb`, 1–1,250 MB):** how far ahead of the player each open file fetches. The slider shows the equivalent seconds of high-bitrate video.
- **Read-ahead memory, all files (`performance.read_ahead_memory_mb`, 64–65,536 MB):** total decoded bytes all active streams may hold in flight at once. On the Overview page, **Article memory** warns when usage reaches 90% of this cap.
- **Memory cache (`performance.memory_cache_enabled`, `performance.memory_cache_mb`, 16–65,536 MB):** RAM cache shared across FUSE, WebDAV and STRM. Helps seeks, media-server probes and overlapping streams without extra provider requests.

## Disk cache

Off by default. Turn on **Disk cache** (`performance.disk_cache_enabled`) if you want decoded segments to survive restarts or reduce repeat provider traffic across a larger window than fits in RAM.

| Setting | Default | Notes |
|---------|---------|-------|
| **Directory** (`performance.disk_cache_dir`) | `/config/cache` | Must be an absolute path outside the mount. Put it on a fast local SSD, not on slow network storage. |
| **Size limit** (`performance.disk_cache_gb`) | 25 GB | 1–100,000 GB. infinidysk evicts unpinned segments to keep 1 GB free on the volume. |
| **Keep for** (`performance.disk_cache_max_age_hours`) | 168 hours (7 days) | 1–8,760 hours. Applies to unpinned segments. |

The System page shows live disk cache usage, segment count, volume free space, hits and evictions.

## Pin a file for local playback

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a>

A pin keeps all the segments a file needs in the shared disk cache. Playback through the mount, WebDAV and STRM can use the same local data. You can keep a file indefinitely or pin it for a few days before you expect to play it.

1. Enable **Disk cache** under Settings > Delivery > Performance.
2. Open the file in **Explorer** and find **Disk cache** in its details.
3. Choose **Until unpinned**, a preset or a custom number of days. Select **Pin to disk cache**.
4. Wait for **Pinned**. While the file is **Queued** or **Pinning**, playing it may still need a provider. You can keep watching while it fills.

On **System**, select **Manage pins** to find a file again. If an app has pinned it temporarily, select **Keep pinned** in its details to add your own pin. An app that removes its pin leaves yours in place. Apps can [manage pins through the admin API](/v2/reference/api/#pin-a-file).

### Space and expiration

Pins share the disk cache size limit. The System page shows how much space is pinned, reserved for missing segments and available for more pins. Two files that share a segment use that space once. Ordinary cached segments can be evicted to make room. If pins use the entire allowance, other files can still stream but have no space for new disk cache entries.

A timed pin starts when the server accepts it. Restarting or playing the file does not reset the timer. **Unpin** releases one source. When the last pin ends, the segments return to normal cache management with their existing read times. Old segments may leave at the next cleanup. Library deletion and cleanup still apply to pinned files.

### If a pin cannot finish

- **Cache limit reached.** Release another pin or raise the size limit. Release pins before moving or disabling the cache or lowering the limit below the space already committed.
- **Insufficient disk space.** Free space on the cache volume. New pins must leave at least 1 GB free. If another app consumes that space, existing pins stay protected.
- **Provider or disk temporarily unavailable.** The background worker retries. Check the reason in file details.
- **Missing or damaged articles.** Check availability and repair the file, then select **Retry**. Files with known gaps or omitted articles cannot be pinned. If a provider reports missing data during a fill, the pin retains the parts already cached and releases space reserved for the missing parts.

After a restart, infinidysk checks the local copies again and fetches missing data. A database backup preserves the requests. It does not include the cache contents.

## Download speed limit

Turn on **Limit download speed** (`network.download_limit_mb_per_s`) under Settings > Delivery > Performance to cap the combined download rate from all Usenet providers (in decimal MB/s, where 125 MB/s is 1 Gbit/s).

- The UI slider offers common stops (`31`, `63`, `94`, `125`, `250` MB/s); the API and environment variable accept any value from `1` to `12,500` MB/s.
- Serving already-cached bytes to players is not throttled.
- Traffic from [debrid accounts](/v2/torrents/debrid-accounts/) is not limited.

## Memory-constrained hosts

If infinidysk runs in a container with a tight memory limit:

1. Switch the preset to **Low resources**.
2. Keep **Disk cache** off unless you need it (or place it on local disk instead of a tmpfs).
3. Check the log for memory warnings <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>:
   - `configured memory settings may cause out-of-memory kills`: the settings can use more than 85% of the container limit or of the host's memory. The warning names a preset that fits, when there is one. It appears at startup and when you save performance settings.
   - `container memory pressure is high`: the memory of the programs in the container is above 85% of the limit now. File cache does not count, so Docker can show a higher number without this warning. Lower the read-ahead memory or the memory cache, or raise the limit.

On Linux, infinidysk gives unused memory back to the system by itself after 2 minutes without playback or other work. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a> It keeps the segment cache. Before 2.2.0 this was the experiment `idle-memory-trim`; you can remove that name from your settings.

## Kernel FUSE tuning

Under **Advanced settings** (restart required):

- **Mount read-ahead (`performance.fuse_max_readahead_kb`, 128–65,536 KB):** raises the kernel's `read_ahead_kb` for the FUSE mount so sequential reads arrive in larger chunks. In rootful Docker, this requires `/sys/devices/virtual/bdi:/sys/devices/virtual/bdi:rw`; see [Readahead volume](/v2/install/docker/#readahead-volume).
- **Mount background requests (`performance.fuse_max_background`, 1–1,024):** sets the maximum concurrent asynchronous FUSE requests in flight (with a congestion threshold of three-quarters of that value). See [FUSE background limits](/v2/help/troubleshooting/#warning-fuse-background-limits-are-not-the-configured-ones).
