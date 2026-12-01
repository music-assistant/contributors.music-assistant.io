// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import mermaid from "astro-mermaid";
import { remarkAlert } from "remark-github-blockquote-alert";
import starlightLinksValidator from "starlight-links-validator";
import starlightLlmsTxt from "starlight-llms-txt";

// The repository the build runs for: GitHub Actions gives its name, Netlify its URL.
const repository =
  process.env.GITHUB_REPOSITORY ||
  process.env.REPOSITORY_URL?.match(/github\.com[:/](.+?)(?:\.git)?$/)?.[1];

const sections = [
  ["Get started", "start"],
  ["Help without code", "without-code"],
  ["Server", "server"],
  ["Build a provider", "providers"],
  ["Frontend and apps", "frontend-and-apps"],
  ["Build on the API", "api"],
  ["Architecture", "architecture"],
  ["Releases", "releases"],
];

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || "https://contributors.music-assistant.io",
  redirects: {
    "/building-a-provider/": "/providers/building-a-provider/",
    "/setup-flows/": "/providers/setup-flows/",
    "/listing-contract/": "/api/listing-contract/",
  },
  markdown: {
    remarkPlugins: [remarkAlert],
  },
  integrations: [
    // Must come before Starlight, so it sees the mermaid code blocks first.
    mermaid({ autoTheme: true, enableLog: false }),
    starlight({
      title: "Music Assistant Contributors",
      description:
        "How to help build Music Assistant, with or without code: testing, translating, documentation, the server, providers, the apps and the API.",
      titleDelimiter: "-",
      logo: {
        light: "./src/assets/ma-logo--dark.svg",
        dark: "./src/assets/ma-logo--light.svg",
        replacesTitle: true,
      },
      favicon: "/favicon.svg",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/music-assistant",
        },
        {
          icon: "discord",
          label: "Discord",
          href: "https://discord.gg/kaVm8hGpne",
        },
      ],
      editLink: repository
        ? { baseUrl: `https://github.com/${repository}/edit/main/` }
        : {},
      lastUpdated: true,
      customCss: ["./src/styles/custom.css"],
      components: {
        SiteTitle: "./src/components/SiteTitle.astro",
        Footer: "./src/components/Footer.astro",
      },
      sidebar: sections.map(([label, directory]) => ({
        label,
        autogenerate: { directory },
      })),
      plugins: [
        starlightLinksValidator(),
        // The landing page is navigation only, which reads poorly as plain text.
        starlightLlmsTxt({ exclude: ["index"] }),
      ],
    }),
  ],
});
