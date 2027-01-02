---
title: Your first contribution
description: Find the kind of contribution that fits you, what it takes, and where to start.
sidebar:
  order: 1
---

A first contribution does not need to be big. A typo fixed, ten strings translated, one question answered on Discord: each is a real contribution, and each teaches you how the project works. Most ways to help involve no code, so they come first.

## Without code

### You want to try new things first

Run the beta at home and report what breaks before it reaches everyone else.

**You need:** an installation where a problem is an annoyance rather than a disaster, a backup, and a GitHub account to report what you find.

**Start here:** [Test betas](/without-code/test-betas/)

### You ran into a bug

A clear report with steps to reproduce often saves the developers more time than the fix itself takes.

**You need:** a GitHub account and the diagnostics report from your server.

**Start here:** [Report a bug well](/without-code/report-a-bug/)

### You like helping people

Answer questions, help sort incoming issues, or fix music data on MusicBrainz so matching improves for everyone.

**You need:** a Discord or GitHub account.

**Start here:** [Help other users](/without-code/help-others/)

### You speak another language

Translate the web interface, the server, the mobile app, the desktop app or the Apple TV app, in your browser.

**You need:** a free Lokalise account, which you create when you join a project.

**Start here:** [Translate](/without-code/translate/)

### You like to write

Fix or add a page in the user documentation, or improve this site.

**You need:** a GitHub account. Nothing to install: a pull request on the user documentation gets a preview of the site with your change in it.

**Start here:** [Write documentation](/without-code/write-docs/)

### You have an idea

Suggest a feature, add your use case to existing requests, and give feedback on designs.

**You need:** a GitHub account, and Discord for the feedback rounds.

**Start here:** [Suggest a feature](/without-code/feature-requests/)

## With code

AI tools are welcome, with a human in the loop: you understand every change in your pull request and explain it in your own words. Read the [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) before you start.

Your first pull request on the server links the issue or the request it is for, see [Your first pull request](/start/pull-requests/#your-first-pull-request).

### You write Python

The server is written in Python and relies heavily on asyncio. A bug in a player or music service you own is a good first fix, because you can test it yourself.

**You need:** Python and ffmpeg, on macOS or Linux (on Windows, use [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install)).

**Start here:** [Server](/server/)

### You want to add a music service, a speaker or a plugin

Each provider is a self-contained folder, so you can start without knowing the whole server. A provider ships with the server, or lives in your own repository and is listed in the community catalog.

**You need:** Python, and the service or device to test with.

**Start here:** [Build a provider](/providers/)

### You write TypeScript/Vue or build apps

The web interface is Vue and TypeScript, the mobile app is Kotlin Multiplatform, the desktop app is built with Tauri, and the Apple TV app is Swift.

**You need:** experience with one of those stacks, and a Music Assistant server to connect to.

**Start here:** [Frontend and apps](/frontend-and-apps/)

### You want to build your own client or player

The web interface and the apps talk to the server through its API, and so can your own client.

**You need:** a Music Assistant server to develop against.

**Start here:** [Build on the API](/api/)

### You want to understand how it works first

**You need:** some time to read. No setup.

**Start here:** [Architecture](/architecture/)

## After you send something in

Music Assistant is maintained by a small team, and most of them review in their spare time. There are more pull requests than reviewers, so a review can take a while. Small pull requests that change one thing are reviewed fastest.

Feedback and requested changes are normal, also for experienced contributors. Answer them in the same pull request or issue and keep going.

## Security problems

Found something that could put people's homes or accounts at risk? Do not open a public issue. Report it privately with **Report a vulnerability** on the [Security tab of the server repository](https://github.com/music-assistant/server/security), as the [security policy](https://github.com/music-assistant/.github/blob/main/SECURITY.md) describes.
