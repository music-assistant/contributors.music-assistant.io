---
title: Building a provider
description: Where a provider can live, what each place asks of you, and how to build, test and release a community provider.
sidebar:
  order: 1
---

A provider adds something to Music Assistant: a music source, support for a kind of player, a
metadata source or a plugin. A provider can live in two places, and what each asks of you differs.

## Two places

### In the server repository: a built-in provider

A built-in provider ships with every Music Assistant server, and the team keeps it working through
every change to the server. Because the project supports it for years, a new built-in provider
asks for:

- demand you can show: users who want it, beyond yourself;
- a pull request on the [user documentation](/without-code/write-docs/) that describes it;
- code that follows the code standards of the server and the usage policy, with tests;
- a named maintainer (you) who follows up on issues and on changes to the service, the device or
  the server.

The base classes of the providers change several times a month. The team updates every built-in
provider in the pull request that makes such a change; when a change still breaks yours, you fix
it.

You work in a fork of the server, and a maintainer reviews the new provider against the
[usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md). When it seems
to fit the community catalog better, for example because it only serves one country, the review bot
says so on your pull request and waits with its review until a maintainer has decided. After that,
you merge most changes to your own provider yourself through the review bot. A built-in provider
whose maintainer no longer follows up may be moved to the community catalog; that is announced
first, so someone can take it over. The
[contributing guide](https://github.com/music-assistant/.github/blob/main/CONTRIBUTING.md) has the
details, and [Set up your environment](/server/set-up/) gets the server running.

### In your own repository: a community provider

A community provider lives in your own repository, with your own documentation, support and
releases. Servers install it from the community catalog, a list the project keeps in the
[registry](https://github.com/music-assistant/community-catalog). Only an administrator sees the
community catalog, in the Marketplace, after enabling it and accepting that everything in it is
installed at their own risk; other users only see what was installed from it.

The community catalog asks less than the server repository, and the project supports nothing in
it:

- a public repository with an open source licence;
- releases that pass the automated checks;
- a `domain` of its own (the unique id of the provider in its `manifest.json`, such as
  `sample_music`, not a domain name): not one the server uses or reserves, and not one another
  community provider has;
- a provider that crosses none of the red lines below.

A person decides once, at admission, about what the provider does. The team does not review your
code. An AI model reads every later release against the rules: a release in which it finds
something waits until a person of the team has read it, and any other release that passes the
checks reaches users without anyone looking at it.

## The red lines

The community catalog declines a provider at admission, and blocks it when it is found later, when
it crosses one of the red lines in the
[community catalog rules](https://github.com/music-assistant/.github/blob/main/COMMUNITY_CATALOG_RULES.md),
which also say what is allowed at the user's own risk.

A server stops loading a blocked provider once its next daily check of the community catalog
fetches the block; its users keep their settings and library. A blocked version is skipped the
same way. When the team withdraws or blocks your provider, or one version of it, an issue on the
registry mentions you with the reason and how to get listed again.

## The template

The [community provider template](https://github.com/music-assistant/community-provider-template)
is where a community provider starts. It holds one small music source, a test that runs it in a
real server, a development container and CI. Its README takes you from **Use this template** to a
provider running in a server in a few minutes, with Docker and VS Code with the Dev Containers
extension as the only requirements, on Windows, macOS or Linux.

The template pins the server version you develop against, at a release tag or a commit, and
installs it from its source, which gives you type checking, completion in your editor and the test
fixture.

What a release has to look like:

- the provider is in a folder named after its domain, `provider`, or `providers/<domain>` in a
  repository with several providers;
- the release is a GitHub release whose tag is the version with or without `v`, such as `v1.2.0`.
  The one you submit is not a pre-release: a pre-release only reaches the
  [users who test it](#with-a-few-users-first);
- the requirements are package names with version specifiers, without URLs, markers or options,
  and come as wheels for the Python version and platform of the server: a package that only comes
  as source cannot be installed;
- a package that few others use, such as one of your own, has an exact version
  (`my-package==1.2.3`) and is a single pure Python wheel. The AI model that reads your releases
  reads that package too, only for the safety of users;
- the manifest is plain JSON;
- the icon is optional: an SVG of at most 5 KB that only draws; an icon that does not pass is
  left out.

The registry lists the exact limits in
[What a provider needs](https://github.com/music-assistant/community-catalog/blob/main/MAINTAINING.md#what-a-provider-needs).

Once installed, a provider runs inside the user's server. It never writes into its own folder:
the server checks that folder against the release and replaces it when it differs. Options are
config entries (`get_config_entries`), values that repeat go in the server's cache (`@use_cache`,
`self.mass.cache`), and files go in a folder of its own under `self.mass.storage_path` or
`self.mass.cache_path`. Its requirements are installed next to the server's own packages and
never replace one; a provider whose requirements clash is not loaded.

## Where users get help

The `support_url` in the manifest is where you take questions and bug reports, such as the issues
of your repository. The **Get help** button of the app, on the settings page of the provider and in
its details in the Marketplace, opens it, and so does the link to its maintainers in the note the
app shows before it installs a provider from the community catalog. Without a `support_url`, the
server gives an installed community provider its repository as one, so questions reach you and not
the support repository of Music Assistant. The app only follows a link that starts with
`https://`.

## Testing

### In your repository

`uv run pytest` runs the tests of the template: quick checks of the manifest, the texts, the
requirements and the icon, and a test that boots a real server with your repository as its local
provider folder. The fixture comes with the server: `pytest_plugins = ["music_assistant.testing"]`
in `tests/conftest.py` gives a fixture `mass`, a started server in dev mode with your repository
as its local provider folder. That server announces nothing on the network and listens only on
the local machine; what your provider asks of its service still goes out, so replace that in a
test where you need to. The fixture needs pytest-asyncio with `asyncio_mode = "auto"`, and next
to the server the requirements of its Sendspin provider (those in the server's
`music_assistant/providers/sendspin/manifest.json`), which the server starts at every boot. The
template has all of this in place.

`scripts/run.sh`, or the **Run Music Assistant** task in VS Code, starts a server in dev mode that
loads your provider, so you can try it in the app. Outside the container, on macOS or Linux with
[uv](https://docs.astral.sh/uv/) and ffmpeg 8 or newer, this is:

```sh
uv sync
scripts/run.sh
```

Only a server in dev mode loads providers from a local folder.

### On your pull requests

CI runs the lint, the type check, the spelling check and your tests, and calls the registry's
reusable workflow
[`check-provider.yml`](https://github.com/music-assistant/community-catalog/blob/main/.github/workflows/check-provider.yml),
which runs the same checks the community catalog runs on a release: the manifest, the
requirements against a channel, and loading the provider in the server image of that channel.
Loading installs the requirements and imports the module of the provider; it does not set the
provider up and does not run your tests.

### On a Music Assistant server

Before you release, you can try your provider on a real Music Assistant server that fetches it
from GitHub. This server runs the nightly build of Music Assistant, and the community catalog does
not have to be enabled on it. Your repository must be public, with the provider in a folder named
after its domain, `provider`, or `providers/<domain>` in a repository with several providers. You
name it in one of these forms:

- `owner/repo`: its default branch;
- `owner/repo@ref`: a branch, a tag or a commit;
- `owner/repo@pr-12`: pull request 12 of that repository.

The server fetches your repository again at every start, so a restart picks up new commits. Your
provider then appears among the providers you can add, with the badge **Community**. When it does
not, the log of the server tells why.

When your provider is also installed from the Marketplace on that server, remove it there first,
under **Installed**, and restart the server. Removing only its settings is not enough: the server
does not load your copy while the one from the Marketplace is installed.

Use a test server with data of its own, never the data of the server you use every day.

#### On Home Assistant

1. In the **App store** of Home Assistant, add the repository
   `https://github.com/music-assistant/home-assistant-addon` when it is not there yet, and install
   the **Music Assistant DEV SERVER** app.
2. Stop the **Music Assistant** app if it runs: the two apps use the same network ports.
3. In the **Configuration** tab of the DEV SERVER app, set **Provider repository** to your
   repository, such as `your-github-handle/your-repository@my-branch`, and start the app.
4. Select **Open Web UI** and add your provider.

The DEV SERVER app keeps data of its own, apart from the Music Assistant app. Its **Log** tab shows
the log of the server; set **Log Level** to `debug` for more detail. To go back, stop the DEV
SERVER app and start the Music Assistant app again.

#### On Docker

Stop any other Music Assistant server on the machine first: both would use the same network ports.
Then start the development image with your repository and a volume of its own:

```sh
docker run --rm --network host -v ma-dev-data:/data \
  -e PROVIDER_REPO=your-github-handle/your-repository@my-branch \
  ghcr.io/music-assistant/server:dev
```

- Open port 8095 of the machine in a browser and add your provider.
- The container prints the log of the server; add `--log-level debug` after the image name for
  more detail.
- To restart, stop the container with Ctrl+C and run the command again.
- To go back, stop the container and start your own server again.
  - `docker volume rm ma-dev-data` removes the data of the test server.

### With a few users first

Users with Music Assistant 2.12 or newer can try a version of your provider before everyone gets
it:

1. Publish a GitHub release with **Set as a pre-release** ticked and an ordinary version number,
   such as `v1.3.0`, higher than your newest release. The registry checks it like any release.
2. Ask your testers to open the details of your provider in the Marketplace and to switch on
   **Get pre-releases**. They then get your pre-releases as updates, and nobody else sees them.
   The switch shows once their server knows the pre-release: a server looks once a day, and at
   once with **Check for changes** in the ⋮ menu.
3. When the version is good, edit that same release: untick **Set as a pre-release** and write its
   text for everyone. The registry then offers exactly that version to everyone. When it is not
   good, publish the next number, as a pre-release or as a release.

A tester can go back to your newest release at any time, so make sure that version can still read
what the pre-release saved. Do not move the tag of a pre-release to another commit: the registry
then refuses to offer it to everyone, and you have to publish a new version. The
[registry's README](https://github.com/music-assistant/community-catalog#testing-a-version-with-a-few-users-first)
tells the rest.

## Joining the community catalog

You submit your provider with the form
[Submit a provider](https://github.com/music-assistant/community-catalog/issues/new?template=submit-provider.yml):
its repository, and only when needed the folder and the tag prefix. The person who submits it must
own the repository or be a code owner in the manifest of its latest release, and that release must
pass the checks on at least one channel. The result of the checks appears as a comment on the
issue. When every check passes, a registry maintainer reviews the provider against the rules and
decides. The owner of the repository and the code owners in the manifest are the maintainers of
the provider. The
[registry's README](https://github.com/music-assistant/community-catalog#getting-your-provider-listed) tells the rest.

**Moving a provider from the server.** A code owner of a provider that ships with the server can
move it to their own repository under the same domain: submit it with the box **Moving from the
server** ticked. The team can also ask the maintainers of a niche provider that takes more
support than it is worth to move it. Once it is admitted, the team removes it from the server in
the release whose community catalog offers it, and servers that use it then install your version
and keep their settings. While the server still ships the domain, the test fixture and a server in
dev mode do not load your copy: the server already has a provider by that name.
[Moved Providers](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/community_catalog/README.md#moved-providers)
in the community catalog README explains the move and the check that guards it.

**Providers without a maintainer.** A provider in the server whose maintainer no longer follows
up, and that nobody else takes over, gets the stage `unmaintained`. Twelve weeks later the team
moves it to [unmaintained-providers](https://github.com/music-assistant/unmaintained-providers),
where it keeps being released through the community catalog.
[A provider without a maintainer](/start/how-the-project-is-organized/#a-provider-without-a-maintainer)
has the steps. To take over one that has moved, say so on its issue "looking for a maintainer"
there; you then release it from your own repository under the same domain.

## What the nightly test reports

You release whenever you want: publish a GitHub release, and nothing else is needed. The registry
looks for new releases every hour: it takes the most recently published release of each listed
provider, when it has not seen it before, and checks it. Every night it also tests the newest
versions of each provider again against the current server of every channel it tests: the nightly,
the beta and the newest stable channel.

The Marketplace shows the text of your release as "What's new". The registry takes that text
together with the release, so write it before you publish: a later edit does not reach users.

- A version that passes on a channel is offered to the servers on that channel. On Music Assistant
  2.12 or newer it installs by itself while nothing plays, unless the administrator turned automatic
  updates off.
- A version that fails, or that stops loading on a channel, is not offered there. Servers on that
  channel that run it switch to the newest version that still passes there; when none does, the
  provider stops loading there.
- A release that is refused, that fails or in which the AI model finds something, and a version
  that stops loading on a channel, are reported in one issue per provider on the
  [registry](https://github.com/music-assistant/community-catalog/issues?q=label%3Arelease-check),
  with the label `release-check`, the reason and the output of the failing check. The issue
  mentions the maintainers of the provider once, a later failure is added to it as a comment, and
  it closes by itself when a later release passes.

With a beta that runs for several weeks, you usually know about a problem well before a stable
release reaches your users. To support the stable release and follow the nightly at the same time,
publish one version, wait until the registry has picked it up (it appears under
`providers/<domain>/` in the registry), and then publish the other. Each version is then offered
where it passes.

## A version for newer servers only

When a version needs a newer Music Assistant, name the first one it works with in its manifest, as
major and minor version:

```json
"min_server_version": "2.12"
```

- Older servers are not offered the version. They keep the newest one that is for them, and you
  get no issue about the channels the version is not for.
- A beta or a nightly counts as the version it leads up to: `2.12.0b3` is 2.12. A patch version,
  such as `2.12.1`, is refused.
- When no channel is new enough, the version waits. The registry checks and offers it by itself
  once a channel is.
- Leave a channel the version is not for out of your own CI, because the check fails there.

You can still fix something for users on an older server. Publish a version with a lower number
than your newest one, such as `1.4.3` next to `2.0.0`, without the field or with a lower value.

To publish a version for each on the same day, publish the first, wait until it appears in
`providers/<domain>/versions/` in the registry, and only then publish the second. The registry
takes only your most recently published release each time it looks.
