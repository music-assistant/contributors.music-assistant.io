---
title: Contribute with AI tools
description: Use an AI assistant within the AI policy, and give it the project files that help it do good work.
sidebar:
  order: 3
---

You can use AI tools to write code and documentation for Music Assistant. This page says what the AI policy asks of you, and what the project gives your assistant to work with.

## The AI policy

The [AI policy](https://github.com/music-assistant/.github/blob/main/AI_POLICY.md) of the Open Home Foundation applies to every repository.

- **Allowed:** AI tools to write code and documentation, to improve the grammar and clarity of what you write, and to translate your comments.
- **You stay responsible:** review and understand every change before you submit it, and be able to explain each one. Check a description the assistant wrote for technical accuracy.
- **Your own words:** answer questions from maintainers yourself, not with generated text. To share something an assistant said, put it in a quote block, say it comes from AI, and add your own comment.
- **Closed:** pull requests and issues created by autonomous agents, contributions that bypass the issue or pull request templates, and pull requests that look like unreviewed AI output. Unreviewed AI comments may be hidden. Repeated violations can get you blocked from contributing to Open Home Foundation projects.

## What the project gives your assistant

- **`AGENTS.md`**: the rules for code in a repository, written for AI assistants and valid for people too. The [server's AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md) (also as `CLAUDE.md`) holds the code style, the usage policy rules, migrations and branches. The [community provider template](https://github.com/music-assistant/community-provider-template/blob/main/AGENTS.md) has one too. The [frontend](https://github.com/music-assistant/frontend/blob/main/CLAUDE.md) and the [mobile app](https://github.com/music-assistant/mobile-app/blob/main/CLAUDE.md) have a `CLAUDE.md`.
- **A `README.md` next to the code**: how a controller or provider works and why. Most controllers in the [controllers folder](https://github.com/music-assistant/server/tree/dev/music_assistant/controllers) have one, and so do several providers.
- **The demo providers**: annotated templates for a [music provider](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_music_provider), a [player provider](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_player_provider), a [plugin](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_plugin_provider) and an [audio analysis provider](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_audio_analysis_provider).
- **The `review-pr` skill**: a skill for Claude Code in the server, in [`.claude/skills/review-pr/`](https://github.com/music-assistant/server/tree/dev/.claude/skills/review-pr). It reviews a pull request and reports its findings in your console, without posting anything on GitHub.
- **The review standards**: [`.github/copilot-instructions.md`](https://github.com/music-assistant/server/blob/dev/.github/copilot-instructions.md) says what an AI review of a server pull request flags, and how severe each finding is.
- **The shared memory**: rules the maintainers decided and notes on how the code behaves, [published for AI agents](https://music-assistant.github.io/ai-agents/index.md). Its [skill](https://music-assistant.github.io/ai-agents/skill/SKILL.md) has your assistant read the entries that fit your task.
- **This site**: `/llms.txt` points an assistant to the whole site as plain text (`/llms-full.txt`, or the shorter `/llms-small.txt`), and [Architecture](/architecture/) explains how the parts fit together.

## What you do yourself

1. Have the assistant read `AGENTS.md` and the `README.md` of the part it changes.
2. Run the checks: on the server, `pre-commit run --all-files` and `pytest`, see [Test your change](/server/test/).
3. Test the change on your own setup, with your own speaker or music service. For code that talks to a device, say in the pull request which real device you tested it on.
4. Write the pull request description and your answers to reviews in your own words.
5. Never let the assistant remove the guards the server's `AGENTS.md` names under [Usage policy](https://github.com/music-assistant/server/blob/dev/AGENTS.md#usage-policy): the readrate pacing on the stream endpoints, the filesystem-only restriction on background audio analysis, the refusal of a community provider that asks another provider for its audio, and the empty artist tracks listing for a provider without an artist tracks endpoint. They look removable, and they are not.
6. Never let it change stored data, such as a config entry or a database row, without a migration. [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md#data-changes-need-migrations) says why.

[Pull requests and reviews](/start/pull-requests/) covers the rest of the way to a merge.
