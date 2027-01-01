---
title: Code conventions
description: The points a review of your server change checks, with the file or name to look at for each.
sidebar:
  order: 4
---

The rule book of the server is [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md). It is written for AI assistants and holds for people too. This page lists the points a review checks most often. Several of them are also pre-commit hooks, see [Test your change](/server/test/#checks).

## Code

- **Async only.** The server is one event loop, so a blocking call stalls everything. Use an async library, or `asyncio.to_thread` for blocking work. The `check_blocking_io` hook catches known blocking calls. New to asyncio? Start with the [asyncio documentation](https://docs.python.org/3/library/asyncio.html).
- **Long loops give way.** A loop over a listing that can grow large, such as a library or a long playlist, needs `await asyncio.sleep(0)` in every round: an `await` that is answered from the cache does not let other work run. Read a whole async listing with `collect_cooperatively` from `helpers/util.py`.
- **Fast library queries.** Playback, browsing and sync share one database connection. Use indexed joins, not a query per item in a loop, and check a larger query with `EXPLAIN QUERY PLAN`. [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md#library-queries) has the details.
- **Names that explain.** A function, variable or class name says what it does or holds, so a reader does not have to guess.
- **Private methods at the bottom.** Public methods come first, private ones last; the `check_method_order` hook checks it within a class.
- **Reuse the helpers.** Look in [`music_assistant/helpers/`](https://github.com/music-assistant/server/tree/dev/music_assistant/helpers) before you write a utility. For the current time, use `utc()` or `now()` from `helpers/datetime.py`, never `datetime.now()`.

## Docstrings and comments

A docstring tells the caller what a function does and what its parameters mean, not how it works inside. Use Sphinx style with `:param:`, and start a multi-line docstring on the line after the quotes:

```python
async def get_report(self, include_log_tail: bool = False) -> dict[str, Any]:
    """
    Return a full (sanitized) diagnostics report.

    :param include_log_tail: Include the recent warning/error log excerpt.
    """
```

Write a comment only where the code is not clear on its own. Keep the comments others wrote unless they no longer hold. Docstrings and comments describe the code as it is, not what changed.

## Documentation next to the code

The `README.md` in the folder of a controller or provider explains its layout, data model and design. A change that makes it wrong or incomplete updates it in the same pull request. A new controller, or a provider whose design needs explaining, comes with one.

## Stored data

A change to a config key or a database table needs a migration, and a maintainer decides how before the work is done. [Where data lives](/architecture/data/#a-change-to-stored-data-needs-a-migration) explains the rules.

## The API schema version

A new command, a new or changed parameter, or a new field the server sends raises `API_SCHEMA_VERSION` in `music_assistant/constants.py`. A command that only the bundled frontend uses does not. The comment next to the version says when, and [The API and events](/architecture/api-and-events/#the-schema-version) explains why.

## Texts and translations

Text a user sees lives in a `strings.json`: the shared one in `music_assistant/` or the one in the folder of your provider or controller. Code refers to it by key:

- A `ConfigEntry` has no label in code. Its label and description are `config_entries.<key>.label` and `config_entries.<key>.description` in `strings.json`.
- A browse or recommendation folder sets `translation_key`, with its English name in `strings.json`.

`scripts/build_translations.py` combines every `strings.json` into `translations/en.json`, which the translators work from. The `check_config_entries` and `check_translatable_labels` hooks fail on text written in code.

When a text says the same as a shared one, reuse it instead of writing it again: set its value to `[%key:common::config_entries::password::label%]`, the key of the shared text with `::` between the parts. Translators then get nothing new to translate. Each language shows its translation of the shared text; a language without one shows a translation the key already had, or else the English text. The build fails on a reference to a text that does not exist or is itself a reference.

## Recommendation rows

A recommendation row is off by default (`enabled_by_default=False`). Turning one on for every user needs the agreement of the core team.

## The usage policy

Music Assistant streams music to your own speakers; it is not a way to download or keep copies of it. Some guards exist only for that reason and must stay: the read-rate pacing on the stream endpoints, background audio analysis only on local files, the refusal of a community provider that asks another provider for its audio, and the artist tracks listing that stays empty for a provider without an artist tracks endpoint. The [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md) and [Streaming rules](/providers/streaming-rules/) explain what a provider must and must not do.
