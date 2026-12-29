---
title: Update infinidysk
description: How each kind of infinidysk 2.x install gets a new version, and how the Update button on the System page works.
---

How you update depends on how infinidysk is installed. The System page tells you: the version card has an **Updates** line.

| Updates | Install | How to update |
|---------|---------|---------------|
| In-app | The [Linux archive](/v2/install/linux-archive/), run from its extracted folder | The **Update** button on the System page. |
| Container image | Docker, Podman, Kubernetes | Pull the new image and recreate the container. |
| Package manager | A binary under `/usr` (except `/usr/local`), `/bin` or `/sbin` | Update it with the package manager. |
| By hand | Everything else | [Replace the files by hand](/v2/install/linux-archive/#by-hand). |

infinidysk looks for a new release once an hour. When one is out, the System page shows **infinidysk &lt;version&gt; is available**, and the version in the sidebar gets an update mark.

## In a container

A container image never updates itself. The notice on the System page shows the reason and a link to the release.

When the `image:` line of your Compose file names one release (a `v2.x.y` tag), change the tag to the new release first. With `latest` there is nothing to change. Make a backup of [SQLite](/v2/operate/backups/#before-an-update) or [PostgreSQL](/v2/operate/postgresql/#backups-on-postgresql), then pull the new image and recreate the container:

```bash
docker compose pull
docker compose up -d
```

To go back:

1. Stop the container with `docker compose stop`.
2. Set the `image:` line to the old release tag.
3. When the new version changed the database, [put back the backup](#put-back-a-library-backup).
4. Run `docker compose up -d`.

## The Update button

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

The button shows when all of this is true:

- infinidysk does not run in a container. An LXC or systemd-nspawn container counts when infinidysk can see that it is in one, as it does when it runs as root. The **Updates** line then says **Container image**. Update such an install [by hand](/v2/install/linux-archive/#by-hand).
- infinidysk runs from the folder of the release archive. `LICENSE`, `version.txt` and `commit.txt` are next to the `infinidysk` binary.
- The user that runs infinidysk can write to that folder. A systemd unit must not make the folder read-only: see [The folder is read-only for the service](/v2/install/linux-archive/#the-folder-is-read-only-for-the-service).
- The binary has no file capabilities (`setcap`). A new binary would lose them.
- The running version is a stable release. Pre-release, `edge` and `nightly` builds update by hand.
- The new release has the same major version. For a new major version, read its release notes and update by hand.

When one is not true, the notice says which one, and there is no button. infinidysk checks the folder and the binary when it starts. After you fix one of them, restart infinidysk.

To update:

1. Open System and press **Update**. infinidysk downloads the archive from the GitHub release. It is the file you would download by hand. Nothing is interrupted.
2. infinidysk checks the download. It verifies the [signature](/v2/install/linux-archive/#download-and-check), unpacks the four files and runs the new binary once. A download that fails a check is removed.
3. A dialog asks **Install &lt;version&gt; and restart?** It names the open streams and the running imports. Press **Install and restart**.
4. infinidysk stops, replaces its four files and starts the new version. This takes a few seconds.

The restart behaves like a [restart from the UI](/v2/how-it-works/restarts/#restart-from-the-ui). The mount is gone for a few seconds. A player must open its file again. Running imports continue from the queue. The process keeps its ID, so systemd and other supervisors see no exit.

The previous version stays in `.previous/<version>/` inside the install folder until the next update.

## When the new version changes the database

Some releases change the layout of the database. After such an update, the previous version cannot open the database anymore.

infinidysk makes no copy of the database for an update. The database can be large, and many hosts have no room for a second copy. Your own backup is the way back.

The dialog tells you before the restart: **&lt;version&gt; changes the database**. It also shows how old your newest backup is.

- **SQLite:** make a [backup](/v2/operate/backups/#before-an-update) first. Press **Run now** on the **Back up database** job and wait until the new backup is in the backup list. Then come back. The dialog must show that your newest backup is the one you just made.
- **PostgreSQL:** stop infinidysk, take a dump with `pg_dump` and check that it ended without an error. Copy the repair folder (`/config/repairs`) at the same time. The dump does not hold the repaired articles, so the two belong together. With a [repair bucket](/v2/operate/repair-bucket/), also keep its objects.

The same message appears when only the metrics store changes. That is the separate file `metrics.sqlite` in the config folder, and a database backup does not hold it. To keep the metrics history when you go back, stop infinidysk and copy that file too.

If you stopped infinidysk for a copy, start it again and press **Update** again.

You can install without a backup. If the library database changes and the new version does not start, there is then no way back.

Such an update can take minutes on a large database. infinidysk does not answer until the change is done, and it sets no time limit for it. The page shows **Waiting for infinidysk to restart** for 15 minutes, then it says that infinidysk has not come back. When the [log](/v2/operate/logs-traces/) shows no error, let infinidysk finish and reload the page later.

## If the new version does not start

**The database did not change.** infinidysk goes back to the previous version by itself when:

- the new version stops with an error during startup;
- the new version is not ready after 10 minutes;
- the new version stopped twice before it was ready, and a supervisor starts it a third time.

The System page then shows **&lt;version&gt; was not installed** with the reason, and the log has one warning.

**The database changed.** Nothing goes back by itself. The new version logs one warning with the steps below and exits. A supervisor such as systemd starts it again and again, and each start logs the same warning. The System page waits, and after 15 minutes it says that infinidysk has not come back.

**The new version crashes hard and nothing restarts it.** No process is left to go back. Use the steps below.

### Go back by hand

1. Stop infinidysk.
2. Move the four files from `.previous/<version>/` back into the install folder.
3. Start infinidysk and read the log. The update dialog does not say which file changed, but the previous version does:
   - **infinidysk starts.** The library database did not change. Keep it.
   - **It stops, and the log says `the database was created by another build`.** Stop infinidysk and put back a [library backup](#put-back-a-library-backup) made before the update.
   - **The log says `metrics history is off`.** Only the metrics history is affected. Stop infinidysk, put back your copy of `metrics.sqlite` and start again. Without a copy, move the file away to start a new one.

The System page then shows **&lt;version&gt; was not installed** and says that the previous version was put back by hand.

### Put back a library backup

Stop infinidysk first. Replacing a database that is in use can damage it. Changes made after the backup are lost.

- **SQLite:** copy the backup file (`infinidysk-<time>-<kind>.sqlite` in the backup folder) over `infinidysk.sqlite` in the config folder. Delete `infinidysk.sqlite-wal` and `infinidysk.sqlite-shm` when they exist.
- **PostgreSQL:** load the dump into a new, empty database and check that it ended without an error. Put that database and the repair folder you copied with it in place. With a [repair bucket](/v2/operate/repair-bucket/), its objects from that time must still be there.

Then start infinidysk.

## Turn the check off

Turn off **Check for new versions** under Settings > System > Network, or set `INFINIDYSK__UPDATE__CHECK=false`. infinidysk then makes no request and offers no update.

The check asks the container registry (`ghcr.io`) for the list of release tags. It sends the running version in the request and nothing else about your install.
