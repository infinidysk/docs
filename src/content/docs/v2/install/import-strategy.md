---
title: Choose an import strategy
description: How completed jobs are handed to the Arrs in 2.x, as symlinks or STRM files, and how to switch between them.
---

When a job completes, the Arr imports it in one of two forms. Pick one under Settings > Automation > Library > Import strategy; the setting applies to the whole install.

| Strategy | What the Arr imports | Media server reads | Best for |
|----------|----------------------|--------------------|----------|
| Symlinks (default) | Symlinks from `<mount>/completed-symlinks/<category>/<job>` | The mount, through the symlink | Plex and any media server on the mount host |
| STRM | `.strm` files written to the STRM folder, each holding a signed playback URL | An HTTP URL; it does not need the mount | Jellyfin, Emby and Kodi without the mount |

:::note[Plex does not support STRM files]
If you use Plex, keep **Symlinks**. Plex ignores `.strm` files.
:::

Categories owned by a music or book Arr (Lidarr and Chaptarr) always hand off as symlinks.

[Which path goes where](/v2/install/paths/) shows the folders and fields for each strategy.

STRM needs a [public URL](/v2/operate/reverse-proxy/#public-url) that your media server can reach, because every `.strm` file points to it.

### Shared group permissions

When infinidysk and the Arr run as different users, use a trusted shared numeric group and set the infinidysk service umask to `0002` or `0007`. Choose `0007` to grant the group write access while keeping other users out (`UMask=0007` in a systemd service). If new handoffs already have the shared group, no setgid change is needed. Otherwise, make the parent directory group-owned by the shared group and set its setgid bit so new children inherit that group. Apply this to existing category directories too if new jobs below them would otherwise get the wrong group. Setgid controls group inheritance, not write access.

**On upgrade.** Changing the service umask does not change existing directories. For each existing category owned by the shared group that already grants group search but lacks group write, run `chmod g+w "$category_dir"` once as the directory owner or administrator, with `category_dir` set to that category's full path. The Arr then has the source-directory permissions to remove an empty job folder. For jobs already pending, check group write and search on the job and nested directories as well. Do not recursively change the whole tree.

## Switching strategy

Switching needs [library folders](/v2/operate/library-folders/), so infinidysk can find the files to convert.

Picking the other strategy starts a preview. It walks the library folders without writing and lists what will change, the files each Arr will rescan, name conflicts and any problems with a folder. Confirm it to start the conversion.

- Symlinks to videos become `.strm` files, and the other way around.
- Subtitle symlinks become real subtitle files in STRM mode.
- Each Sonarr and Radarr rescans the converted series or movies, and infinidysk restores their quality, language and monitored state afterwards.
- A conversion resumes after a restart or crash. Cancel stops after the current file and leaves a mixed library, which still plays.

Settings saved without a preview (through the API or environment variables) apply to new jobs only, and every page shows "Library not in the current form" until a preview applies them.

## Rotating the STRM key

Under Settings > Automation > Library, press **New key** in the STRM panel to rotate the signing key used in `.strm` URLs. infinidysk runs the same preview and rewrites every `.strm` file in your library folders.

The previous key stays valid for a 7-day quiet period after the rewrite finishes, so open sessions and un-rescanned clients keep playing. Press **Revoke now** in the STRM panel to invalidate the old key immediately. After an [upgrade from 1.x](/v2/upgrade/run/), **Stop accepting now** ends legacy 1.x STRM link acceptance early in the same way.
