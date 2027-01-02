---
title: Prometheus metrics
description: Scrape infinidysk 2.x metrics from /metrics with Prometheus, authenticate with the admin API key, and see every exported metric family.
---

infinidysk can expose Prometheus metrics at `GET /metrics` on port 3000. It is off by default.

## Enable and authenticate

1. Turn on **Prometheus metrics** under Settings > System > Access (or set `INFINIDYSK__METRICS__PROMETHEUS=true`).
2. Copy the **Admin API key** from the same page (not the SABnzbd API key).
3. Authenticate scrapes with `Authorization: Bearer <admin API key>` (or `X-Api-Key: <admin API key>`).

`/metrics` has the same [access rules](/v2/reference/api/#sign-in-from-a-script) as the admin API. A request without access gets `401`. A request with access gets `404` while the setting is off.

### Prometheus scrape config

```yaml
scrape_configs:
  - job_name: infinidysk
    scrape_interval: 30s
    metrics_path: /metrics
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/secrets/infinidysk_admin_api_key
    static_configs:
      - targets: ["infinidysk:3000"]
```

On Kubernetes with the Prometheus Operator, the [official Helm chart](/v2/install/kubernetes/#ingress-gateway-api-and-prometheus) creates a `ServiceMonitor` and enables `metrics.prometheus` automatically when `serviceMonitor.enabled: true`.

:::note[Upgrading dashboards from 1.x]
2.x renames all metric prefixes from `nzbdav_*` to `infinidysk_*`, and `/metrics` now has the same access rules as the admin API, so send the admin API key. Update existing Prometheus queries and Grafana dashboards after upgrading.
:::

## Exported metrics

Labels are bounded: paths, release names, filenames, client addresses and article IDs are never exported as labels.

### Delivery and reads

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_served_bytes_total` | counter | `delivery` (`fuse`, `webdav`) | Bytes returned to readers. |
| `infinidysk_open_reads` | gauge | — | Files being read right now. |
| `infinidysk_waiting_reads` | gauge | — | Open reads that wait for bytes at the time of the scrape. Short waits are normal. The value does not show the cause, or that playback is buffering. Waits before the stream read starts are not counted. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.5.0">since 2.5.0</a> |

### Providers and failover

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_provider_bytes_total` | counter | `provider`, `workload` (`stream`, `queue`, `health`) | Decoded bytes received from each provider. |
| `infinidysk_provider_requests_total` | counter | `provider`, `workload`, `outcome` (`retrieved`, `not_found`, `cancelled`, `timeout`, `auth`, `network`, `protocol`, `corrupt`, `other`) | Provider requests by outcome. |
| `infinidysk_provider_failed_requests_total` | counter | `provider`, `workload` | Requests that failed for the caller after every retry and fallback (missing articles excluded). |
| `infinidysk_provider_latency_seconds` | histogram | `provider`, `workload` | Request latency buckets (cancelled requests excluded; exports `_bucket` and `_count`). |
| `infinidysk_provider_connections` | gauge | `provider` | Open connections. |
| `infinidysk_provider_busy` | gauge | `provider` | Requests in flight or queued. |
| `infinidysk_provider_max_connections` | gauge | `provider` | Configured connection limit. |
| `infinidysk_provider_circuit_open` | gauge | `provider` | `1` while the provider's circuit breaker is open, `0` otherwise. |
| `infinidysk_provider_circuit_trips_total` | counter | `provider` | Times the circuit breaker opened. |
| `infinidysk_provider_connect_failures_total` | counter | `provider` | Failed connection attempts. |
| `infinidysk_provider_rescues_total` | counter | `from`, `to`, `reason` | Segments served by a later provider after an earlier one missed or failed. |
| `infinidysk_download_permits_free` | gauge | — | Download permits not in use on the active priority level (exported when a permit limit is active). |

### Debrid accounts and torrents

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

These metrics appear only when a [debrid account](/v2/torrents/debrid-accounts/) is in the settings. `account` is the name of the account in the settings, and `service` is `torbox` or `real_debrid`. Names of torrents and files are never labels.

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_debrid_account_ready` | gauge | `account`, `service` | `1` while the account serves files. A disabled account is `0`. |
| `infinidysk_debrid_received_bytes_total` | counter | `account`, `service`, `workload` (`stream`, `queue`, `health`) | Bytes received from the service, for playback, imports and checks. |
| `infinidysk_debrid_served_bytes_total` | counter | `account`, `service` | Bytes given to players and checks. |
| `infinidysk_debrid_unused_bytes_total` | counter | `account`, `service` | Bytes received and then not needed, for example after a seek. |
| `infinidysk_debrid_requests_total` | counter | `account`, `service`, `kind` (`api`, `file`) | Requests to the API of the service and to its file hosts. |
| `infinidysk_debrid_waits_total` | counter | `account`, `service` | Reads that had to wait for bytes. Short waits are normal. |
| `infinidysk_debrid_wait_seconds_total` | counter | `account`, `service` | Time that reads waited for bytes. |
| `infinidysk_debrid_failed_reads_total` | counter | `account`, `service` | Reads that failed after every retry, for a player, an import or a check. |
| `infinidysk_debrid_open_reads` | gauge | `account`, `service` | Files of the account being read right now. |
| `infinidysk_debrid_files` | gauge | `account`, `service`, `state` (`available`, `unchecked`, `unknown`, `unavailable`, `returned`, `read_failed`, `suspected`, `missing`) | Files of the account by their [state on the Health page](/v2/torrents/health/#what-health-shows). `missing` is **Lost** there. |
| `infinidysk_torrent_jobs` | gauge | `state` (`submitted`, `adding`, `resolving`, `downloading`, `verifying`, `publishing`, `failed`) | Unfinished torrents, and failed ones in the history. Refused torrents are not counted. |

The counters start at zero again when infinidysk restarts or the token changes.

This example alerts when a service lost files, and when an account has not been ready for ten minutes:

```yaml
groups:
  - name: infinidysk-debrid
    rules:
      - alert: DebridFilesLost
        expr: infinidysk_debrid_files{state="missing"} > 0
      - alert: DebridAccountNotReady
        expr: infinidysk_debrid_account_ready == 0
        for: 10m
```

### Cache, imports and health

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_cache_hits_total` | counter | `tier` (`memory`, `disk`, `shared`) | Segments served without a new provider request. |
| `infinidysk_cache_misses_total` | counter | — | Segments fetched from providers. |
| `infinidysk_cache_bytes_served_total` | counter | — | Bytes served from the cache. |
| `infinidysk_cache_protected_bytes` | gauge | — | Disk cache bytes protected by [pins](/v2/operate/performance/#pin-a-file-for-local-playback). Only with the disk cache on. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a> |
| `infinidysk_cache_committed_bytes` | gauge | — | Disk cache bytes protected by pins or reserved for them. Only with the disk cache on. <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.3.0">since 2.3.0</a> |
| `infinidysk_imports_total` | counter | `result` (`completed`, `failed`, `retried`) | Finished import attempts. |
| `infinidysk_health_checks_total` | counter | `result` (`healthy`, `unhealthy`, `inconclusive`) | Health checks by result. |
| `infinidysk_health_repairs_total` | counter | — | Unhealthy files an Arr is replacing. |

### Memory <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.2.0">since 2.2.0</a>

infinidysk leaves out a metric when the system does not report its value. The `cgroup` metrics need Linux with cgroup v2, and `infinidysk_cgroup_memory_limit_bytes` appears only when a limit is set. The `allocator` metrics exist on Linux only.

| Metric | Type | Description |
|--------|------|-------------|
| `infinidysk_memory_article_budget_bytes` | gauge | Read-ahead memory held by open files. |
| `infinidysk_memory_article_budget_capacity_bytes` | gauge | The limit for it, **Read-ahead memory, all files**. |
| `infinidysk_memory_decoding_articles_bytes` | gauge | Memory for articles being decoded. |
| `infinidysk_memory_segment_cache_bytes` | gauge | Bytes in the memory cache. |
| `infinidysk_memory_segment_cache_capacity_bytes` | gauge | Configured size of the memory cache. |
| `infinidysk_memory_vfs_meta_bytes` | gauge | Estimated size of the file metadata cache. |
| `infinidysk_memory_vfs_meta_capacity_bytes` | gauge | Configured size of the file metadata cache. |
| `infinidysk_process_resident_memory_bytes` | gauge | Memory the process has in RAM. |
| `infinidysk_process_anon_memory_bytes` | gauge | The part that is the program's own data. |
| `infinidysk_process_file_memory_bytes` | gauge | The part that is backed by files. |
| `infinidysk_process_anon_huge_pages_bytes` | gauge | The part in transparent huge pages. |
| `infinidysk_process_swap_bytes` | gauge | Memory moved to swap. |
| `infinidysk_process_threads` | gauge | Threads of the process. |
| `infinidysk_cgroup_memory_bytes` | gauge | All memory the container uses, including the kernel's file cache. |
| `infinidysk_cgroup_anon_memory_bytes` | gauge | The part of it that is program data. |
| `infinidysk_cgroup_memory_limit_bytes` | gauge | The container's memory limit. |
| `infinidysk_allocator_in_use_bytes` | gauge | Heap memory in use by the program. |
| `infinidysk_allocator_arena_bytes` | gauge | Heap memory the allocator got from the system for its arenas. |
| `infinidysk_allocator_mmapped_bytes` | gauge | Heap memory in large blocks mapped directly. |
| `infinidysk_allocator_trim_total` | counter | Times infinidysk gave unused memory back while idle. |
| `infinidysk_allocator_trim_released_bytes_total` | counter | Memory given back by these trims. |

### Runtime load <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

These metrics show whether infinidysk can run its own work on time. Use them to tell a provider problem from a server that cannot keep up.

infinidysk runs its async work on one main thread, and these metrics describe that thread. When it stays busy, infinidysk moves provider connections to extra threads. Those threads are not counted here.

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_runtime_workers` | gauge | — | Worker threads of the main async runtime. This is 1. |
| `infinidysk_runtime_alive_tasks` | gauge | — | Async tasks that were started and have not finished. |
| `infinidysk_runtime_global_queue_depth` | gauge | — | Ready tasks that another thread woke or started and that wait for the main thread. |
| `infinidysk_runtime_worker_busy_seconds_total` | counter | `worker` | Wall time the worker thread spent running tasks. |
| `infinidysk_runtime_scheduler_lag_seconds` | histogram | — | How late a task ran that a 250 ms timer woke (exports `_bucket`, `_sum` and `_count`). |

How to read them:

- **Scheduler lag** is high when one task held the main thread for a long time, when many ready tasks ran first, or when the process did not get CPU: host load, a CPU limit that throttles the container, memory pressure or a paused container. A lag of up to about 2 ms is timer granularity.
- **A busy share near 1 with a low lag** means the main thread is full but still runs its work on time. It has no room left.
- **Busy time is wall time, not CPU time.** When a CPU limit throttles the container in the middle of the thread's work, that time counts as busy.
- **Busy time arrives in steps.** The thread reports its busy time when it goes idle, or after 61 rounds of work. So the busy share over a short window can read more than 1. Use a window of 1 minute or more.

```txt
# Share of time the main thread was busy (1 = always busy)
rate(infinidysk_runtime_worker_busy_seconds_total[1m])

# 99th percentile of the scheduler lag
histogram_quantile(0.99, sum by (le) (rate(infinidysk_runtime_scheduler_lag_seconds_bucket[5m])))
```

When the lag reaches 1 second while a file is being read, infinidysk also logs one warning, at most once every 15 minutes. A [support pack](/v2/operate/logs-traces/#support-pack) holds these numbers for the last 10 minutes in `status/runtime.json`.
