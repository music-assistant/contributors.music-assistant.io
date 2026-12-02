# Music Assistant contributors site

The source of the contributors site of [Music Assistant](https://www.music-assistant.io): where anyone who wants to help the project starts, with or without code. It is built with [Astro Starlight](https://starlight.astro.build/) and published at [contributors.music-assistant.io](https://contributors.music-assistant.io) by Netlify from the `main` branch. A pull request gets a preview of the site with its change; the build settings are in `netlify.toml`.

## Run it locally

You need Node.js 22.12 or newer and [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm dev
```

The site runs at http://localhost:4321. `pnpm build` builds it into `dist/` and fails on a broken internal link.

## Pages

Pages are Markdown files in `src/content/docs/<section>/`; the landing page is `src/content/docs/index.mdx` and its tiles come from `src/data/areas.ts`. Read [AGENTS.md](AGENTS.md) for the structure and the writing rules before you add or change a page.

---

[![A project from the Open Home Foundation](https://www.openhomefoundation.org/badges/ohf-project.png)](https://www.openhomefoundation.org/)
