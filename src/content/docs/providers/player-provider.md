---
title: Build a player provider
description: Write a provider that reaches a kind of speaker, and find the contract it has to keep with the player controller.
sidebar:
  order: 4
---

A player provider reaches a kind of speaker, such as Sonos, Chromecast or AirPlay. It does not own players: the player controller does. [Players](/architecture/players/) explains how one device reached in several ways becomes one player.

Start from [`_demo_player_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_player_provider): `provider.py` holds the provider, `player.py` the protocol of one device.

## Protocols, not players

- For each device it reaches, your provider builds a subclass of [`PlayerProtocol`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/player_protocol.py) and calls `await mass.players.register(protocol)`.
- The controller finds or creates the `Player` of that device and attaches your protocol to it, which can be after `register` returns: `on_attach()` tells you when. The protocol then finds its player as `self.player`.
- When the device goes away, call `mass.players.unregister(protocol_id)`. When your provider forgets the device, call `mass.players.remove_protocol(protocol_id)`.
- Features of the provider itself, such as `CREATE_GROUP_PLAYER`, go to the constructor as a set, as for any provider.

## What a protocol reports

A protocol reports what its device is and does through its `_attr_*` values, or by overriding the matching properties:

- `_attr_role`: what the protocol is for the device (`ProtocolRole`: `NATIVE`, `CONTROL`, `AUDIO` or `VIRTUAL`).
- `_attr_type` and `_attr_supported_features`.
- `_attr_device_info`, with every identifier the device really has (MAC address, UUID, serial number). The controller matches protocols to devices on them.
- The state: `_attr_powered`, `_attr_volume_level`, `_attr_playback_state`, `_attr_current_media` and the like.

It also carries out the commands: `play_media()`, `stop()`, `pause()`, `volume_set()`, `power()` and the others its features allow.

To publish a change, set the `_attr_*` values and call `self.update_state()`. The player then derives its state from all its protocols and sends `PLAYER_UPDATED` when something changed.

A protocol also declares what its device plays and how it takes a stream: its codecs, the playback methods it offers, and its playback quirks, such as that it fetches files. [How a speaker gets its audio](/architecture/stream-delivery/) explains these traits and when to set them.

A device that plays 5.1 or 7.1 lists 6 or 8 next to 2 in the `channels` of each playable format it takes that layout in. Its player then offers those layouts in the **Output channel mode** setting. A stream in one of those formats arrives in the layout the user picks, stereo music included. The first player of the demo provider shows it. [The contract](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md#what-a-provider-has-to-do) holds the channel order and says when a stream is stereo anyway, such as in a group. `channels` needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).

A device that applies a volume command the moment it arrives declares `PlayerFeature.SMOOTH_VOLUME`. Its player then offers the **Smooth volume transitions** setting, which sends a volume change as a quick series of `volume_set()` calls. Override `can_glide_volume` when the device takes such a series only some of the time. This feature needs Music Assistant 2.12 or newer too.

A protocol can also offer [problems in the troubleshooter](/providers/troubleshooter-problems/) of its player, such as `out_of_sync` with its delay setting.

## Discovery

List what your provider listens for in its [manifest](/providers/manifest/):

```json
{
  "mdns_discovery": ["_demo_service_type._tcp.local."],
  "upnp_discovery": ["urn:schemas-upnp-org:device:MediaRenderer:1"]
}
```

- `mdns_discovery` takes Zeroconf service types; the server calls `on_mdns_service_state_change()` for each change.
- `upnp_discovery` takes SSDP search targets; the server calls `on_upnp_service_discovered()`.
- `discover_players()` registers the known devices that these cannot reach, such as a list in the config. The server calls it when the provider loads and whenever a device may be found again, and replays the cached mDNS records and SSDP searches at the same moments.

The [discovery README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/discovery/README.md) covers how the server listens.

## A player that plays through another player

Some devices do not play by themselves, such as a room of an amplifier whose sound comes from another player in Music Assistant. The protocol of such a room passes its commands on to that other player, with the public functions of `mass.players`:

| Command of your protocol | Pass on with |
|---|---|
| `play_media()` | `play_media(other_player_id, media)` |
| `enqueue_next_media()` | `enqueue_next_media(other_player_id, media)` |
| `play()` | `cmd_play(other_player_id)` |
| `pause()` | `pause_media(other_player_id)` |
| `stop()` | `stop_media(other_player_id)` |

- Do not pass a pause or a stop on with `cmd_pause()` or `cmd_stop()`. Those go to the queue that plays, which is the queue of your own player, so they come back to your protocol.
- Make each call inside `system_auth_context()`, because the person who controls your player may have no access to the other one.
- `pause_media()` raises an error while the other player makes an announcement. Let it through: the server then knows that the music plays on.
- `pause_media()` and `stop_media()` need Music Assistant 2.12 or newer.

```python
from music_assistant.controllers.webserver.helpers.auth_middleware import system_auth_context

async def pause(self) -> None:
    with system_auth_context():
        await self.mass.players.pause_media(self.other_player_id)
```

## The contract

> [!IMPORTANT]
> A protocol has to follow rules about the values it reads, grouping, power and the order of `on_attach()` and `on_detach()`. Read [What a Provider Has to Do](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md#what-a-provider-has-to-do) in the players README before you write one.
