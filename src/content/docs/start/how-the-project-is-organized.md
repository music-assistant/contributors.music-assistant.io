---
title: How the project is organized
description: Who is behind Music Assistant, the roles you can take on and how you grow into them, and how the project decides what gets built.
sidebar:
  order: 4
---

This page shows who is behind Music Assistant, which roles you can take on, and how the project decides what gets built.

## Who is behind it

- **The Open Home Foundation** owns Music Assistant and oversees its development, as it does for Home Assistant and ESPHome. It is a non-profit foundation in Switzerland, funded by commercial partners and donations. See its [projects](https://www.openhomefoundation.org/projects/) and [structure](https://www.openhomefoundation.org/structure/).
- **The core maintainers** lead the project. They are the core team on the [home page of the user documentation](https://www.music-assistant.io/#community). Some of them work for the Open Home Foundation.
- **Contributors from the community** maintain many of the providers in the server. They, and the other core maintainers, contribute in their own time.

## The roles

- **Helper:** you test betas, report bugs, answer questions, translate, write documentation or suggest features. Anyone can start, see [Help without code](/without-code/).
- **beta-testers and feedback-squad:** two roles you give yourself on [Discord](https://discord.gg/kaVm8hGpne) under **Channels & Roles**. The team tags **beta-testers** when a new beta lands or needs testing, and **feedback-squad** when it wants opinions on a feature or a design.
- **Moderator:** you keep Discord, the discussions and the issue tracker in order. The team invites people who have been helping others for a while.
- **Contributor:** you open pull requests. You need a GitHub account, and the [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) applies. See [Pull requests and reviews](/start/pull-requests/).
- **Provider maintainer:** you maintain a provider as its codeowner. Your GitHub handle is in the `codeowners` of its `manifest.json`. A provider that lists `@music-assistant` is maintained by the core maintainers.
- **Core maintainer:** you approve and merge what the review bot and codeowners cannot, such as a new provider or a change outside one provider. You add the `backport-to-stable` label and have the final say in a review.

## Become a maintainer

You become the maintainer of a provider at your own request, or because the team asks you:

- **Add a provider to the server.** You are listed in its `codeowners` and maintain it. [Build a provider](/providers/) says what that asks.
- **Join an existing provider.** Open a pull request that adds you to its `codeowners` and ask the current codeowners in it. A core maintainer approves once they agree, or when they do not answer.
- **Take over a provider without a maintainer.** While the provider is still in the server, say so on its "is looking for a maintainer" issue in the [server repository](https://github.com/music-assistant/server/issues?q=is%3Aissue%20is%3Aopen%20in%3Atitle%20%22is%20looking%20for%20a%20maintainer%22) and open a pull request that adds you to its `codeowners`. A provider that has already moved lives in [unmaintained-providers](https://github.com/music-assistant/unmaintained-providers). Open an issue there for the one you want; you then release it from a repository of your own through the community catalog.

You become a core maintainer by invitation of the core maintainers, after a track record of good pull requests, reviews or care for a provider.

## Maintain a provider

As a codeowner, you:

- follow up on bug reports, and on changes in the service, the device or the server;
- fix your provider when a change in Music Assistant breaks it. A pull request that changes a provider base class updates every provider, so this is about what that pass misses.

The project's bots use `codeowners`:

- **New issues:** when a new issue in the [support repository](https://github.com/music-assistant/support/issues) is about a bug in one provider, Bot-MArley answers it first and mentions that provider's codeowners when they should look at it. `@music-assistant` is never mentioned.
- **Pull requests:** Bot-MArley mentions you on a pull request that changes your provider.
- **Merging:** for a pull request into `dev` that only changes your provider's folders, you put it in the merge queue yourself with `@Bot-MArley merge`, whoever opened it. [Pull requests and reviews](/start/pull-requests/) has the details.

To take bug reports somewhere other than the support repository, set `support_url` in the [manifest](/providers/manifest/). You can also move your provider out of the server to a repository of your own, and release it through the community catalog when you want, see [Building a provider](/providers/building-a-provider/).

To step back, say so on Discord. When others maintain the provider with you, a pull request that removes you from `codeowners` is enough.

## A provider without a maintainer

When a provider in the server is left without a maintainer, the team looks for a new one:

1. The team opens an issue in the server repository that says the provider "is looking for a maintainer".
2. When nobody comes forward, the team sets the `stage` in the provider's manifest to `unmaintained`. The app then marks the provider as unmaintained. The manifest keeps its last code owners.
3. Twelve weeks later the team moves the provider to [unmaintained-providers](https://github.com/music-assistant/unmaintained-providers). There it is released through the community catalog and keeps getting fixes, but no new features.

The issue [Unmaintained providers and when they move](https://github.com/music-assistant/server/issues?q=is%3Aissue%20is%3Aopen%20in%3Atitle%20%22Unmaintained%20providers%20and%20when%20they%20move%22) in the server repository lists these providers with the date each one moves.

You can take over such a provider at any point, see [Become a maintainer](#become-a-maintainer). Before the move, your pull request also sets the `stage` back.

## How the project decides what gets built

The [project board](https://github.com/orgs/music-assistant/projects/2) holds all the work that gets done: what comes from the roadmap, technical upkeep, and features, which come from the feature requests. The team decides what goes on it and in which order.

- **Feature requests** are discussions in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas). The team sets priorities by the votes on the opening post of each request, and the use cases show what people need, see [Suggest a feature](/without-code/feature-requests/). A feature that a contributor builds is weighed the same way.
- **Polls** in [Feature polls](https://github.com/orgs/music-assistant/discussions/categories/feature-polls) ask which music services and players to support next.
- **The items on the board** are issues in the [backlog repository](https://github.com/music-assistant/backlog), which the team opens. Do not open issues there yourself.

| Status | Meaning |
|---|---|
| Triage | To be discussed |
| Later | Wanted, priority not set |
| Next | Ready for the current or next iteration |
| In progress | Being worked on |
| Done | Completed, in the current or next release |

Epics are larger topics that run for a longer time, with [a view of their own](https://github.com/orgs/music-assistant/projects/2/views/6). Most are split into sub-issues, and several link a technical plan in [`docs/plans`](https://github.com/music-assistant/backlog/tree/main/docs/plans) of the backlog repository.

## Where you can help steer

- Vote on feature requests and add your use case.
- Give yourself the **feedback-squad** role.
- Pick up an issue labeled [help wanted](https://github.com/music-assistant/backlog/issues?q=is%3Aopen%20label%3A%22help%20wanted%22): comment in the issue that you pick it up. A note in the developers channel on Discord helps too.
- Follow [Announcements](https://github.com/orgs/music-assistant/discussions/categories/announcements) for updates from the maintainers.
