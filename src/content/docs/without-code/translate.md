---
title: Translate
description: Translate the Music Assistant interface and apps into your language on Lokalise, in your browser.
sidebar:
  order: 4
---

The Music Assistant interface and apps are translated by the people who use them, in the browser, on Lokalise. If you are a native speaker, you can start in a few minutes.

## Pick a project

Each part of Music Assistant is its own project on Lokalise, with its own sign-up link:

| Project | What it covers |
|:--|:--|
| [Frontend](https://app.lokalise.com/public/321419046440c0f2bba414.05634832/) | The web interface |
| [Server](https://app.lokalise.com/public/264744796a2c5fd1b48fb5.28236063/) | Text that comes from the server |
| [Mobile app](https://app.lokalise.com/public/695520566a0e9085a45b61.13739013/) | The Android and iOS app |
| [Desktop app](https://app.lokalise.com/public/701408876a3161720d8f59.60695778/) | The desktop app |
| [Apple TV app](https://app.lokalise.com/public/475658186b2b87925e6245.48689318/) | The Apple TV app |

Not sure? Start with the frontend: every user sees it.

## Start translating

1. Open the sign-up link of the project and create a free Lokalise account.
2. When you ask to join, select only the language you will translate.
3. If your language is in the project, start translating. Lokalise's [onboarding guide for translators](https://docs.lokalise.com/en/articles/2967175-onboarding-guide-for-translators) explains the editor.
4. If your language is missing, ask for it in the [translators discussion](https://github.com/orgs/music-assistant/discussions/1216) and name the language. A maintainer adds it to the project. Then use the sign-up link.

## What to watch

- **Placeholders.** Text in curly braces, such as `{count}` or `{name}`, is replaced by the app with a number or a name. In the mobile and Apple TV apps a placeholder starts with a percent sign, such as `%1$s` or `%lld`. Keep it exactly as it is, and move it to wherever it belongs in your sentence.
- **Context.** A short string may be a button or a menu item. If you are not sure where it appears, look it up in the app or ask on [Discord](https://discord.gg/kaVm8hGpne).

## When your translation ships

Once a week, the translations are pulled from Lokalise into the code of each app as a pull request. After that is merged, your translation ships with the next release of that app: for the server and the web interface, that is the next beta, followed by the next stable release.
