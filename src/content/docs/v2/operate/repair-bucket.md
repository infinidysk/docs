---
title: PAR2 repair bucket
description: Keep verified repairs in private S3-compatible storage, check which files depend on the bucket and plan for a restore.
---

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

A repair bucket lets you keep more [PAR2 repairs](/v2/how-it-works/health/#par2-repair) than fit in the 4 GB local store. If a player needs an article that is only in the bucket, infinidysk downloads that article and checks its bytes before serving it. Other parts of the file can still play from disk or Usenet.

The repair bucket is an experiment and is off by default. PAR2 repair is a normal setting, and turning it on alone leaves the bucket off.

## Choose what to keep

| Option | What it saves | Extra Usenet downloads |
| --- | --- | --- |
| Store repairs in my bucket | Articles that infinidysk has already rebuilt and verified, including earlier repairs | None |
| Save recovery data | Set indexes and useful recovery packets that repair has already read | None |
| Fetch recovery data | Additional recovery packets for eligible files in your library | Uses the run’s budget for estimated Usenet traffic |

Suppose three articles are missing. Once a repair succeeds, all three are available locally. If two uploads succeed, those two articles can later leave the local store. The third stays on disk and waits for another upload attempt. A bucket failure cannot undo the repair.

Recovery data helps with **new** damage after the original PAR2 articles expire. Repair still needs enough surviving source articles. Even a full set of saved packets cannot guarantee that the next repair will succeed.

## Prepare the bucket

Use an existing private bucket with an online storage class. Choose a separate prefix for each installation. The default is `infinidysk/`. If two people use the same bucket, give each one separate keys and access only to their own prefix. Each installation reads its own catalog. It cannot discover or adopt another installation's repairs.

Grant object reads and writes under the prefix. The connection test checks whether the service honors create-only writes. Some services need permission to list the prefix to distinguish a missing object from an access error. infinidysk never needs permission to create a bucket, change an ACL or delete objects.

:::caution[Protect the prefix]
The bucket holds original article bytes. A PAR2 index can contain filenames. Use storage-side encryption and restrict access to the data and keys. Someone with write access may be able to replace existing objects. Consider versioning and keep an independent backup.

Avoid expiry rules on repair data and the connection marker. Losing an object can break playback or a future restore. You can expire the small test objects under `probe/` within your prefix.
:::

Bucket requests go directly over HTTPS. The storage service sees your server's outbound IP address. The provider SOCKS5 proxy applies to Usenet connections, including downloads for recovery data. Bucket traffic stays separate from provider traffic in Stats.

## Connect

1. Back up your configuration. In **Settings > System > Experiments**, enable **Keep PAR2 repairs in S3-compatible storage** (`par2-bucket`), save and restart.
2. Open **Settings > Automation > Health monitoring**. Under **PAR2 bucket**, turn on **Store repairs in my bucket**. Enter the service's HTTPS endpoint, region, bucket and prefix. Enter the bucket separately from the endpoint. Choose the addressing style your service supports.
3. Enter the access key ID and secret. Choose **Test connection**. The test writes and reads small objects using the draft settings. It leaves the active connection alone.
4. Check the estimated upload and verification traffic. Save the settings. The first connection writes a marker outside the test folder. Later connections read that marker to check the destination.

Every successful upload needs a full read back. Your storage service may bill for requests, stored versions, verification reads, playback downloads and backups. The referenced storage shown in Health excludes old versions and objects that the catalog no longer uses. infinidysk leaves objects in place when you remove a file or disconnect the bucket.

When changing keys, provide both values if the access key ID changes. Test again and save. If you change credentials, region or addressing through environment variables, a restart can restore reads while uploads wait for a new successful test and save.

To keep indexes and recovery packets as well, turn on [PAR2 repair](/v2/how-it-works/health/#par2-repair) and **Save recovery data**. This saves data that repair already read. To download extra recovery packets, see [Fetch recovery data](/v2/operate/maintenance/#fetch-recovery-data).

## Check a file

In the Explorer, open file details. The saved repairs section counts the articles the file uses. A successful repair in the job history describes a past result. Use the current article counts to check where the bytes are now.

- **On disk only** includes articles waiting to upload.
- **On disk and in the bucket** means a full bucket read matched the saved repair.
- **Only in the bucket** means access to the bucket may be needed to play the file.
- If the mapping is incomplete, the counts cover only the articles infinidysk could identify.

Health shows pending uploads and failures. When the local store fills up, repair may wait for space. Check bucket access and look for a saved rollback database under **Settings > System > Database** or **Backups**. A rollback copy protects local repairs until you retire it. Keep the copy if you may still need to undo the change.

## Pause or disconnect

**Pause uploads** to stop copying and keep verified local repairs on disk. Reads continue. Turning off bucket access also stops reads. Check how many repairs are only in the bucket first. Their references remain in the database so you can reconnect. Turning off PAR2 reconstruction alone leaves earlier repairs readable.

To change destinations, choose **Detach bucket** under **Settings > Automation > Health monitoring**. Check the download size and the space needed for local repairs. Confirm the extra space if the total will exceed 4 GB. Keep the original bucket and credentials until the job finishes.

Detaching pauses uploads and copies bucket-only repairs back to disk. If space runs out or a read fails, the old bucket stays connected with uploads paused. Fix the problem and choose **Detach again**. After the job finishes, choose **Turn off bucket storage** if prompted. Saved recovery data stays at the old destination.

## Plan for a restore

A [SQLite backup](/v2/operate/backups/) downloads any repairs it needs from the bucket. Make sure there is room for the database and the repair bytes. For [PostgreSQL](/v2/operate/postgresql/#backups-on-postgresql), keep the objects needed by each dump as well as the matching local files.

Both databases record where saved PAR2 indexes and recovery packets live. The packets themselves stay in the bucket.
