---
title: Build a provider
description: Find out what a provider is, choose where yours lives, and start from a demo provider or the community provider template.
sidebar:
  label: Overview
  order: 0
---

A provider adds a music service, a kind of speaker, a source of metadata, a way to sign in or a feature to Music Assistant. This section helps you pick the type and the place for yours, and build it.

## What you can work on

Each type has a base class in [`music_assistant/models/`](https://github.com/music-assistant/server/tree/dev/music_assistant/models) and a `type` value in its manifest.

| Type | Base class | What it adds |
|---|---|---|
| `music` | `MusicProvider` | A source of music: a streaming service, a radio directory, your own files. |
| `player` | `PlayerProvider` | A kind of player, such as Sonos, Chromecast or AirPlay. |
| `metadata` | `MetadataProvider` | Metadata the music sources leave out, such as artwork, biographies and lyrics, from an online source or local files. It does not change the original item. |
| `plugin` | `PluginProvider` | A feature that works with the core, such as scrobbling, the AirPlay Receiver, AI and speech engines, or the Home Assistant connection. |
| `audio_analysis` | `AudioAnalysisProvider` | Analysis of the audio of a track, such as beats, key or loudness. |
| `auth` | `AuthProvider` | A way to sign in to Music Assistant, such as Home Assistant or an identity provider that speaks OpenID Connect. |

You can also improve an existing provider: its `manifest.json` lists its maintainers in `codeowners`, where `@music-assistant` stands for the core maintainers.

## Where a provider lives

- **In the server**: it ships with every Music Assistant server, and the project supports it. That asks for demand, documentation, tests and a maintainer.
- **In your own repository**: administrators install it from the community catalog in the Marketplace. You release when you want, and the project does not support it. The catalog takes every type except `auth`.

[Building a provider](/providers/building-a-provider/) compares the two and covers the template, testing and joining the community catalog.

## Start here

1. Choose the place. For your own repository, start from the [community provider template](https://github.com/music-assistant/community-provider-template) (you need Docker and VS Code with Dev Containers). For the server, set it up first: see [Server](/server/).
2. Read the page of your type: [music provider](/providers/music-provider/), [player provider](/providers/player-provider/), or [metadata, plugin, audio analysis and auth providers](/providers/other-providers/). Each names the provider to start from: a demo provider, or for metadata an existing provider.
3. Give your provider a folder with at least `__init__.py` and a [manifest](/providers/manifest/). Options come from `get_config_entries()` in code, a login or a pairing from a [setup flow](/providers/setup-flows/).

## The rules

These are not negotiable. Read them before you start:

- the [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md), for every provider, and the [rules for providers that stream](/providers/streaming-rules/) that follow from it;
- the [community catalog rules](https://github.com/music-assistant/.github/blob/main/COMMUNITY_CATALOG_RULES.md), for a provider in the community catalog.

## Where the details live

- [The manifest](/providers/manifest/): every field of `manifest.json`.
- [Setup flows](/providers/setup-flows/): login, pairing and options.
- [Cache and throttle your requests](/providers/caching-and-throttling/): `use_cache` and the throttler, for a provider that talks to an online service.
- [Menu actions](/providers/menu-actions/), [tools for AI assistants](/providers/mcp-tools/), [provider pages](/providers/pages/), [visualizers](/providers/visualizers/) and [troubleshooter problems](/providers/troubleshooter-problems/): what a provider can add to the app and to AI assistants.
- The contract for player providers: [What a Provider Has to Do](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md#what-a-provider-has-to-do) in the players README.

[Providers](/architecture/providers/) and [Players](/architecture/players/) explain how they fit into the server.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- To show demand for a provider in the server, link a discussion in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
- For the community catalog, the [registry](https://github.com/music-assistant/community-catalog#getting-your-provider-listed) takes submissions as an issue.
