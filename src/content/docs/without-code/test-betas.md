---
title: Test betas
description: Run the next version of Music Assistant before it is released, try a pull request before it is merged, and report what you find.
sidebar:
  order: 1
---

Testing betas keeps bugs out of everyone else's home. This page explains what you sign up for, how to get the beta, and how to try a single change before it is merged.

## What a beta is

Every stable release goes through a beta cycle first. A stable release comes out every three months, and the beta for the next version starts right after it: once 2.8 is stable, the 2.9 beta begins. A new beta is planned every Friday, and sometimes more than one a week while a large feature is in development. Near the end of a cycle, release candidates (such as 2.9.0rc1) come out in the same channel. The documentation of the beta is at [beta.music-assistant.io](https://beta.music-assistant.io/).

## What you sign up for

- Things will break now and then. Use an installation where that is an annoyance, not a disaster.
- You can run the beta next to stable or instead of it. Each server keeps its own data, so you can stop the beta and start stable again at any time. Do not run two servers on the same host at the same time.

> [!CAUTION]
> Take a backup first. Data from a newer version can't be used by an older one, so beta data can't be carried back to stable. Removing an app also deletes its data.

## Get the beta

- **Home Assistant:** install the **Music Assistant (BETA)** app from the same Music Assistant app repository as the stable app.
- **Docker:** use the image `ghcr.io/music-assistant/server:beta` with a data folder of its own. Do not switch an existing installation between stable and beta by changing the image tag.

The [release cycle page](https://www.music-assistant.io/release/) of the user documentation has the details.

## Hear about new betas

On [Discord](https://discord.gg/kaVm8hGpne), open **Channels & Roles** (top left) and give yourself these roles:

- **beta-testers**: the team tags you when a new beta lands or a new feature in the beta needs thorough testing.
- **feedback-squad**: the team tags you when it wants feedback on a feature or a design idea.

## Try a pull request before it is merged

The development image `ghcr.io/music-assistant/server:dev` installs the server from a branch, a pull request (such as `pr-123`) or a fork that you name, and can build the web interface from a branch too. In Home Assistant, the **Music Assistant DEV SERVER** app runs the same image. It runs whatever code you name, so use it to test, not as your daily server. See [Try a branch or pull request without a development setup](/server/test/#try-a-branch-or-pull-request-without-a-development-setup).

## App betas

The mobile app is tested in public. On Android, [sign up as a tester on Google Play](https://play.google.com/apps/testing/io.music_assistant.client). On iOS, get it from [TestFlight](https://testflight.apple.com/join/AkvSDf2z).

The [Apple TV app](https://github.com/music-assistant/tvos#getting-the-app) is in beta too. Get it from [TestFlight](https://testflight.apple.com/join/s9Mev2Vu); TestFlight on the Apple TV needs tvOS 18 or newer.

## Report what you find

Report each problem on its own, with the beta version you run. [Report a bug well](/without-code/report-a-bug/) shows where each kind of bug goes.
