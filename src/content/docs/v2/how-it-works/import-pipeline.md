---
title: Import pipeline
description: What infinidysk 2.x checks before a job completes, and why a job fails.
---

This page is about NZBs. For torrents, see [which files you get](/v2/torrents/add-by-hand/#which-files-you-get) and [what each state means](/v2/torrents/add-by-hand/#what-each-state-means).

Before a job completes, infinidysk checks that its media can be streamed. It:

1. reads the NZB, PAR2 names and archive headers (stored RAR4, RAR5 and 7z members, multipart files);
2. drops PAR2, NFO, SFV and other blocked files, executables, scripts and samples;
3. renames obfuscated media from PAR2 names or the job name;
4. checks [a sample of the articles](#how-much-an-import-checks) on your providers, and the last article of every media file;
5. checks that each video file starts the way its extension says it should.

A confirmed missing article in a media file, a fake payload, or no media the owning Arr can import fails the job, so the Arr can blocklist the release and grab another. Timeouts and provider errors never fail a job; it waits and tries again.

A missing or repeated part of a split video also fails the job <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.5.0">since 2.5.0</a>. So does a lost file that could be media, when neither its name nor the PAR2 data shows that it is not needed. A lost subtitle, text file or image is left out.

## Supported NZBs and archives

- **NZB files:** plain XML, gzip or bzip2, in UTF-8, UTF-16 or Latin-1, up to 256 MB.
- **Plain and multipart files:** single files and raw byte splits (`.001`, `.002`, …).
- **Archives:** stored (uncompressed) RAR4, RAR5 and 7z members, including multi-volume sets whose filename changes after volume 1.
- **Nested RAR inside encrypted 7z** <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>: stored RAR volumes packed inside an encrypted 7z archive import as one playable video.

Compressed archive members cannot be streamed. infinidysk detects them and fails the import cleanly so the Arr can grab another release. Compressed subtitles beside a stored video are left out <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.5.0">since 2.5.0</a>, and the video imports without them.

## Encrypted archives

AES-encrypted RAR4, RAR5 and 7z archives are decrypted on the fly during playback when the password is supplied with the NZB:

- inside the NZB as `<meta type="password">…</meta>`, or
- in the NZB filename as `name{{password}}.nzb`.

Missing passwords, wrong passwords and older non-AES encryption fail the import with a clear reason.

## Filtering and samples

infinidysk drops unwanted files automatically before publishing a job:

- **Built-in blocked extensions:** `par2`, `nfo`, `sfv`, `srr`, `srs`, `exe`, `scr`, `bat`, `cmd`, `com`, `lnk`, `url`, `vbs`, `ps1`.
- **Built-in blocked globs:** `*.unpack.*` and `*unpack.mkv`.
- **Custom blocklist:** add extra `*` / `?` filename globs under Settings > Automation > Imports (**Blocked files**, `queue.extra_blocklist`). Matching is case-insensitive.
- **Samples and proofs:** videos inside a `sample` or `samples` folder are dropped, whatever their size. Elsewhere, a video with `sample` or `proof` in its name is dropped when it is smaller than one-fifth of the largest video in the release.
- **Disc folders:** `BDMV` and `VIDEO_TS` folder structures are rejected for video Arrs.

How a completed job reaches the Arr depends on the [import strategy](/v2/install/import-strategy/).

## How much an import checks

**Import sample size** under Settings > Automation > Imports sets the share of a job's articles to check. The default is 5%, and at least 5 articles.

Below 100% there is also a maximum, so a large job does not take long: 64 articles at 5%. The maximum grows with the percentage, for example to 640 at 50%. The import also reads a few articles to find out how the files are laid out; these are not part of the sample. At 100% there is no maximum, and the import also performs the first health check before it publishes the files.

A sample can miss a gap. [Health checks](/v2/how-it-works/health/) look at other articles later.

### Verify article offsets

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

Some posts list the same article twice and leave another one out. A normal check does not see that. Turn on **Verify article offsets** (`queue.verify_article_offsets`) under Settings > Automation > Imports to read whole files before the import completes and find such gaps.

It is off by default. It slows imports and can use a lot of provider quota, because infinidysk downloads the articles of whole files. An import that is tried again reads them again.
