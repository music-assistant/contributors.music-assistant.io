---
title: Report a bug well
description: Where to report a bug in Music Assistant, and what to put in the report so it can be fixed.
sidebar:
  order: 2
---

A clear report with steps to reproduce often saves the developers more time than the fix itself takes. This page shows where your bug goes and what the report needs.

## Where it goes

| The bug is in | Report it at |
|:--|:--|
| The server or the web interface | [The support repository](https://github.com/music-assistant/support/issues/new/choose): **Bug report**, or **Frontend/UI bug report** for a glitch in the interface only |
| The mobile app | [The mobile app repository](https://github.com/music-assistant/mobile-app/issues/new/choose) |
| The desktop app | [The desktop app repository](https://github.com/music-assistant/desktop-app/issues/new/choose) |
| The Apple TV app | [The Apple TV app repository](https://github.com/music-assistant/tvos/issues) |
| Controlling Music Assistant from Home Assistant | [Home Assistant core](https://github.com/home-assistant/core/issues), with **Music Assistant** as the integration |
| A provider from the community catalog | Its own maintainer: open the entry in the Marketplace and use **Get help** or **Source code** |

## Before you write

1. Read the [troubleshooting guide](https://www.music-assistant.io/faq/troubleshooting/). It solves many problems.
2. Search the [open and closed issues](https://github.com/music-assistant/support/issues?q=is%3Aissue). If your bug is there, add to that issue instead.
3. Check that you run a [supported installation](https://www.music-assistant.io/installation/): the Home Assistant app or Docker.

## What the form asks

- **What happened:** what you did, what happened, and what you expected. Name the music provider and the player.
- **How to reproduce:** the fewest steps that trigger the problem.
- **Version:** found in **Settings → About**.
- **How you run it:** the Home Assistant app or a Docker container.
- **Diagnostics report:** **Settings → System → Diagnostics → Download diagnostics**. Attach the file, don't paste it. It is privacy-sanitized, so it is safe to share. No such button? Attach the full server log, with **Download logfile** in the same view.
- **For an interface bug:** your browser and operating system, and a screenshot or short recording.

## After you send it

In the support repository, Bot-MArley, the bot of the maintainers, usually gives the first answer. Its comments say that they are written with AI. It points to a known cause or fix, or asks for what is missing. Answer in the issue: when a question to you stays open for two weeks, the issue is closed.

## Keep it useful

- **One issue per problem.** Two bugs in one issue get lost.
- **Add facts, not "+1".** On an existing issue, say what is new: your version, your player and provider, or that a fix works for you. Once several people have confirmed an issue, more "+1" comments only add noise.
- **Use your own words.** AI may help you investigate. Put its output in the **AI analysis** field and describe what you saw yourself in the other fields. Reports that look like unreviewed AI output, or were posted by an agent, are closed. See the [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md).

> [!IMPORTANT]
> A security problem never goes in a public issue. Report it privately with **Report a vulnerability** on the [Security tab of the server repository](https://github.com/music-assistant/server/security). See the [security policy](https://github.com/music-assistant/.github/blob/main/SECURITY.md).
