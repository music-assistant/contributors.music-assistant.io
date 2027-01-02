---
title: Frontend and apps
description: Find the web frontend, the mobile, desktop and Apple TV apps and the Home Assistant projects, with the stack and the contributor guide of each.
sidebar:
  label: Overview
  order: 0
---

Everything you see and tap in Music Assistant lives outside the server, in projects of its own. This page tells you what each one is, what it is built with and where its contributor guide is.

## What you can work on

### Web frontend

The interface the server serves, also used inside the desktop app. Vue 3 and TypeScript, built with Vite and pnpm; new UI uses shadcn-vue and Tailwind. Repository: [music-assistant/frontend](https://github.com/music-assistant/frontend).

**Start here:** run `pnpm install` and `pnpm dev`, open `http://localhost:3000` and connect to a server on port 8095. Before a pull request, run `pnpm lint:check`, `pnpm test:run` and `pnpm build`. A pull request that changes the UI needs screenshots or a short video. The [README](https://github.com/music-assistant/frontend/blob/main/README.md#development-guidelines) holds the development guidelines.

### Mobile app

The app for Android and iOS, maintained by community members. Kotlin Multiplatform and Compose Multiplatform. Repository: [music-assistant/mobile-app](https://github.com/music-assistant/mobile-app).

**Start here:** read the [contributing guide](https://github.com/music-assistant/mobile-app/blob/main/docs/CONTRIBUTING.md), pick an issue and ask in it before you start. You need JDK 21 and the Android SDK, and a Mac with Apple silicon and Xcode for iOS; [DEV-ENVIRONMENT.md](https://github.com/music-assistant/mobile-app/blob/main/docs/DEV-ENVIRONMENT.md) has the build and test commands.

### Desktop app

The companion app for Windows, macOS and Linux: it wraps the web frontend of your server and adds a Sendspin player, media controls and a tray icon. Tauri and Rust. Repository: [music-assistant/desktop-app](https://github.com/music-assistant/desktop-app).

**Start here:** you need Rust, Node.js and Yarn or npm, and a running Music Assistant server. Run `yarn install` and `yarn dev`, and `yarn lint` before you commit. The [contributing guide](https://github.com/music-assistant/desktop-app/blob/main/CONTRIBUTING.md) has the rest.

### Apple TV app

The app that shows what is playing, Party mode and the Music Quiz on a TV. A native tvOS app in Swift and SwiftUI. Repository: [music-assistant/tvos](https://github.com/music-assistant/tvos).

**Start here:** you need a Mac with Xcode 26 or newer, [XcodeGen](https://github.com/yonaskolb/XcodeGen) and a tvOS simulator. Run `xcodegen generate` and open `MusicAssistant.xcodeproj`. A debug build can open any screen with sample data, without a server. The [README](https://github.com/music-assistant/tvos#development) has the build and test commands.

### Home Assistant integration

The integration that connects Home Assistant to a Music Assistant server and offers its players as media players. It lives in Home Assistant's own repository, in [`homeassistant/components/music_assistant`](https://github.com/home-assistant/core/tree/dev/homeassistant/components/music_assistant), talks to the server through the [Python client](/api/), and follows the [Home Assistant contribution process](https://contributors.home-assistant.io/).

### Music Assistant app for Home Assistant

The repository [music-assistant/home-assistant-addon](https://github.com/music-assistant/home-assistant-addon) holds the apps that run the server inside Home Assistant: stable, beta, nightly and the DEV SERVER app. A server release updates the matching app automatically. The [DEV SERVER README](https://github.com/music-assistant/home-assistant-addon/blob/main/music_assistant_dev/README.md) explains how it runs a branch, a pull request or a fork.

## Where the details live

- The frontend and the apps each keep their guide in their own repository, linked above.
- The TypeScript types of the API are in [`interfaces.ts`](https://github.com/music-assistant/frontend/blob/main/src/plugins/api/interfaces.ts) in the frontend.
- [Repositories](/architecture/repositories/) shows how the projects relate.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- Report a bug in the place [Report a bug well](/without-code/report-a-bug/) names: the support repository for the web frontend, their own repository for the mobile, desktop and Apple TV apps.
- Suggest a feature in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
- For the mobile app, pick and discuss work in its [issues](https://github.com/music-assistant/mobile-app/issues).
