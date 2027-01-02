---
title: The repositories
description: Which Music Assistant repository holds what, and how the server, models, frontend and clients depend on each other.
sidebar:
  order: 1
---

Music Assistant is spread over a set of repositories in the [music-assistant](https://github.com/music-assistant) organization on GitHub. This page helps you find the one your change belongs in and see what else it touches.

## How they depend on each other

```mermaid
flowchart LR
  MODELS["models<br/>music_assistant_models"]
  SERVER["server"]
  FRONT["frontend"]
  CLIENT["client<br/>music-assistant-client"]
  HACORE["Home Assistant integration<br/>home-assistant/core"]
  APPS["mobile-app, desktop-app<br/>and tvos"]
  TEMPLATE["community-provider-template"]
  CATALOG["community-catalog"]
  LIBS["Libraries<br/>aiosonos, aioslimproto, airplay-cli ..."]
  MODELS -->|"pinned"| SERVER
  MODELS -->|"pinned"| CLIENT
  FRONT -->|"bundled in every release"| SERVER
  LIBS -->|"used by providers"| SERVER
  CLIENT --> HACORE
  HACORE -->|"API"| SERVER
  APPS -->|"API"| SERVER
  TEMPLATE -->|"starts a provider for"| CATALOG
  CATALOG -->|"index the server reads"| SERVER
```

### How to read this

An arrow points from the repository that is used to the one that uses it. The server sits in the middle.

- **models** holds the data classes and enums the server and its Python clients share, such as media items, `EventType` and `ProviderFeature`. The server pins one exact version in its `pyproject.toml`, and the client does the same. A change to a shared model is made in models first, released, and then picked up by bumping the pin.
- **frontend** is built into a Python wheel that the server pins in its `pyproject.toml` and serves itself. It ships in lockstep with the server, so the two always match.
- **client** is the Python client library. The Home Assistant integration, which lives in [home-assistant/core](https://github.com/home-assistant/core/tree/dev/homeassistant/components/music_assistant), uses it to talk to the server. Clients that are not bundled with the server check the API schema version, see [The API and events](/architecture/api-and-events/).
- **community-catalog** is the registry of community providers. The server reads its index to decide which community providers it may install and load. **community-provider-template** is the starting point for such a provider.
- Some providers depend on libraries the project maintains, such as **aiosonos** (Sonos) and **aioslimproto** (Squeezebox). The AirPlay provider runs the `cliairplay` binary that **airplay-cli** builds.
- **proxy** is a service the Open Home Foundation hosts. Servers send shared catalog and metadata lookups through it, so the answers are cached once for everyone and the app-level API keys stay out of the server.

## The repositories

| Repository | What it holds | Language |
|---|---|---|
| [server](https://github.com/music-assistant/server) | The server: core controllers, providers, the API | Python |
| [models](https://github.com/music-assistant/models) | Data models shared by the server and the Python client | Python |
| [frontend](https://github.com/music-assistant/frontend) | The web interface (Vue 3), bundled with every server release | TypeScript |
| [client](https://github.com/music-assistant/client) | Python client for the server API | Python |
| [mobile-app](https://github.com/music-assistant/mobile-app) | The official app for Android and iOS (Kotlin Multiplatform) | Kotlin |
| [desktop-app](https://github.com/music-assistant/desktop-app) | The official desktop companion app | Rust |
| [tvos](https://github.com/music-assistant/tvos) | The app that shows Music Assistant screens on an Apple TV | Swift |
| [home-assistant-addon](https://github.com/music-assistant/home-assistant-addon) | The Music Assistant app for Home Assistant | Dockerfile |
| [community-catalog](https://github.com/music-assistant/community-catalog) | The registry of community providers and the index every server reads | Python |
| [community-provider-template](https://github.com/music-assistant/community-provider-template) | Template for a community provider in its own repository | Python |
| [unmaintained-providers](https://github.com/music-assistant/unmaintained-providers) | Community providers without an active maintainer, open to be taken over | Python |
| [music-assistant.io](https://github.com/music-assistant/music-assistant.io) | The user documentation | Astro |
| [contributors.music-assistant.io](https://github.com/music-assistant/contributors.music-assistant.io) | This documentation for contributors | Astro |
| [support](https://github.com/music-assistant/support) | Issue tracker and discussions | - |
| [end-to-end-test-lab](https://github.com/music-assistant/end-to-end-test-lab) | Runs a server version against virtual and bench players and reports pass or fail | Python |
| [aiosonos](https://github.com/music-assistant/aiosonos) | Async library to talk to Sonos devices | Python |
| [aioslimproto](https://github.com/music-assistant/aioslimproto) | Async SLIMProto implementation for Squeezebox players | Python |
| [airplay-cli](https://github.com/music-assistant/airplay-cli) | Command-line binary for streaming to AirPlay 1 and AirPlay 2 devices | C |
| [signaling-server](https://github.com/music-assistant/signaling-server) | Signaling server for remote connections to a server | TypeScript |
| [app.music-assistant.io](https://github.com/music-assistant/app.music-assistant.io) | The web app for remote access: it connects to a server and opens the frontend that fits it | TypeScript |
| [proxy](https://github.com/music-assistant/proxy) | The shared caching proxy for catalog and metadata lookups | TypeScript |
| [.github](https://github.com/music-assistant/.github) | Policies shared by all repositories, such as the usage policy | - |

The organization has more repositories, such as other libraries a single provider uses. The table lists the ones you are most likely to meet.

## Read deeper

- [pyproject.toml of the server](https://github.com/music-assistant/server/blob/dev/pyproject.toml): the pinned models and frontend versions.
- [Inside the server](/architecture/server/)
- [The API and events](/architecture/api-and-events/)
- [Frontend and apps](/frontend-and-apps/)
