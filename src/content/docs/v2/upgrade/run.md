---
title: Run the upgrade
description: Start infinidysk 2.x on a copy of your 1.x config, point your Arrs at it, and roll back if needed.
---

Do the steps in [Before you upgrade](/v2/upgrade/) first, and [Move off rclone](/v2/upgrade/rclone/) if 1.x used an rclone sidecar. If 1.x kept its data in PostgreSQL, read [Upgrade from 1.x on PostgreSQL](/v2/upgrade/postgresql/) too.

## Steps

1. Start 2.x with `./config-2.0:/config` and `TZ` set to the zone 1.x ran in (see the [compose file](/v2/install/docker/#compose-file)). The import runs on first start; the UI shows progress and the full report. Until it is done the container shows `starting`; see [Health check](/v2/install/docker/#health-check).
2. Sign in with your 1.x admin login.
3. Check the SABnzbd download client in each Arr. Inside the container, 2.x serves everything on port `3000`.
   - **Arrs on the same Docker network:** update the host if the container name changed, and always use container port `3000` (including Arrs that talked directly to 1.x's internal backend port `8080`). Do not use a custom host port here.
   - **Arrs connecting through the Docker host address:** compare the Arr's port with the host port published by your 2.x Compose file. If 1.x published a custom host port (for example `3001:3000`), either keep that mapping in 2.x or update the Arr to the new host port.
   The API key stays the same.
4. If 1.x used rclone, run the [checks after the first start](/v2/upgrade/rclone/#check-after-the-first-start).

## Do not run both

Do not run 1.x and 2.x at the same time. Both would use your provider connections.

## Roll back

Stop 2.x and start 1.x on the original `./config`. Anything imported or added while on 2.x is not carried back. A 1.x PostgreSQL database is never changed by the upgrade, so 1.x picks up where it stopped.

## What does not carry over

The import report lists settings for [features only in 1.x](/v2/whats-new/#feature-comparison).

The upgrade skips rclone RC settings and cache flags. The built-in FUSE mount needs neither. If you keep an external rclone mount, you can [configure RC notifications in 2.x](/v2/operate/webdav/#tell-rclone-about-changes).

Environment variables do not carry over. `ENABLE_API_DOCS=true` becomes `INFINIDYSK_API_DOCS=true`, and the API browser moves from `/scalar/` to `/api/v1/docs`; see [Admin API](/v2/reference/api/#api-browser).

## After the upgrade

### 1.x files left on disk

2.x leaves your 1.x files (`db.sqlite*` and `blobs/`) untouched. After the upgrade, the Overview and System pages show an **infinidysk 1.x data** notice that measures how much disk space those files still use. Once your library plays and you no longer plan to roll back, you can delete them yourself.

Check the notice on the System page first, and delete only the paths it says 2.x no longer reads. Keep a path marked **Still in use** or **2.x uses this path; keep it**. For example, `blobs/` can hold a folder that 2.x uses, such as a backup folder you moved there.

### Existing STRM files and saved repairs

- **1.x STRM playback links** keep working while infinidysk rewrites your library to the 2.x format and for a 7-day quiet period afterwards. You can end acceptance early under Settings > Automation > Library (**Stop accepting now**).
- **1.x saved PAR2 repairs** are preserved as candidates and become normal 2.x saved repairs after full PAR2 verification. Unusable candidates are reported and left untouched.
