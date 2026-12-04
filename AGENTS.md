# AGENTS.md

The contributors site of Music Assistant: the place where anyone who wants to help the project starts, with or without code. Built with Astro Starlight, the same stack as the user documentation ([music-assistant.io](https://github.com/music-assistant/music-assistant.io)).

## Commands

- `pnpm install` - Install the dependencies
- `pnpm dev` - Run the site locally (localhost:4321)
- `pnpm build` - Build the site into `dist/`; fails on a broken internal link
- `pnpm preview` - Serve the built site locally

## What belongs here

Contributor documentation has three homes, each with one job:

- **This site** holds what many contributors need: where to start, how the parts fit together, how to set up, debug and test, and how the project handles contributions.
- **A `README.md` next to the code**, in the repository that holds the code, holds the implementation detail of one controller, provider or package. A page here links to it and does not repeat it.
- **The code itself** explains the rest: clear names, and docstrings for the caller.

Policy texts (AI policy, usage policy, code of conduct, security policy, community catalog rules) live in [music-assistant/.github](https://github.com/music-assistant/.github): link to them. Documentation for people who use Music Assistant lives on [music-assistant.io](https://www.music-assistant.io).

## Structure

Pages live in `src/content/docs/<section>/`. The sections are `start`, `without-code`, `server`, `providers`, `frontend-and-apps`, `api`, `architecture` and `releases`.

- Every section opens with `index.md`: what you can work on, where to start, and who to talk to.
- The sidebar is generated from the files. Set `sidebar.order` in the front matter of a page to place it.
- A page that is not written does not exist: no placeholders and no "coming soon".
- When a page moves, add a redirect for its old address in `astro.config.mjs`.

## Writing

- Write for the person who wants to help, as "you", in plain American English and short sentences.
- Open a page with one or two sentences that say what it helps you do.
- Ways to help without code come first.
- Be honest about the effort, the skills and the waiting it takes. Do not oversell.
- Give a concrete first step. A block for one kind of contributor says **You need:** and **Start here:**.
- Describe how things are today: no history, no "previously", no "soon", no "yet".
- Headings in sentence case, without emoji.
- Internal links are root-relative with a trailing slash, such as `/start/first-contribution/`.
- Callouts use the GitHub alert syntax (`> [!NOTE]`).
- Check every fact against the repositories before you write it: a command, a path, a link, the name of a channel.

## Diagrams

Diagrams are Mermaid code blocks. Their labels match the names in the code, and a short text after the diagram says how to read it.

The one exception is the interactive path of the audio on `architecture/playback.mdx`. `src/components/AudioPath.astro` only renders it. `src/data/audio-path.ts` holds its stages, choices and rules, each rule with a comment that names the server file and symbol behind it: change the facts there, and check them against the server as for any page.
