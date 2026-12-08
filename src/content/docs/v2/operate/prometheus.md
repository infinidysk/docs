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
