---
title: Server
description: Set up the Music Assistant server on your machine, run it and its tests, and find the guide for each part of the code.
sidebar:
  label: Overview
  order: 0
---

The server is the Python core of Music Assistant, in [music-assistant/server](https://github.com/music-assistant/server). This section gets it running on your machine and points you to the part you want to change.

## What you can work on

- **Controllers**: players, queues, the library, metadata, the webserver and more, in `music_assistant/controllers/`.
- **Providers**: in `music_assistant/providers/`, see [Build a provider](/providers/).
- **The stream engine**: audio from source to player, in `music_assistant/controllers/streams/`.
- **The API**: the commands and events every client uses, see [Build on the API](/api/).
- **Tests and tooling**: `tests/`, the player scenario tests and the performance benchmark.

## Start here

**You need:** macOS or Linux (on Windows, use [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install)), Python 3.14 or newer, ffmpeg 8.0 or newer, and uv.

1. [Set up your environment](/server/set-up/): fork, clone and run `scripts/setup.sh`.
2. [Run and debug](/server/run-and-debug/): start the server with a data folder of its own and open `http://localhost:8095`.
3. [Test your change](/server/test/): run `pytest` and `pre-commit run --all-files`, and test on a real device where your change talks to one. A change to playback, a queue or a player can also go through the [end-to-end test lab](/server/test/#end-to-end-test-lab).
4. Read [Code conventions](/server/conventions/) before you ask for a review.
5. Open a pull request against the `dev` branch and fill in the template. Tick one type of change: it sets the label the release notes use. If you used AI tools, the [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) applies.

A good first change is small and stays in one place: a fix in a provider you use, with a test under `tests/` that shows it works. [Your first contribution](/start/first-contribution/) walks you through the steps.

Bot-MArley, the review bot of the maintainers, reviews a ready pull request within about an hour. A change outside a single provider also needs a maintainer, which takes longer.

## Where the details live

- [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md): the rule book for code style, stored data and branches. It is written for AI assistants and holds for people too.
- The `README.md` next to the code of a controller, in the [controllers folder](https://github.com/music-assistant/server/tree/dev/music_assistant/controllers), and of some providers.
- [Architecture](/architecture/) and [Inside the server](/architecture/server/): how the parts fit together.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- Report bugs in the [support repository](https://github.com/music-assistant/support/issues). The server repository is for code and pull requests.
- Suggest a feature in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
- Discuss a change on its pull request.
