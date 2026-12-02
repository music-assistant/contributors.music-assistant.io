---
title: Troubleshooter problems
description: Offer problems of your provider in the troubleshooter, each with the settings that help with it.
sidebar:
  order: 10
---

The troubleshooter of Music Assistant asks the user what is wrong with a player or a provider and offers what helps. Your provider can add problems of its own to it, each with the settings that help with that problem.

## Offer a problem

Return the problems from `get_troubleshoot_problems()`: on your provider, or on your `PlayerProtocol` for a player that plays through it. The troubleshooter asks each time a user opens it, so return the problems as they apply right now.

```python
from music_assistant.models.troubleshoot import TroubleshootProblem

async def get_troubleshoot_problems(self) -> list[TroubleshootProblem]:
    # the fast mode is experimental, so a provider that uses it is offered the stable one
    if self.get_config_value("stream_mode") != "fast":
        return []
    return [TroubleshootProblem("tracks_do_not_start", settings={"stream_mode": "stable"})]
```

| Field | Rule |
|---|---|
| `id` | A slug that names the problem, such as `tracks_do_not_start`. The troubleshooter shows it as a card. |
| `settings` | The settings that help, by the bare key of their config entry, each with the value to propose. `None` leaves the value to the user, who starts from the current one. |
| `handover_step_id` | Optional, on a player protocol. The step the troubleshooter ends on when the user picks what you offer outside it. See [Hand over to something else](#hand-over-to-something-else). |

- On a provider, the keys are those of its own config entries. On a protocol, they are those of the protocol's entries in the config of the player, without the prefix they carry there.
- A key the config does not have is left out.
- Leave a problem out while its settings cannot help, such as a setting that has no effect in the mode your provider runs in.

## Label the problem

The texts come from the `strings.json` of your provider:

| Key | Text |
|---|---|
| `config_entries.troubleshoot_problem.options.<id>` | The label of the card. |
| `config_entries.troubleshoot_problem.option_descriptions.<id>` | Optional. A description of the card. |
| `config_entries.troubleshoot_<id>.label` | The text above the settings that explains the change. |

```json
"config_entries": {
  "troubleshoot_problem": {
    "options": {
      "tracks_do_not_start": "Tracks do not start, or take long to start"
    },
    "option_descriptions": {
      "tracks_do_not_start": "A track stays silent or fails to play, while other tracks may play fine."
    }
  },
  "troubleshoot_tracks_do_not_start": {
    "label": "The fast mode is experimental and skips requests that some tracks need. Stable is the proven default."
  }
}
```

A problem that providers share has its card in the common strings of the server, and your strings fall back to those. A player protocol offers `out_of_sync` (`PROBLEM_OUT_OF_SYNC`) for a player that plays ahead of or behind the other players of its group, or the picture on the TV, and adds only the explanation of its own delay setting.

## Hand over to something else

A problem of a player protocol can offer something outside the troubleshooter next to its settings, such as a page of your provider that measures the delay. Set `handover_step_id` on the problem, and only while it can help.

- The user first picks between your offer and the settings.
- Your offer only shows next to a setting. When no setting is left to offer, the troubleshooter ends in the report, as it does for a problem without a hand-over.
- Picking your offer ends the troubleshooter on a FINISH step with that id. Nothing is saved, and the result of the step holds the `player_id`.
- The app opens what you offer when it knows the step, which takes a change in the frontend. An app that does not know the step shows its title and description, so let those say where to find what you offer.

| Key | Text |
|---|---|
| `config_entries.troubleshoot_<id>_fix.label` | The question above the two options. |
| `config_entries.troubleshoot_<id>_fix.options.<handover_step_id>` | The label of your offer. |
| `config_entries.troubleshoot_<id>_fix.options.change_settings` | The label of the settings. |
| `config_entries.troubleshoot_<id>_fix.option_descriptions` | Optional. A description of each option, by the same two keys. |
| `setup_flow.<handover_step_id>.title` and `.description` | The texts of the FINISH step. |

## What the user sees

Your problems show as cards next to the ones the troubleshooter offers itself, such as an error or a gap in the library for a provider, and dropouts for a player. When the user picks one of your cards:

- The troubleshooter shows your explanation and the settings, set to the values you propose.
- It leaves out a setting whose proposed value is in effect already, or is not one of the options of that setting. A setting you leave to the user is always shown.
- It saves what the user submits in the config of the provider or the player, the same way as a change in its settings.
- When no setting is left to offer, it ends in a report of the problem for the Music Assistant team, with the current values of the settings.

## Examples

- [`ytmusic`](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/ytmusic/__init__.py) offers the stable stream profile while the experimental fast one is in use.
- [`filesystem_local`](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/filesystem_local/__init__.py) leaves the album artist of a track without that tag to the user, for a music folder.
- The AirPlay protocol, in [`airplay/player.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/airplay/player.py), offers its delay setting for a player that is out of sync, and on AirPlay 2 a deeper buffer for one that is silent or drops out while it shows playing.
- The Sendspin protocol, in [`sendspin/player.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/sendspin/player.py), hands a player that is out of sync over to Speaker sync, while that player and at least one more speaker can be measured.

The demo providers, [`_demo_music_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_music_provider) and [`_demo_player_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_player_provider), show the method with an example in a comment.
