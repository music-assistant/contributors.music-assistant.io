---
title: Build a provider
description: Find out what a provider is, choose where yours lives, and start from a demo provider or the community provider template.
sidebar:
  label: Overview
  order: 0
---

A provider adds a music service, a kind of speaker, a source of metadata or a feature to Music Assistant. This page helps you pick the type and the place for yours, and points you to the reference.

## What you can work on

Each type has a base class in [`music_assistant/models/`](https://github.com/music-assistant/server/tree/dev/music_assistant/models) and a `type` value in its manifest.

| Type | Base class | What it adds |
|---|---|---|
| `music` | `MusicProvider` | A source of music: a streaming service, a radio directory, your own files. |
| `player` | `PlayerProvider` | A kind of player, such as Sonos, Chromecast or AirPlay. |
| `metadata` | `MetadataProvider` | Metadata the music sources leave out, such as artwork, biographies and lyrics, from an online source or local files. It does not change the original item. |
| `plugin` | `PluginProvider` | A feature that works with the core, such as scrobbling, the AirPlay Receiver, AI and speech engines, or the Home Assistant connection. |
| `audio_analysis` | `AudioAnalysisProvider` | Analysis of the audio of a track, such as beats, key or loudness. |

You can also improve an existing provider: its `manifest.json` lists its maintainers in `codeowners`.

## Where a provider lives

- **In the server**: it ships with every Music Assistant server, and the project supports it. That asks for demand, documentation, tests and a maintainer.
- **In your own repository**: administrators install it from the community catalog in the Marketplace. You release when you want, and the project does not support it.

[Building a provider](/providers/building-a-provider/) compares the two and covers the template, testing and joining the community catalog. [Setup flows](/providers/setup-flows/) covers login and pairing.

## Start here

1. Choose the place. For your own repository, start from the [community provider template](https://github.com/music-assistant/community-provider-template) (you need Docker and VS Code with Dev Containers). For the server, set it up first: see [Server](/server/).
2. Start from the demo provider of your type in `music_assistant/providers/`: `_demo_music_provider`, `_demo_player_provider`, `_demo_plugin_provider` or `_demo_audio_analysis_provider`. There is no demo for a metadata provider: start from an existing one, such as `fanarttv`.
3. Give your provider a folder with at least `__init__.py` and `manifest.json`. Options come from `get_config_entries()` in code, a login or a pairing from a setup flow.

## The rules

These are not negotiable. Read them before you start:

- the [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md), for every provider;
- the [community catalog rules](https://github.com/music-assistant/.github/blob/main/COMMUNITY_CATALOG_RULES.md), for a provider in the community catalog.

## Where the details live

The [developer guide of the server](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md) holds the reference:

- [the manifest fields](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#%EF%B8%8F-manifest-file)
- [menu actions](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#-menu-actions) on a media item
- [tools for AI assistants (MCP)](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#-tools-for-ai-assistants-mcp)
- [provider pages](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#-provider-pages)
- [the contract for player providers](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#%EF%B8%8F-building-your-own-player-provider), with more in the [players controller README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md)

[Providers](/architecture/providers/) and [Players](/architecture/players/) explain how they fit into the server.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- To show demand for a provider in the server, link a discussion in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
- For the community catalog, the [registry](https://github.com/music-assistant/community-catalog#getting-your-provider-listed) takes submissions as an issue.
