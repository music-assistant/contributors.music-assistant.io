---
title: Write documentation
description: Fix or add pages in the Music Assistant user documentation, or improve this contributors site.
sidebar:
  order: 5
---

The user documentation at [music-assistant.io](https://www.music-assistant.io/) is written by the community. Fix a typo, correct an instruction that no longer matches what you see, or write the how-to you wish had existed when you started. You need a GitHub account and nothing else: you can do all of it in the browser.

## Fix a page

1. Open the page on music-assistant.io and select **Edit page** at the bottom. GitHub opens the file in its editor.
2. Make your change and propose it. GitHub makes a copy of the repository for you (a fork) and offers to open a pull request from it.
3. Wait for the checks at the bottom of the pull request, then check your change in the preview.

## Pick the branch

| Branch | Use it for |
|:--|:--|
| `main` | A fix to what is live on music-assistant.io: a typo, a broken link, an outdated instruction |
| `beta` | Anything new: new pages, new music sources and players, and features that are not released |

**Edit page** opens the file on `main`. Not sure which branch? Open the pull request against `beta` and say so; a maintainer can move it.

A page about a feature that is only in the nightly is merged once a beta or release candidate with that feature is out, also when it is approved earlier.

## Check the preview

Every pull request builds the whole site. Look for **Deploy Preview** in the checks:

- **Green:** click through to see the site with your change in it, as it will look once merged.
- **Red:** click **Details** and scroll to the bottom of the log. The error names the file and what to fix. Push a fix to the same branch and it builds again.

A red check is normal. It catches mistakes before a reviewer has to.

The [documentation contribution guide](https://github.com/music-assistant/music-assistant.io/blob/main/CONTRIBUTING.md) has the details, including what a page for a new music source, player or plugin needs.

## Improve this site

This site is written in Markdown too, and a pull request gets a preview in the same way. Every page has an edit link at the bottom, which opens the page in the [contributors.music-assistant.io repository](https://github.com/music-assistant/contributors.music-assistant.io). Something missing, wrong or unclear for a new contributor? A pull request, or a question on [Discord](https://discord.gg/kaVm8hGpne), helps the next person.
