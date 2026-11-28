---
title: Server
description: Set up the Music Assistant server on your machine, run it and its tests, and find the guide for each part of the code.
sidebar:
  label: Overview
  order: 0
---

The server is the Python core of Music Assistant, in [music-assistant/server](https://github.com/music-assistant/server). This page gets it running on your machine and points you to the part you want to change.

## What you can work on

- **Controllers**: players, queues, the library, metadata, the webserver and more, in `music_assistant/controllers/`.
- **Providers**: in `music_assistant/providers/`, see [Build a provider](/providers/).
- **The stream engine**: audio from source to player, in `music_assistant/controllers/streams/`.
- **The API**: the commands and events every client uses, see [Build on the API](/api/).
- **Tests and tooling**: `tests/`, the player scenario tests and the performance benchmark.

## Start here

**You need:** macOS or Linux (on Windows, use WSL2), Python 3.14 or newer, ffmpeg 8.0 or newer on your path, and [uv](https://docs.astral.sh/uv/getting-started/installation/). The exact Python version the project uses is in `.python-version` at the root of the repository.

1. Fork the repository and clone your fork.
2. From the root of the repository, run `scripts/setup.sh`. It creates `.venv`, installs the dependencies and the pre-commit hooks. Run it again after each pull.
3. Activate the environment with `source .venv/bin/activate`, or select `.venv` as the Python interpreter in VS Code.
4. Start the server with `python -m music_assistant --log-level debug`, or press F5 in VS Code. Open `http://localhost:8095` for the web interface. The server keeps its data, log and database in `~/.musicassistant/`.
5. Run the tests with `pytest` (add `-n auto --dist loadfile` to run them in parallel) and the checks with `pre-commit run --all-files`.
6. Open a pull request against the `dev` branch and fill in the template. Tick one type of change: it sets the label the release notes use. If you used AI tools, the [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) applies.

A good first change is small and stays in one place: a fix in a provider you use, with a test under `tests/` that shows it works. [Your first contribution](/start/first-contribution/) walks you through the steps.

Bot-MArley, the review bot of the maintainers, reviews a ready pull request within about an hour. A change outside a single provider also needs a maintainer, which takes longer.

## Where the details live

- [DEVELOPMENT.md](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md): the prerequisites and setup, [the development image](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#trying-a-branch-or-your-own-provider-in-docker) that runs a branch or a pull request in Docker, and [running a provider from another folder](https://github.com/music-assistant/server/blob/dev/DEVELOPMENT.md#running-a-provider-from-a-folder-outside-the-server).
- [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md): the code style, the docstring format and the rules for stored data and branches. It is written for AI assistants and holds for people too.
- The `README.md` next to the code of a controller, in the [controllers folder](https://github.com/music-assistant/server/tree/dev/music_assistant/controllers).
- [tests/scenarios/README.md](https://github.com/music-assistant/server/blob/dev/tests/scenarios/README.md): the player scenario tests.
- [scripts/perf/README.md](https://github.com/music-assistant/server/blob/dev/scripts/perf/README.md): the performance benchmark.
- [Architecture](/architecture/) and [Inside the server](/architecture/server/): how the parts fit together.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- Report bugs in the [support repository](https://github.com/music-assistant/support/issues). The server repository is for code and pull requests.
- Suggest a feature in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
- Discuss a change on its pull request.
