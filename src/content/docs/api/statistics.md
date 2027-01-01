---
title: Statistics API
description: What the statistics commands of the Music Assistant API return, how periods and time zones work, and the details of each result.
sidebar:
  order: 2
---

The `statistics/*` commands return listening statistics built from the play history. The commands that read statistics need the `library.read` scope, the commands for [hidden tracks](#hidden-tracks) `library.write`. Every command is about the authenticated user, unless you ask for [other users](#other-users).

Schema version 99 does not guarantee that the statistics commands are available. Schema version 100 does not guarantee all the result details described on this page. The commands and some result changes did not have a dedicated schema version bump. A server with schema version 101 or newer has all the commands and result details described here that are not marked 2.12. The optional arguments for [other users](#other-users) require schema version 103 or newer.

What is marked 2.12 needs Music Assistant 2.12 or newer. It did not get a schema version bump of its own either. A server with schema version 151 or newer has all of it, except that 151 does not guarantee the commands for [hidden tracks](#hidden-tracks). A server without a command answers with the error `InvalidCommand`.

## Commands

| Command | Returns |
|---|---|
| `statistics/play_history` | `list[ItemMapping]`, most recent first |
| `statistics/top_items` | `list[TopItemResult]` |
| `statistics/genre_distribution` | `list[DistributionItem]` |
| `statistics/decade_distribution` | `list[DistributionItem]` |
| `statistics/play_count` | `int` |
| `statistics/plays_over_time` | `list[TimeSeriesPoint]` |
| `statistics/listening_activity` | `list[HeatmapPoint]` |
| `statistics/listening_time` | `list[ListeningTimeItem]` |
| `statistics/listening_time_over_time` (2.12) | `list[TimeSeriesPoint]` |
| `statistics/listening_time_activity` (2.12) | `list[HeatmapPoint]` |
| `statistics/seasonal_wrap` (2.12) | `SeasonalWrap` or `null` |
| `statistics/hide_track`, `statistics/show_track` (2.12) | nothing |
| `statistics/list_hidden_tracks` (2.12) | a list of objects with an `item` and `hidden_at` |

The result models live in [`music_assistant_models.statistics`](https://github.com/music-assistant/models/blob/main/music_assistant_models/statistics.py).
The command docstrings in the server describe every parameter.

```python
from music_assistant_models.enums import MediaType

top_artists = await client.send_command(
    "statistics/top_items",
    media_type=MediaType.ARTIST,
    period="month",
    limit=10,
    timezone="Europe/Berlin",
)
for entry in top_artists:
    print(entry["item"]["name"], entry["play_count"])
```

## Periods and time zones

Most commands take a `period`:

| Period | Covers |
|---|---|
| `today` | Since local midnight |
| `week` | The last 7 days |
| `month` | The last 30 days |
| `year` | The last 365 days |
| `all_time` | Everything |

Pass the user's IANA `timezone` (for example `Europe/Berlin`). It sets where `today` starts and how plays fall into hours, days and weeks. It defaults to `UTC`, so a client that leaves it out shows buckets that are shifted for most users. An unknown period or time zone fails with `InvalidDataError`.

`limit` is capped at 500 on `play_history`, `top_items`, `genre_distribution`, `decade_distribution` and `listening_time`. A `limit` below 1 fails with `InvalidDataError`.

## Other users

Every command except `statistics/play_history`, `statistics/seasonal_wrap` and those for hidden tracks takes `users`, a list of user ids or usernames, and `all_users`, to combine the plays of several users. Asking for someone else's plays needs the `users.impersonate` scope and fails with `InsufficientPermissions` without it. Both arguments require API schema version 103 or newer.

## Hidden tracks

On 2.12, a user can leave a track out of their own statistics with `statistics/hide_track`, and take that back with `statistics/show_track`. Its plays then do not count in any statistic, also when they are combined with those of other users. `play_history` still lists them.

## Result details

- **Items** in `play_history` and `top_items` are `ItemMapping` references. Their `available` flag reflects known library and provider availability, but does not guarantee that the item can still be played. History can outlive the library.
- **Albums and artists** count the plays of their tracks: `play_count` and `top_items` count the album's tracks for an album and the tracks an artist is credited on for an artist.
- **`plays_over_time`** returns a complete series, oldest first. Every bucket from the start of the period (or the first play, for `all_time`) through the current one is included, with `0` for buckets without plays. It returns an empty list when the period holds no plays at all. The `timestamp` format depends on `granularity`:

    | Granularity | Timestamp |
    |---|---|
    | `hour` | `2026-10-29 14:00:00` |
    | `day` | `2026-10-29` |
    | `week` | `2026-10-26`, the Monday the week starts on |
    | `month` | `2026-10` |

- **`listening_activity`** returns one `HeatmapPoint` per hour of day (`0`-`23`) and weekday (`0` is Monday) that has plays. Missing cells mean no plays.
- **`listening_time`** sums the durations of completed plays of tracks, in minutes. On 2.11 only library tracks count; on 2.12 a track outside the library with a known length counts for its artist too. With `group_by="artist"` each result carries the artist in `item`, so two artists with the same name stay separate. With `group_by="genre"`, `item` is `null`. On 2.12 you can also group by `audiobook`, `podcast`, `radio`, `author` or `narrator`, which sums the measured listening time and carries the item in `item`.
- **`listening_time_over_time`** returns a complete series like `plays_over_time`, with the seconds listened to audiobooks and podcasts as `value`. Pass `media_type` for one of the two.
- **`listening_time_activity`** returns cells like `listening_activity`, with the seconds listened as `value`: tracks, audiobooks, podcasts and radio together.
- **`seasonal_wrap`** returns the recap of the last finished season of three months, starting in December, March, June or September. It is `null` for a season before December 2026 or with fewer than 50 completed track plays.
- **Genre and decade** results only count library tracks with a known genre or album year.
