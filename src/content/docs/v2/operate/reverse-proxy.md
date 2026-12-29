---
title: Reverse proxy
description: Put infinidysk 2.x behind a reverse proxy, and set the public URL, trusted proxies and sign-in.
---

Containers on the same Docker network (Arrs, media servers) can keep using `http://infinidysk:3000` directly. A reverse proxy is for reaching infinidysk from elsewhere.

Proxy everything to port 3000: the UI, the SABnzbd API, WebDAV and playback links all share it. Serve infinidysk at the root of its own host name; a sub-path such as `/infinidysk` is not supported.

### Caddy

```
infinidysk.example.com {
    reverse_proxy infinidysk:3000 {
        flush_interval -1
    }
}
```

Caddy sends `X-Forwarded-For` and `X-Forwarded-Proto` by default. `flush_interval -1` disables response buffering for media playback and live UI events.

### Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name infinidysk.example.com;

    # Required unless inherited from an enclosing http block.
    ssl_certificate /etc/letsencrypt/live/infinidysk.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/infinidysk.example.com/privkey.pem;

    # Allow large NZBs (up to 256 MB) and SQLite backup uploads.
    client_max_body_size 0;

    location / {
        proxy_pass http://infinidysk:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Stream media and SSE live updates without buffering or short timeouts.
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 1h;
        proxy_send_timeout 1h;
    }
}
```

### Traefik

```yaml
services:
  infinidysk:
    labels:
      - traefik.enable=true
      - traefik.http.routers.infinidysk.rule=Host(`infinidysk.example.com`)
      - traefik.http.routers.infinidysk.entrypoints=websecure
      - traefik.http.routers.infinidysk.tls=true
      - traefik.http.services.infinidysk.loadbalancer.server.port=3000
      - traefik.http.services.infinidysk.loadbalancer.responseforwarding.flushinterval=-1
```

## Streaming, live updates and uploads

- **Disable response buffering** so media playback and live UI events (`/api/v1/events`, which also sends `X-Accel-Buffering: no`) stream without stalling.
- **Raise read and idle timeouts** if your proxy defaults to 60 seconds; long playback connections stay open while a player buffers or pauses.
- **Raise the maximum upload size** if you upload large NZBs (up to 256 MB) or restore large SQLite backups through the UI.

## Public URL

Set **Public URL** under Settings > System > Network to the address the proxy serves, for example `https://infinidysk.example.com`. infinidysk uses it in:

- the webhooks it registers in your Arrs. Without a public URL it uses the address the Arr already uses for the download client, and asks for one when Arrs use different addresses;
- the playback links in `.strm` files. The [STRM import strategy](/v2/install/import-strategy/) needs a public URL.

## Trusted proxies

infinidysk reads the client address from `X-Forwarded-For` only when the request comes from a trusted proxy. Local and private network ranges are trusted by default; set **Trusted proxies** under Settings > System > Network to narrow that.

The client address decides who [reads a file](/v2/operate/logs-traces/#who-is-reading) and whether a request counts as local for sign-in. It also decides which client [wrong passwords](#wrong-passwords) slow down.

Send `X-Forwarded-Proto: https` from the proxy so the sign-in cookie is marked secure. Caddy sends both headers by default.

## Sign-in

Choose when the UI asks for a password under Settings > System > Access > Sign-in: always, except on the local network, or never. Use **Always** when infinidysk is reachable from the internet.

To sign in through an identity provider instead, see [Single sign-on](/v2/operate/sso/). SSO builds its redirect URI from the public URL.

### Wrong passwords

<a class="since" href="https://github.com/infinidysk/infinidysk/releases/tag/v2.1.0">since 2.1.0</a>

Repeated wrong passwords slow down password sign-in from that client. Each client gets 5 failed sign-ins. After that, each failure blocks the client for twice as long as the last one, from 1 second up to 15 minutes. The sign-in page shows **Too many sign-in attempts. Try again in …**.

- A correct password clears the client's failures.
- Failures are forgotten 1 hour after the last one.
- A client is one IP address, or one /64 network for IPv6.
- Other clients can still sign in.

The client address comes from `X-Forwarded-For` only when the proxy is [trusted](#trusted-proxies). Otherwise every client behind the proxy counts as the proxy, and wrong passwords from one of them slow down sign-in for all of them.

WebDAV has its own login; see [WebDAV](/v2/operate/webdav/).
