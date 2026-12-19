export type AppId =
  | "about"
  | "resume"
  | "projects"
  | "github"
  | "terminal"
  | "runner"
  | "contact";

export interface OSAppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  route: string;
  description: string;
  pinnedOnTaskbar: boolean;
  pinnedOnDock: boolean;
  accentColor: string;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  category: "Full-Stack" | "Systems & Low-Level" | "Hackathons";
  summary: string;
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export const PORTFOLIO_PROFILE = {
  name: "Sayantan Pachal",
  osName: "SayantanOS",
  title: "Sayantan Pachal | OS Portfolio",
  role: "Full-Stack Developer & Systems Enthusiast",
  education: "B.Tech in Computer Science & Engineering",
  url: "https://www.sayantanpachal.me",
  email: "hello@sayantanpachal.me",
  githubUsername: "sayantanpachal",
  githubUrl: "https://github.com/sayantanpachal",
  linkedinUrl: "https://www.linkedin.com/in/sayantanpachal",
  resumePath: "/resume.pdf",
  description:
    "Interactive OS-style portfolio of Sayantan Pachal featuring Full-Stack Web Development, Systems engineering, and an adaptive Windows/Android web OS interface.",
  bio: "B.Tech CSE student focused on full-stack web engineering, systems programming, and clean developer interfaces.",
  skills: [
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "C",
    "C++",
    "Java",
    "Python",
    "Tailwind CSS",
  ],
} as const;

export const OS_APPS: OSAppDefinition[] = [
  {
    id: "about",
    name: "About Me",
    shortName: "About",
    route: "/about",
    description: "System properties, bio, education, and core focus areas.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#38bdf8",
  },
  {
    id: "resume",
    name: "Resume",
    shortName: "Resume",
    route: "/resume",
    description: "In-OS resume viewer with zoom controls and PDF download.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#22d3ee",
  },
  {
    id: "projects",
    name: "Projects",
    shortName: "Projects",
    route: "/projects",
    description: "Folder-categorized case studies across full-stack, systems, and hackathons.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#6366f1",
  },
  {
    id: "github",
    name: "GitHub",
    shortName: "GitHub",
    route: "/github",
    description: "Pinned repositories, languages, stars, and README previews.",
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#f8fafc",
  },
  {
    id: "terminal",
    name: "Terminal",
    shortName: "Terminal",
    route: "/terminal",
    description: "Interactive shell with virtual filesystem and OS app launchers.",
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#10b981",
  },
  {
    id: "runner",
    name: "Code Runner",
    shortName: "Runner",
    route: "/runner",
    description: "Lightweight scratchpad supporting C, C++, Java, Python, and JavaScript.",
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#f59e0b",
  },
  {
    id: "contact",
    name: "Contact",
    shortName: "Mail",
    route: "/contact",
    description: "Send a message directly without leaving the OS.",
    pinnedOnTaskbar: false,
    pinnedOnDock: true,
    accentColor: "#f43f5e",
  },
];

export const PROJECTS: ProjectSummary[] = [
  {
    slug: "polar-twin",
    title: "Polar Twin",
    category: "Full-Stack",
    summary: "Placeholder project entry — detailed case study coming soon.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    slug: "portfolio-os",
    title: "SayantanOS Portfolio",
    category: "Full-Stack",
    summary: "Adaptive dual-shell web OS portfolio with Windows desktop and Android mobile modes.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    slug: "systems-lab",
    title: "Systems & Low-Level Lab",
    category: "Systems & Low-Level",
    summary: "Placeholder entry for C/C++ memory, concurrency, and OS tooling experiments.",
    stack: ["C", "C++", "Linux"],
  },
];

export function getAppById(id: AppId): OSAppDefinition | undefined {
  return OS_APPS.find((app) => app.id === id);
}

export function getStaticRouteSlugs(): string[][] {
  return [
    [],
    ...OS_APPS.map((app) => [app.id]),
    ...PROJECTS.map((project) => ["projects", project.slug]),
  ];
}
