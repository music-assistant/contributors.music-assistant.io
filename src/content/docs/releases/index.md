---
title: Releases
description: Learn how a merged pull request reaches users, how often each channel is released, and how release notes and backports work.
sidebar:
  label: Overview
  order: 0
---

This page tells you when a merged pull request reaches users, and what your pull request needs for good release notes and a backport.

## The channels

| Channel | Built from | How often | Image tag |
|---|---|---|---|
| Nightly | `dev` | Every night, when at least two commits landed since the last one (a merged pull request is one commit) | `nightly` |
| Beta | `dev` | Planned every Friday, sometimes more often | `beta` |
| Stable | `stable`, a new minor version from `rc` | A new minor version every three months, after a beta cycle | `stable`, `latest`, `X.Y`, `X` |
| Development image | a branch, pull request or fork you choose | Rebuilt on each new nightly | `dev` |

The images are at `ghcr.io/music-assistant/server`, and Home Assistant has a Music Assistant app for each channel. A release candidate (RC) of a stable version goes to the beta channel. It is built from the `rc` branch, which the team moves to a commit of `dev`, and the new minor version is the same commit as its last release candidate. A stable patch release comes out when there are fixes that should not wait, in practice about once a week and most often on a Friday. The development image is for testing, see [Try a branch or pull request without a development setup](/server/test/#try-a-branch-or-pull-request-without-a-development-setup).

## From pull request to users

1. Your pull request merges into `dev`.
2. The next nightly carries it.
3. The next beta carries it to beta testers. The beta of a minor version starts when the stable version before it is out.
4. The stable release that ends that beta cycle carries it to everyone.

The frontend ships with the server: the server pins a frontend release, and a server release includes it. The release notes of the server also take in the notes of the pull requests that update the pinned frontend.

## Release notes

The release notes are built from the titles and labels of the merged pull requests: each title is one line, and its label picks the section.

- Write the title for users: it says what changes for them, not how the code changed.
- In the pull request template, tick exactly one type of change. That sets the label.
- Tick **Worth a mention in the release blog post** too when users would want to read about the change there. That adds the `noteworthy-change` label.

## Backports to stable

A bugfix that also affects the stable release can be backported. Ask for it in your pull request: a maintainer adds the `backport-to-stable` label, and once the pull request merges into `dev`, the fix is cherry-picked onto the `stable` branch. The frontend uses the same label in its own repository, see its [README](https://github.com/music-assistant/frontend/blob/main/README.md#stable-releases).

## Where the details live

- [RELEASE_WORKFLOW_GUIDE.md](https://github.com/music-assistant/server/blob/dev/.github/workflows/RELEASE_WORKFLOW_GUIDE.md): channels, version formats and publishing.
- [RELEASE_NOTES_GENERATION.md](https://github.com/music-assistant/server/blob/dev/.github/workflows/RELEASE_NOTES_GENERATION.md) and [release-notes-config.yml](https://github.com/music-assistant/server/blob/dev/.github/release-notes-config.yml): how the notes are made.
- [The pull request template](https://github.com/music-assistant/server/blob/dev/.github/PULL_REQUEST_TEMPLATE.md) and [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md) (section "Branching and PRs").

To help before a release reaches everyone, see [Test betas](/without-code/test-betas/).

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- Report a problem in a beta or a nightly in the [support repository](https://github.com/music-assistant/support/issues).
