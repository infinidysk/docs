---
title: Notifications
description: Send import, file health and provider alerts to Discord, Slack, Telegram, Gotify, ntfy, Pushover or a signed JSON webhook.
---

Use **Settings > Automation > Notifications** to choose where alerts go and which events each destination receives. For example, you can send failures to your phone and send completed imports to a separate chat. Nothing is sent until you configure a destination or send a test.

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.4.0">since 2.4.0</a>

## Add a destination

1. Select **Add destination**. Choose a service and give it a name you will recognize in the list.
2. Enter the [connection details](#connection-details). Choose [events](#choose-events) for this destination.
3. Select **Send test message** and check the receiving app. The test uses the form as it is, even if the destination is disabled. It sends one message without saving the form or changing the last event result.
4. Turn on **Enabled** and select **Add destination** to save. You can add up to 32 destinations.

Wait at least three seconds between tests. Tests share service limits with regular messages, so a test can pause delivery. A successful test means the service accepted the request. Check the channel, chat or device to confirm the message reached the right place.

## Connection details

| Service | What to enter |
| --- | --- |
| Discord | Copy the channel webhook URL. For a forum, append `?thread_id=` and the numeric ID of an existing thread. |
| Slack | Copy the incoming webhook URL from your Slack app. It starts with `https://hooks.slack.com/services/`. |
| Telegram | Get a bot token from BotFather. Message the bot or add it to the chat. Enter the chat ID, including any leading minus sign. For a forum group, enter a topic ID or leave it blank for General. |
| Gotify | Create an application in Gotify. Enter its app token and the server URL without `/message`. |
| ntfy | Enter `https://ntfy.sh` or your own server URL. Enter the topic separately and supply an access token if required. Anyone who knows an unprotected public topic can read it. |
| Pushover | Enter the application's API token and the recipient's user or group key. |
| Webhook | Enter a URL that accepts JSON POST requests. To [verify signatures](#verify-the-signature), set the same secret at both ends. |

Keep tokens, webhook URLs and signing secrets private. The editor masks saved values. If you change the server address, enter the credentials for the new server. Leaving an optional token or signing secret blank at the new address clears it.

For a self-hosted Gotify, ntfy or webhook server on your LAN or loopback interface, turn on **Allow private addresses**. Use the final URL. infinidysk does not follow redirects.

:::caution
Use HTTPS whenever possible. Plain HTTP is available only for private addresses with this switch on. Anyone on the network path can read the request, including Gotify and ntfy tokens.
:::

If the list is read-only, check the [environment settings](/v2/reference/environment/#notification-destinations). You can still test the configured destinations.

## Choose events

Import alerts show the name of the torrent, or of the NZB without its password, the category and the size when available. Completed imports show the file count. Failed imports include a short reason when available. Open History for the full error.

An alert shows **Unnamed import** when infinidysk cannot verify the original name. This includes names that might contain part of an archive password, jobs restored after a restart and jobs retried from History.

infinidysk keeps up to 4,096 queued names in memory for alerts. Older jobs beyond that limit also show **Unnamed import**. The alert still includes the other available details.

File alerts show the file name without its folder path. A video or subtitle can inherit its name from an NZB. When the file name matches the job folder, the alert shows **Unnamed file** unless infinidysk verified the name during import. This can hide ordinary matching names in older or migrated libraries, even if the NZB had no password.

infinidysk remembers up to 4,096 verified file IDs in memory. After a restart, files that match their job folder show **Unnamed file** again. Files with unrelated names still show their names.

Provider alerts show the display name from Settings > Sources > Usenet. For a custom provider, the display name defaults to its hostname.

Anyone who can read the destination can see the names in its alerts. This also applies to existing destinations after an upgrade. Clear the events you want to keep private before sending alerts to a shared destination.

infinidysk groups completed and failed imports separately for up to 30 seconds. Consecutive file alerts or file recoveries of the same kind already in the queue can arrive as one message. A chat or push message lists up to three names and says how many more are in the group.

| Event | Selected by default | When it fires |
| --- | --- | --- |
| Import failed | Yes | An NZB is refused or an import fails. |
| Import completed | No | An import finishes successfully. This can generate many messages. |
| File needs action | Yes | A file enters **Needs action**. Repeated checks in that state stay quiet. |
| File recovered | No | A scheduled check moves a file directly from **Needs action** to healthy or degraded. Starting a manual recheck or repair takes it out of that state, so a later success does not send this event. |
| Provider unavailable | Yes | A provider stays unavailable for five minutes. A saved error on an idle backup alone cannot trigger an alert. |
| Provider recovered | Yes | After an outage, the provider has a live connection and its circuit breaker has closed. |

An empty selection sends no events.

With a [debrid account](/v2/torrents/debrid-accounts/), these events cover torrents too <a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>:

| Event | Also fires when |
| --- | --- |
| Import failed | A torrent fails after it was accepted. Its details in the Queue say why. A refused torrent sends nothing. |
| Import completed | A torrent is ready. |
| File needs action | A debrid service lost a torrent file. The first one is sent at once. More from the same hour come in one message. |
| File recovered | A lost torrent file is back, and a read proved it. |
| Provider unavailable | A debrid service no longer accepts the sign-in or the token, or the plan ended. A service that does not answer sends no event. |
| Provider recovered | A debrid account worked for an hour without trouble. |

## Check delivery

Open a destination to see its last result. **Accepted** means the service acknowledged the request. **Failed** shows the reason and, when a retry is scheduled, the next attempt. If the service answered successfully but the receipt was unreadable, the message may have arrived. infinidysk skips the retry to avoid sending a duplicate.

**Paused** explains why a destination has stopped sending. Replace a deleted Discord webhook or correct rejected credentials. If you restored access in Pushover, a successful test with the same keys also resumes delivery. Timed pauses end automatically.

- Telegram topics in the same chat share a limit for one bot. Discord threads on one webhook share a limit. A Pushover quota pause applies to all recipients using the same application token. Different tokens on the same account can reach the limit separately.
- Each active destination queues up to 256 events in memory. A full queue drops new events. A service wait longer than five minutes pauses delivery and discards pending events. Events received during a pause also count as dropped.
- Renaming a destination keeps pending work. Changing its delivery settings, disabling it or removing it discards queued work and stops retries. A message already in flight may still arrive. Renaming or toggling a destination keeps its service limits.
- Changing the service, address or credentials clears the previous result. The dropped count carries over when you edit an active destination. Restarting infinidysk clears queues, results and counters.

## Webhook receivers

A webhook receives a POST with `Content-Type: application/json`. Use **Send test message** to check the receiver before enabling events. A test looks like this.

```json
{
  "version": 1,
  "id": "01a288b3-9440-7abc-8910-123456789abc",
  "timestamp": "2026-12-18T10:30:00Z",
  "event": "notification.test",
  "severity": "info",
  "title": "Test notification",
  "message": "This is a test from infinidysk.",
  "data": { "count": 1 }
}
```

Check `version` and ignore unknown fields and events. The event names for subscriptions are listed in [Notification destinations](/v2/reference/environment/#notification-destinations). Only a test uses `notification.test`. Severity is `info`, `success`, `warning` or `error`. The count is 1 for a single event and up to 256 for a group.

For `queue.import.completed` and `queue.import.failed`, `data.imports` lists every import in the group, even when the message shows only three. Each entry has a `name`, a `total_bytes` value (zero if unknown) and a `category` when available. Completed entries include the number of imported files in `files`. Failed entries include a short `reason`. If the cause is unknown, the message directs you to History.

For `health.action_needed` and `health.recovered`, `data.files` lists every file name in the group. For `provider.unavailable` and `provider.recovered`, `data.provider` is the provider display name. Treat names and categories as user input when displaying them.

The `X-Notification-Id` and `X-Notification-Timestamp` headers match the body's UUIDv7 and timestamp. The timestamp is set when the message is built. It uses RFC 3339 UTC with a trailing `Z` and up to nine fractional digits.

### Verify the signature

When you set a signing secret, infinidysk adds `X-Notification-Signature`. Verify it before acting on the message.

1. Take the exact `X-Notification-Timestamp` header value, append a literal dot (`.`), then append the raw request body bytes. Parsing and reformatting the JSON first changes the signature.
2. Compute HMAC-SHA256 over those bytes using the secret's exact UTF-8 bytes. Preserve spaces and skip base64 decoding.
3. Prefix the lowercase hexadecimal digest with `sha256=`. Compare it with the signature header in constant time. Reject a missing or invalid signature.
4. Reject stale timestamps. Allow at least five minutes plus clock skew for retries. Deduplicate on the verified body `id`. Acknowledge a repeated ID without processing it again.

### Acknowledge delivery

Return a 2xx response within ten seconds, including up to five seconds to connect. Response bodies over 64 KB are ignored.

A temporary failure can trigger two retries. The first waits about two seconds and the second waits another minute. A service can require a longer wait. No retry starts more than five minutes after the message was built. Retries keep the original body, ID and timestamp.
