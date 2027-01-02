import type { StarlightIcon } from "@astrojs/starlight/types";

export interface Area {
  title: string;
  description: string;
  href: string;
  icon: StarlightIcon;
}

export interface AreaGroup {
  title: string;
  areas: Area[];
}

export interface Step {
  title: string;
  description: string;
}

export const areaGroups: AreaGroup[] = [
  {
    title: "Start here",
    areas: [
      {
        title: "Get started",
        description:
          "Pick a first contribution, find the people and learn how the project works.",
        href: "/start/",
        icon: "rocket",
      },
    ],
  },
  {
    title: "Help without code",
    areas: [
      {
        title: "Test betas",
        description:
          "Run the next release before everyone else and tell us what breaks.",
        href: "/without-code/test-betas/",
        icon: "approve-check-circle",
      },
      {
        title: "Report a bug well",
        description:
          "A report we can act on: what to include and where to file it.",
        href: "/without-code/report-a-bug/",
        icon: "error",
      },
      {
        title: "Help other users",
        description:
          "Answer a question on Discord or GitHub, or help sort out incoming issues.",
        href: "/without-code/help-others/",
        icon: "comment",
      },
      {
        title: "Translate",
        description: "Bring Music Assistant to your language, in the browser.",
        href: "/without-code/translate/",
        icon: "translate",
      },
      {
        title: "Write documentation",
        description:
          "Fix or add a page of the user documentation, no setup needed.",
        href: "/without-code/write-docs/",
        icon: "pencil",
      },
      {
        title: "Suggest a feature",
        description:
          "Share an idea, or add your use case to an existing one.",
        href: "/without-code/feature-requests/",
        icon: "star",
      },
    ],
  },
  {
    title: "Build",
    areas: [
      {
        title: "Work on the server",
        description: "Fix a bug or build a feature in the Python core.",
        href: "/server/",
        icon: "setting",
      },
      {
        title: "Build a provider",
        description:
          "Add a music service, a speaker or a plugin, in the server or in the community catalog.",
        href: "/providers/",
        icon: "puzzle",
      },
      {
        title: "Work on the frontend and apps",
        description:
          "The web interface, the mobile, desktop and Apple TV apps and the Home Assistant integration.",
        href: "/frontend-and-apps/",
        icon: "laptop",
      },
      {
        title: "Build on the API",
        description: "Write your own client, player or integration.",
        href: "/api/",
        icon: "forward-slash",
      },
    ],
  },
  {
    title: "Understand how it works",
    areas: [
      {
        title: "Understand the architecture",
        description:
          "How the server, the providers and the players fit together, in pictures.",
        href: "/architecture/",
        icon: "open-book",
      },
      {
        title: "Follow a release",
        description:
          "From a merged pull request to the beta and stable channels.",
        href: "/releases/",
        icon: "cloud-download",
      },
    ],
  },
];

export const firstSteps: Step[] = [
  {
    title: "Pick an area",
    description:
      "Every area opens with what you can work on and where to start.",
  },
  {
    title: "Join the conversation",
    description: "Find the people working on it on Discord, and say hi.",
  },
  {
    title: "Find something small",
    description: "A typo, a missing translation, a bug you ran into yourself.",
  },
  {
    title: "Ship it",
    description: "Get feedback, adjust, and see it land in a release.",
  },
];
