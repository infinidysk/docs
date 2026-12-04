---
title: Reporting a bug
description: What to include when you report a problem with infinidysk 2.x.
---

Report bugs as a [GitHub issue](https://github.com/infinidysk/infinidysk/issues/new/choose); the bug form asks which version you run. For quick questions, use the `#infinidysk-development` channel on [Discord](https://discord.gg/DAya7W6QMa). Include:

- the version you run, from the System page. On a test build, give its build name, such as `edge-20261203.1530`. If infinidysk does not start, give the image tag from your compose file and the day you last pulled it;
- a [support pack](/v2/operate/logs-traces/#support-pack) from the System page, or the log from `/config/logs/infinidysk.log`;
- for playback problems: a [read trace](/v2/operate/logs-traces/#read-traces) of the problem;
- for upgrade problems: the output of [`import-report`](/v2/upgrade/#steps).

:::danger
Never post provider passwords or API keys. Release names are not needed; describe the file instead, for example "stored RAR5 episode".
:::
