export type AppId =
  | "about"
  | "resume"
  | "projects"
  | "github"
  | "terminal"
  | "contact";

export type ProjectCategory = "Full-Stack" | "Systems & 3D" | "Hackathons";

export interface OSAppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  route: string;
  description: string;
  pinnedOnTaskbar: boolean;
  pinnedOnDock: boolean;
  accentColor: string;
  defaultSize: { width: number; height: number };
  defaultPosition: { x: number; y: number };
}

export interface ProjectSummary {
  slug: string;
  title: string;
  code?: string;
  category: ProjectCategory;
  tags: string[];
  summary: string;
  details: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export interface FallbackRepo {
  id: number;
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  homepage?: string | null;
  language: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics: string[];
  readme: string;
}

export const PORTFOLIO_PROFILE = {
  name: "Sayantan Pachal",
  osName: "SayantanOS",
  title: "Sayantan Pachal | OS Portfolio",
  role: "B.Tech CSE Student & Full-Stack Developer",
  education: "B.Tech in Computer Science & Engineering",
  institution: "B. P. Poddar Institute of Management and Technology (BPPIMT)",
  university: "MAKAUT",
  duration: "2025–2029",
  location: "Howrah / Kolkata, West Bengal, India",
  url: "https://www.sayantanpachal.me",
  email: "hello@sayantanpachal.me",
  githubUsername: "sayantan-pachal",
  githubUrl: "https://github.com/sayantan-pachal",
  linkedinUsername: "sayantan-pachal",
  linkedinUrl: "https://www.linkedin.com/in/sayantan-pachal",
  resumePath: "/resume.pdf",
  description:
    "Interactive dual-shell OS portfolio of Sayantan Pachal — B.Tech CSE student at BPPIMT, MAKAUT. Explore Full-Stack Web, 3D Systems, and Hackathon projects through a custom Windows desktop or Android mobile interface.",
  bio: "B.Tech CSE student at B. P. Poddar Institute of Management and Technology (BPPIMT), MAKAUT (2025–2029), based in Howrah/Kolkata, West Bengal. Passionate about full-stack web engineering, interactive 3D systems, and building fast, thoughtful software.",
  skills: {
    languages: ["Java", "C++", "Python", "JavaScript", "C", "C#", "HTML", "CSS"],
    frameworks: [
      "React",
      "Next.js",
      "Node.js",
      "Express",
      "Tailwind CSS",
      "Flask",
      "Django",
      "Three.js",
      "React Three Fiber",
    ],
    databasesAndCloud: [
      "MongoDB",
      "Firebase Firestore",
      "Google Apps Script",
      "Google Sheets",
      "Git",
      "GitHub",
    ],
  },
  allSkills: [
    "Java",
    "C++",
    "Python",
    "JavaScript",
    "C",
    "C#",
    "HTML",
    "CSS",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Tailwind CSS",
    "Flask",
    "Django",
    "Three.js",
    "React Three Fiber",
    "MongoDB",
    "Firebase Firestore",
    "Google Apps Script",
    "Git",
    "GitHub",
  ],
} as const;

export const OS_APPS: OSAppDefinition[] = [
  {
    id: "about",
    name: "About Me",
    shortName: "About",
    route: "/about",
    description:
      "System Properties & device specs: education, location, tech stack, and links.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#38bdf8",
    defaultSize: { width: 780, height: 500 },
    defaultPosition: { x: 140, y: 56 },
  },
  {
    id: "resume",
    name: "Resume",
    shortName: "Resume",
    route: "/resume",
    description:
      "Clean in-OS resume viewer with zoom controls and PDF download.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#22d3ee",
    defaultSize: { width: 820, height: 560 },
    defaultPosition: { x: 180, y: 42 },
  },
  {
    id: "projects",
    name: "Projects",
    shortName: "Projects",
    route: "/projects",
    description:
      "Categorized project explorer covering Full-Stack, Systems & 3D, and Hackathons.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#6366f1",
    defaultSize: { width: 880, height: 540 },
    defaultPosition: { x: 160, y: 52 },
  },
  {
    id: "github",
    name: "GitHub",
    shortName: "GitHub",
    route: "/github",
    description:
      "Public repositories, language tags, stars, and README previews.",
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#e2e8f0",
    defaultSize: { width: 860, height: 540 },
    defaultPosition: { x: 200, y: 60 },
  },
  {
    id: "terminal",
    name: "Terminal",
    shortName: "Terminal",
    route: "/terminal",
    description:
      "Interactive PowerShell-styled CLI with virtual files and app launchers.",
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#10b981",
    defaultSize: { width: 760, height: 480 },
    defaultPosition: { x: 220, y: 76 },
  },
  {
    id: "contact",
    name: "Contact",
    shortName: "Mail",
    route: "/contact",
    description:
      "In-OS mail composer with validated form, copyable links, and social profiles.",
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#f43f5e",
    defaultSize: { width: 720, height: 500 },
    defaultPosition: { x: 240, y: 64 },
  },
];

export const APP_REGISTRY: Record<AppId, OSAppDefinition> = OS_APPS.reduce(
  (acc, app) => {
    acc[app.id] = app;
    return acc;
  },
  {} as Record<AppId, OSAppDefinition>
);

export const PROJECTS: ProjectSummary[] = [
  {
    slug: "polar-twin",
    title: "Polar Twin",
    code: "SIH26060",
    category: "Systems & 3D",
    tags: ["3D Digital Twin", "Hackathon", "Full-Stack"],
    summary:
      "3D digital twin & remote operations platform for Maitri & Bharati Antarctic research stations.",
    details: [
      "Built for Smart India Hackathon problem statement SIH26060 targeting NCPOR Antarctic operations.",
      "Interactive 3D station visualization using Three.js and React Three Fiber with live telemetry views.",
      "Backend API powered by Node.js, Express, and MongoDB Atlas for remote monitoring workflows.",
    ],
    stack: [
      "React",
      "Three.js",
      "React Three Fiber",
      "Node.js",
      "Express",
      "MongoDB Atlas",
    ],
    githubUrl: "https://github.com/BPPIMTSIH26/SIH26060",
    liveUrl: "https://ncporpolartwin.vercel.app",
    featured: true,
  },
  {
    slug: "smartkrishi",
    title: "SmartKrishi",
    category: "Full-Stack",
    tags: ["AgriTech", "Weather", "AI Advisory"],
    summary:
      "Full-stack agricultural dashboard with weather advisories & crop disease detection.",
    details: [
      "Provides farmers with localized weather guidance and actionable crop health insights.",
      "Built on a fast React + Vite + Tailwind CSS frontend with lightweight Google Apps Script & Sheets backend.",
      "Designed for simple mobile-friendly usability across low-bandwidth connections.",
    ],
    stack: ["React", "Tailwind CSS", "Vite", "Google Apps Script", "Google Sheets"],
    featured: true,
  },
  {
    slug: "learnstack",
    title: "LearnStack",
    category: "Full-Stack",
    tags: ["EdTech", "Collaboration", "Auth"],
    summary:
      "Collaborative learning platform featuring custom authentication and shared study resources.",
    details: [
      "Streamlines peer learning with structured resource sharing and user accounts.",
      "Implements custom authentication backed by Google Apps Script and Google Sheets for zero-cost hosting.",
      "Responsive React interface focused on fast browsing and clean study workflows.",
    ],
    stack: ["React", "Custom Auth", "Google Apps Script", "Google Sheets"],
    featured: true,
  },
  {
    slug: "careroute",
    title: "CareRoute",
    category: "Full-Stack",
    tags: ["Healthcare", "MERN", "Coordination"],
    summary:
      "Digital healthcare coordination platform connecting patients and care workflows.",
    details: [
      "Full-stack architecture built with Node.js, Express, MongoDB Atlas, React, and Tailwind CSS.",
      "Centralizes appointment and care-routing workflows in a clean dashboard.",
      "Structured REST API designed for predictable state updates and easy extension.",
    ],
    stack: ["Node.js", "Express", "MongoDB Atlas", "React", "Tailwind CSS"],
    featured: true,
  },
  {
    slug: "cloudport",
    title: "CloudPort",
    category: "Hackathons",
    tags: ["Serverless", "GDG BPPIMT", "Events"],
    summary:
      "Serverless GDG BPPIMT event registration platform backed by Firebase Firestore.",
    details: [
      "Handles event sign-ups and participant data cleanly for GDG BPPIMT community drives.",
      "Deployed with Vercel and Render connected to Firebase Firestore for real-time persistence.",
      "Zero-maintenance serverless design built to absorb registration traffic spikes.",
    ],
    stack: ["Vercel", "Render", "Firebase Firestore"],
    featured: true,
  },
];

export const FALLBACK_GITHUB_REPOS: FallbackRepo[] = [
  {
    id: 1,
    name: "SIH26060",
    full_name: "BPPIMTSIH26/SIH26060",
    description:
      "Polar Twin — 3D digital twin & remote operations platform for Maitri & Bharati Antarctic research stations.",
    html_url: "https://github.com/BPPIMTSIH26/SIH26060",
    homepage: "https://ncporpolartwin.vercel.app",
    language: "JavaScript",
    stargazers_count: 12,
    forks_count: 4,
    updated_at: "2026-12-10T10:00:00Z",
    topics: ["threejs", "react-three-fiber", "mongodb", "sih26060", "digital-twin"],
    readme: `# Polar Twin (SIH26060)\n\n3D digital twin and remote operations platform for the **Maitri** and **Bharati** Antarctic research stations.\n\n## Stack\n- React & Three.js / React Three Fiber\n- Node.js & Express\n- MongoDB Atlas\n\n## Live Demo\nhttps://ncporpolartwin.vercel.app`,
  },
  {
    id: 2,
    name: "SmartKrishi",
    full_name: "sayantan-pachal/SmartKrishi",
    description:
      "Full-stack agricultural dashboard with weather advisories & crop disease detection.",
    html_url: "https://github.com/sayantan-pachal",
    homepage: null,
    language: "JavaScript",
    stargazers_count: 5,
    forks_count: 1,
    updated_at: "2026-11-28T08:30:00Z",
    topics: ["react", "tailwind", "vite", "apps-script", "agritech"],
    readme: `# SmartKrishi\n\nFull-stack agricultural dashboard offering weather advisories and crop disease detection.\n\n## Stack\n- React, Vite, Tailwind CSS\n- Google Apps Script & Google Sheets`,
  },
  {
    id: 3,
    name: "LearnStack",
    full_name: "sayantan-pachal/LearnStack",
    description:
      "Collaborative learning platform built with React, custom auth, and Google Sheets backend.",
    html_url: "https://github.com/sayantan-pachal",
    homepage: null,
    language: "JavaScript",
    stargazers_count: 4,
    forks_count: 1,
    updated_at: "2026-11-12T12:15:00Z",
    topics: ["react", "edtech", "google-apps-script"],
    readme: `# LearnStack\n\nCollaborative learning platform with custom authentication and organized study resources.\n\n## Stack\n- React\n- Custom Auth\n- Google Apps Script & Sheets`,
  },
  {
    id: 4,
    name: "CareRoute",
    full_name: "sayantan-pachal/CareRoute",
    description:
      "Digital healthcare coordination platform using the MERN stack and Tailwind CSS.",
    html_url: "https://github.com/sayantan-pachal",
    homepage: null,
    language: "JavaScript",
    stargazers_count: 3,
    forks_count: 0,
    updated_at: "2026-10-20T09:00:00Z",
    topics: ["nodejs", "express", "mongodb", "react", "healthcare"],
    readme: `# CareRoute\n\nDigital healthcare coordination platform built with Node.js, Express, MongoDB Atlas, React, and Tailwind CSS.`,
  },
  {
    id: 5,
    name: "CloudPort",
    full_name: "sayantan-pachal/CloudPort",
    description:
      "Serverless GDG BPPIMT event registration platform deployed on Vercel, Render & Firebase Firestore.",
    html_url: "https://github.com/sayantan-pachal",
    homepage: null,
    language: "TypeScript",
    stargazers_count: 6,
    forks_count: 2,
    updated_at: "2026-10-05T16:45:00Z",
    topics: ["firebase", "firestore", "vercel", "gdg-bppimt"],
    readme: `# CloudPort\n\nServerless GDG BPPIMT event registration platform powered by Vercel, Render, and Firebase Firestore.`,
  },
];

export const VFS_FILES: Record<string, string> = {
  "about.txt": [
    `Name:        ${PORTFOLIO_PROFILE.name}`,
    `Education:   ${PORTFOLIO_PROFILE.education}`,
    `Institution: ${PORTFOLIO_PROFILE.institution} (${PORTFOLIO_PROFILE.university}, ${PORTFOLIO_PROFILE.duration})`,
    `Location:    ${PORTFOLIO_PROFILE.location}`,
    `Website:     ${PORTFOLIO_PROFILE.url}`,
    `GitHub:      ${PORTFOLIO_PROFILE.githubUrl}`,
    `LinkedIn:    ${PORTFOLIO_PROFILE.linkedinUrl}`,
  ].join("\n"),
  "skills.txt": [
    `Languages:   ${PORTFOLIO_PROFILE.skills.languages.join(", ")}`,
    `Frameworks:  ${PORTFOLIO_PROFILE.skills.frameworks.join(", ")}`,
    `Data/Cloud:  ${PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}`,
  ].join("\n"),
  "projects.txt": PROJECTS.map(
    (p, i) =>
      `${i + 1}. ${p.title}${p.code ? ` (${p.code})` : ""} — ${p.category}\n   ${p.summary}\n   Stack: ${p.stack.join(", ")}`
  ).join("\n\n"),
  "contact.txt": [
    `Email:    ${PORTFOLIO_PROFILE.email}`,
    `GitHub:   ${PORTFOLIO_PROFILE.githubUrl}`,
    `LinkedIn: ${PORTFOLIO_PROFILE.linkedinUrl}`,
    `Web:      ${PORTFOLIO_PROFILE.url}`,
  ].join("\n"),
  "readme.md": [
    "# Welcome to SayantanOS Terminal",
    "Type `help` to see available commands.",
    "Try `open projects`, `start resume`, or `cat about.txt`.",
  ].join("\n"),
};

export const OG_CARDS: Record<
  string,
  { badge: string; title: string; subtitle: string; accent: string }
> = {
  home: {
    badge: "SayantanOS • Dual-Shell Web OS",
    title: "Sayantan Pachal",
    subtitle: "B.Tech CSE @ BPPIMT, MAKAUT • Full-Stack, 3D Systems & Hackathons",
    accent: "#22d3ee",
  },
  about: {
    badge: "System Properties",
    title: "About Sayantan Pachal",
    subtitle: "B.Tech CSE (2025–2029) • Howrah / Kolkata, West Bengal",
    accent: "#38bdf8",
  },
  resume: {
    badge: "Document Viewer",
    title: "Resume — Sayantan Pachal",
    subtitle: "Education, Full-Stack & Systems Skills, Featured Projects",
    accent: "#22d3ee",
  },
  projects: {
    badge: "File Explorer",
    title: "Projects & Case Studies",
    subtitle: "Polar Twin, SmartKrishi, LearnStack, CareRoute & CloudPort",
    accent: "#6366f1",
  },
  github: {
    badge: "GitHub Client",
    title: "@sayantan-pachal",
    subtitle: "Public repositories, tech stacks, stars & README previews",
    accent: "#e2e8f0",
  },
  terminal: {
    badge: "PowerShell CLI",
    title: "SayantanOS Terminal",
    subtitle: "Interactive virtual filesystem and OS app launcher",
    accent: "#10b981",
  },
  contact: {
    badge: "Mail & Social",
    title: "Contact Sayantan Pachal",
    subtitle: "Reach out for collaborations, internships & engineering projects",
    accent: "#f43f5e",
  },
};

export function getAppById(id: AppId): OSAppDefinition {
  return APP_REGISTRY[id];
}

export function getProjectBySlug(slug: string): ProjectSummary | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function isValidAppId(value: string): value is AppId {
  return value in APP_REGISTRY;
}

export function getStaticRouteSlugs(): string[][] {
  return [
    [],
    ...OS_APPS.map((app) => [app.id]),
    ...PROJECTS.map((project) => ["projects", project.slug]),
  ];
}
