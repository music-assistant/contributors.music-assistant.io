// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import mermaid from "astro-mermaid";
import { remarkAlert } from "remark-github-blockquote-alert";
import starlightLinksValidator from "starlight-links-validator";
import starlightLlmsTxt from "starlight-llms-txt";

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

// starlight-links-validator puts its rehype plugin on the markdown processor only, which MDX does
// not read: it would not see the headings of an .mdx page, and fail every link to it. This hands
// the plugin to MDX as well. It must come before Starlight, which adds MDX.
const mdxLinksValidator = {
  name: "mdx-links-validator",
  hooks: {
    "astro:config:done": ({ config }) => {
      const plugin = config.markdown.processor.options.rehypePlugins.find(
        (entry) => Array.isArray(entry) && entry[0].name === "rehypeStarlightLinksValidator",
      );
      if (plugin && !config.markdown.rehypePlugins.includes(plugin)) {
        config.markdown.rehypePlugins.push(plugin);
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: "https://contributors.music-assistant.io",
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
    mdxLinksValidator,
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
      editLink: {
        baseUrl:
          "https://github.com/music-assistant/contributors.music-assistant.io/edit/main/",
      },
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
