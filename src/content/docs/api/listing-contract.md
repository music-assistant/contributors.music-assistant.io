---
title: Listing contract
description: How a client sorts, filters and pages the listing commands of the Music Assistant API.
sidebar:
  order: 1
---

Music Assistant listing commands share a contract for sorting, filtering and paging. The server
is authoritative for which sort fields each listing supports; clients should discover those
options instead of assuming that every listing offers the same fields.

The contract ships with server 2.11. Older servers do not have `music/sort_options` or the typed
sort arguments. The Python client checks the minimum API schema for each argument and raises
`InvalidServerVersion` when the server is too old.

## Discover sort options

Call `music/sort_options` with a `ListingType`. The response is a list of `SortOptionInfo` values;
the default option is first. Each option identifies its `SortField`, whether direction is
supported, and its default direction when applicable.

```python
from music_assistant_models.enums import ListingType, SortDirection, SortField

options = await client.music.get_sort_options(ListingType.LIBRARY_TRACKS)
by_name = next((o for o in options if o.field == SortField.NAME), options[0])
tracks = await client.music.get_library_tracks(
    limit=100,
    offset=0,
    sort_field=by_name.field,
    sort_direction=SortDirection.ASC if by_name.supports_direction else None,
)
```

Typed sorting is available on library listings and supported detail listings, including album,
artist, genre, playlist and podcast contents, browse results, similar tracks and media versions.
Pass `sort_direction` only when the selected option supports it; the server ignores it otherwise.
Omit either sort argument to use the listing's default. A `sort_field` the listing does not offer
fails with `InvalidDataError`.

## Pagination and filtering

Listing methods accept `limit` and `offset` where paging is supported. `search` and listing-specific
filters can be combined with paging and sorting. In particular, `music/playlists/playlist_tracks`
and `music/podcasts/podcast_episodes` return one page as a list, with a default limit of 500 and an
offset of 0. Request subsequent pages by advancing `offset`; these commands no longer produce
chunked results.

The Python client exposes these as ordinary list-returning methods:

```python
page_size = 100
offset = 0
while page := await client.music.get_podcast_episodes(
    podcast_id,
    provider,
    limit=page_size,
    offset=offset,
):
    process(page)
    offset += len(page)
```

## Random ordering

For listings that offer `SortField.RANDOM`, pass the same integer `random_seed` on every page in a
single listing load. This keeps the order stable while paging. Use a new seed to request a new
random order. A seed does not freeze the underlying data, and the server remains authoritative for
whether a listing offers random sorting. `random_seed` requires API schema 98; the Python client
checks this minimum when the argument is set.

```python
seed = 4217
first_page = await client.music.get_library_tracks(
    limit=100,
    offset=0,
    sort_field=SortField.RANDOM,
    random_seed=seed,
)
second_page = await client.music.get_library_tracks(
    limit=100,
    offset=100,
    sort_field=SortField.RANDOM,
    random_seed=seed,
)
```

- Seed `0` is a seed like any other. Without a seed, every request draws a new order.
- Library listings also take the seed for `SortField.RANDOM_PLAY_COUNT`, which sorts on play count
  first and shuffles the items with the same count.
- The seed does nothing for other sort fields.
- Provider methods take no seed: the server searches, sorts and pages their listings itself.

## Playback sorting

`player_queues/play_media` accepts `sort_field` and `sort_direction` to order album or playlist
tracks before applying `start_item`. Use the same sort field offered by the corresponding listing;
any other field fails with `InvalidDataError`.
The deprecated `sort_by` string is retained for older clients only.

## Migration

- Replace `order_by` with `sort_field` and, where supported, `sort_direction`.
- Replace playback `sort_by` with `sort_field` and `sort_direction`.
- Replace chunked playlist-track and podcast-episode consumption with repeated paged calls using
  `limit` and `offset`; each response is a list containing at most one page.
- Discover supported fields with `music/sort_options` instead of hard-coding a sort list.
