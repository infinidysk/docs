---
title: Prometheus metrics
description: Scrape infinidysk 2.x metrics from /metrics with Prometheus, authenticate with the admin API key, and see every exported metric family.
---

infinidysk can expose Prometheus metrics at `GET /metrics` on port 3000. It is off by default.

## Enable and authenticate

1. Turn on **Prometheus metrics** under Settings > System > Access (or set `INFINIDYSK__METRICS__PROMETHEUS=true`).
2. Copy the **Admin API key** from the same page (not the SABnzbd API key).
3. Authenticate scrapes with `Authorization: Bearer <admin API key>` (or `X-Api-Key: <admin API key>`).

While the setting is off, `/metrics` answers `404`. Requests without a valid admin API key answer `401`.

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
2.x renames all metric prefixes from `nzbdav_*` to `infinidysk_*`, and `/metrics` always requires the admin API key (anonymous scrapes are removed). Update existing Prometheus queries and Grafana dashboards after upgrading.
:::

## Exported metrics

Labels are bounded: paths, release names, filenames, client addresses and article IDs are never exported as labels.

### Delivery and reads

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_served_bytes_total` | counter | `delivery` (`fuse`, `webdav`) | Bytes returned to readers. |
| `infinidysk_open_reads` | gauge | — | Files being read right now. |
| `infinidysk_waiting_reads` | gauge | — | Open reads that wait for bytes at the time of the scrape. Short waits are normal. The value does not show the cause, or that playback is buffering. Waits before the stream read starts are not counted. |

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
| `infinidysk_download_permits_free` | gauge | — | Global download permits not in use (emitted when a global permit cap is active). |

### Cache, imports and health

| Metric | Type | Labels | Description |
|--------|------|--------|-------------|
| `infinidysk_cache_hits_total` | counter | `tier` (`memory`, `disk`, `shared`) | Segments served without a new provider request. |
| `infinidysk_cache_misses_total` | counter | — | Segments fetched from providers. |
| `infinidysk_cache_bytes_served_total` | counter | — | Bytes served from the cache. |
| `infinidysk_imports_total` | counter | `result` (`completed`, `failed`, `retried`) | Finished import attempts. |
| `infinidysk_health_checks_total` | counter | `result` (`healthy`, `unhealthy`, `inconclusive`) | Health checks by result. |
| `infinidysk_health_repairs_total` | counter | — | Unhealthy files an Arr is replacing. |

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
