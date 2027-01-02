---
title: Connect a debrid account
description: Add a TorBox or Real-Debrid account to infinidysk 2.x, find its API token, and see what happens when you disable, remove or replace it.
---

A debrid service downloads torrents to its own servers. infinidysk shows the finished files on the mount and streams them from your account when something reads them. It works with **TorBox** and **Real-Debrid**.

infinidysk does not connect to other torrent users, and it does not seed. You can use this with or without Usenet.

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.6.0">since 2.6.0</a>

## Before you start

- You need a TorBox or Real-Debrid account with a plan that allows access through the API.
- Read the terms of the service. They decide what you may do with the account.
- Use the account from one place at a time. The service sees the IP address of your server. Real-Debrid warns accounts that are used from several addresses, and it can refuse an address.
- Real-Debrid's terms forbid its use from a rented server, a VPS or a cloud service, unless you pay for its Remote Traffic. infinidysk was not tested with Remote Traffic. The account is for your personal use only.
- The [provider proxy](/v2/install/providers/#provider-proxy) is for Usenet only.

Players never contact the service. All data goes through infinidysk, so your server downloads every byte that a player reads.

## Add the account

1. Open Settings > Sources > Debrid and press **Add account**.
2. Pick the **Service**.
3. Press **Sign in with TorBox** or **Sign in with Real-Debrid**. infinidysk shows a code.
4. Press **Open TorBox** or **Open Real-Debrid**, sign in there and confirm the code. You can also open the page on another device and type the code. Real-Debrid also asks for a name: enter `infinidysk`, so that you recognize it later.
5. Go back to infinidysk. After a few seconds it says **Signed in** and **The account works**. Without a paid plan, it says so here.
6. Give the account a **Name**, for example `TorBox`. Then press **Add account**.

The account shows **Connected** and its plan. It also shows when the plan ends, if the service says so.

### Paste a token instead

You can paste the **API token** of your account in place of signing in. Get it from [TorBox](https://torbox.app/settings) or [Real-Debrid](https://real-debrid.com/apitoken), and press **Test connection**.

### What infinidysk gets

- **Real-Debrid:** signing in gives infinidysk its own access to your torrents and links. It renews that access by itself. To end it, open [My Devices](https://real-debrid.com/devices) at Real-Debrid and remove the entry with the name you gave it. The application is called **Opensource App** there, like every other open-source program. The access ends at once, and your private token stays the same.
- **TorBox:** signing in gives infinidysk your normal API key. To end it, reset the key in your TorBox settings. Every other app that uses the key then has to sign in again too.

When infinidysk starts while the sign-in of Real-Debrid is down, files of that account cannot be played until it answers.

If your accounts come from environment variables, you cannot change them here. See [Debrid accounts](/v2/reference/environment/#debrid-accounts-debrid).

:::caution
A sign-in or a token gives access to your account at the service. infinidysk never shows or logs it, but [database backups](/v2/operate/backups/) contain it. Do not share them.
:::

You can add up to 16 accounts. Each one must be a different account at the service. To use an account from Sonarr or Radarr, go on with [Use torrents with Sonarr and Radarr](/v2/torrents/sonarr-radarr/).

## What the states mean

| State | What it means | What to do |
|-------|---------------|------------|
| **Connected** | infinidysk can use the account. | Nothing. |
| **Not confirmed yet** | The service has not answered yet. Files of this account cannot be played until it does. | Wait, or press **Reconnect**. infinidysk also tries again by itself. |
| **Allowance used up** | An allowance, the traffic or all download slots are used up, or the service starts no new downloads for now. New torrents may have to wait. Files that already play may go on, and others may fail. | Wait. The account shows when infinidysk tries again. The account may need longer than that. |
| **No access** | The plan ended, the service locked the account, or it does not allow the address of your server. Files cannot be played. | Check the account and the plan at the service. Then press **Reconnect**. |
| **Signed out** | The service no longer accepts the sign-in or the token. Files cannot be played. | Press **Sign in again**. You can also enter a new token there. For an account from an environment variable, change the variable. |
| **Disabled** | You disabled the account. | Turn on **Enabled** in the account. |

When an account is disabled or signed out, or its plan ended, torrents that were accepted before wait. New ones are refused.

## Plan limits

The service sets the limits, and your plan decides how high they are. Open the account to see these two:

- **Takes torrents up to …** is the largest torrent your plan allows. The service refuses larger ones.
- **The service starts no new downloads for now** means that you added many torrents in a short time. The line says when that ends.

A plan also has a number of download slots. That is how many downloads can run at the same time. When all are used, a new download waits. A torrent that TorBox already has uses no slot.

Library scans use the traffic allowance of a Real-Debrid account too. When it is spent, files can stop playing until it resets.

Real-Debrid takes one new torrent every 20 seconds from infinidysk.

## Disable an account

Open the account, turn off **Enabled** and save.

- Its files stop playing at once, also those that are open in a player.
- Its running torrents wait, and new ones are refused.
- Nothing is removed, here or at the service. Your library links stay.

Turn **Enabled** on again to go on. The files play as soon as the service confirms the account.

## Remove an account

Press the remove button beside the account. The dialog says how many files and logins use it.

- Its files stop working at once. They stay in your library.
- Each [torrent login](/v2/torrents/sonarr-radarr/) that used the account refuses torrents until you pick another account.
- Nothing is deleted at the service.

To bring the files back, add the same account again. infinidysk knows it from before, and its files work again when you save. Then open each torrent login, pick the account and choose again what the service may do.

## Change the token or the account

**A new sign-in or token for the same account:** open the account, sign in again or enter the new token, and save. The files go on working. A file that plays at that moment can stop. Start it again.

**A different account:** add it as a new account. You cannot use its token in an existing one. Files of the old account do not move to the new one.

## Usage

Open an account to see its **Usage**: the data **Received from the service**, the data **Used** by players and checks, and the number of requests. These numbers start at zero again when infinidysk restarts or the token changes. The Stats page shows the traffic for the time you choose, under **Debrid accounts**. The chart on the Overview page shows when it happened.

Media server scans count too. See [A media server reads files nobody plays](/v2/help/troubleshooting/#a-media-server-reads-files-nobody-plays).

### The first scan of a large library

A scan opens every file, and the service has to make a new link for each one. infinidysk gets about 50 links a minute from Real-Debrid and about 120 from TorBox. So the first scan of a large library can take more than an hour.

Scan the library once. Then turn off frequent full scans, and let Sonarr and Radarr tell your media server about new files.

## If it does not work

See [Problems with torrents](/v2/torrents/problems/#account-errors).
