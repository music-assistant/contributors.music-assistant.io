---
title: Build on the API
description: Connect your own client, dashboard, player or integration to a Music Assistant server through its WebSocket and HTTP API.
sidebar:
  label: Overview
  order: 0
---

Every Music Assistant server offers the same API that its own frontend, the apps and the Home Assistant integration use. This page helps you connect to it and find the reference for what you build.

## What you can work on

- A client or a dashboard that browses the library and controls players and queues.
- An integration that connects Music Assistant to another system.
- A player: a device or an app that Music Assistant streams to.
- The [Python client](https://github.com/music-assistant/client) and the [shared models](https://github.com/music-assistant/models) themselves.

## Start here

1. **Open the API documentation of a server.** Every server serves it at `/api-docs`, such as `http://localhost:8095/api-docs`: a commands reference with examples, a schemas reference and a Swagger UI.
2. **Get a token.** Authentication is required, except through Home Assistant Ingress. Create a long-lived token in your profile in the web interface, or [sign in from your client](#sign-in-from-your-client).
3. **Connect.**
   - WebSocket at `/ws`: send the `auth` command with your token first, then commands with a `message_id` each. You receive events, such as `player_updated`, without asking.
   - HTTP at `/api`: `POST` a command with the token in an `Authorization: Bearer` header. Use it for one-off commands.
4. **Check the schema version.** `GET /info` (no token needed), and the first message on a WebSocket connection, give `schema_version` and `min_supported_schema_version`. Gate a feature of your client on the `schema_version` that introduced it.
5. **Use the Python client** if you write Python: `pip install music-assistant-client`. The Home Assistant integration uses it too. Its models come from `music-assistant-models`, which the server shares.

For listings (sorting, filtering, paging and random order), follow the [listing contract](/api/listing-contract/). For listening statistics, see the [statistics API](/api/statistics/). To draw along with the music, open the [visualizer WebSocket](/providers/visualizers/#in-an-app-of-your-own).

### Sign in from your client

- **With a username and password:** `POST /auth/login`, or the `auth/login` command. Do not offer only this: from schema version 144 a user can exist without a password, and from 145 an administrator can switch password sign-in off for everyone but administrators. `auth/signin_methods` (from 145) lists what a server offers.
- **In the browser, with any method:** from schema version 148, open `/login` on the server with a `return_url`, a PKCE `code_challenge` and `code_challenge_method=S256`. The browser returns to your `return_url` with a `code` and a `state`, and `auth/exchange` trades those and your code verifier for a token. From 142, `auth/authorization_url` starts the same for one method that redirects, such as Home Assistant.
- **On a device where typing is hard, such as a TV:** from schema version 147, call `auth/device/start` and show the code it returns. The user approves it on a device where they are signed in, while yours calls `auth/device/poll` until it gets a token.

The [webserver README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/webserver/README.md#authentication-system) describes each flow.

### If you build a player

Music Assistant streams to its own players with Sendspin. The [Sendspin provider README](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/sendspin/README.md#implementing-a-sendspin-client) explains how a browser, an app or a hardware device connects, and links the [Sendspin protocol specification](https://github.com/Sendspin/spec).

## Where the details live

- The API documentation at `/api-docs` on any server: the commands and models of that server version.
- The [webserver README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/webserver/README.md): the routes, authentication, tokens, user roles and remote access.
- `API_SCHEMA_VERSION` in [`constants.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/constants.py) says when the server raises the schema version.
- The [client README](https://github.com/music-assistant/client/blob/main/README.md): authentication and usage of the Python client.
- [API and events](/architecture/api-and-events/): how the API works inside the server.

## Who to talk to

- Ask questions on [Discord](https://discord.gg/kaVm8hGpne).
- Report a bug in the API in the [support repository](https://github.com/music-assistant/support/issues).
- Ask for a command or a field you miss in [Feature requests and ideas](https://github.com/orgs/music-assistant/discussions/categories/feature-requests-and-ideas).
