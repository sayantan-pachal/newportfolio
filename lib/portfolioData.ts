import { WALLPAPERS, type WallpaperDefinition } from "./wallpapers";
export { WALLPAPERS, type WallpaperDefinition };

export type AppId =
  | "about"
  | "reader"
  | "projects"
  | "github"
  | "terminal"
  | "browser"
  | "music"
  | "video"
  | "contact"
  | "settings";

export type ProjectCategory =
  | "Full-Stack"
  | "Systems & 3D"
  | "Hackathons"
  | "Mini-Apps";

export type DocumentCategory =
  | "resume"
  | "certification"
  | "experience"
  | "project"
  | "other";

export type AccentColorId =
  | "blue"
  | "cyan"
  | "indigo"
  | "violet"
  | "emerald"
  | "rose";

export interface AccentPreset {
  id: AccentColorId;
  label: string;
  accent: string;
  hover: string;
  softDark: string;
  softLight: string;
  ring: string;
}

export interface OSAppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  route: string;
  description: string;
  showOnDesktop: boolean;
  pinnedOnTaskbar: boolean;
  pinnedOnDock: boolean;
  accentColor: string;
  defaultSize: { width: number; height: number };
  defaultPosition: { x: number; y: number };
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  branch: string;
  year: string;
  details: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  duration: string;
  description: string;
  documentId?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  shortName: string;
  issuer: string;
  issuerDetail: string;
  date: string;
  credentialId?: string;
  verifyUrl: string;
  documentId?: string;
}

export interface BadgeItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credlyId: string;
  verifyUrl: string;
}

export interface AchievementItem {
  id: string;
  name: string;
  award: string;
  year: string;
}

export interface SocialLinkItem {
  id: string;
  social: string;
  username: string;
  label: string;
  url: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  fileName: string;
  url: string;
  category: DocumentCategory;
  issuer?: string;
  date?: string;
  sizeLabel?: string;
  credentialId?: string;
  verifyUrl?: string;
  description?: string;
  pinnedToQuickAccess?: boolean;
  relatedProjectId?: string;
  relatedCertId?: string;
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
  thumbnailUrl?: string;
  featured: boolean;
  status: string;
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

export const RESUME_DOC_ID = "sayantan-pachal-resume";

export const ACCENT_PRESETS: Record<AccentColorId, AccentPreset> = {
  blue: {
    id: "blue",
    label: "Windows Blue",
    accent: "#0078d4",
    hover: "#1a88e0",
    softDark: "rgba(0, 120, 212, 0.22)",
    softLight: "rgba(0, 120, 212, 0.14)",
    ring: "#60cdff",
  },
  cyan: {
    id: "cyan",
    label: "Fluent Cyan",
    accent: "#0891b2",
    hover: "#06b6d4",
    softDark: "rgba(34, 211, 238, 0.18)",
    softLight: "rgba(8, 145, 178, 0.14)",
    ring: "#67e8f9",
  },
  indigo: {
    id: "indigo",
    label: "Royal Indigo",
    accent: "#4f46e5",
    hover: "#6366f1",
    softDark: "rgba(99, 102, 241, 0.22)",
    softLight: "rgba(79, 70, 229, 0.14)",
    ring: "#a5b4fc",
  },
  violet: {
    id: "violet",
    label: "Orchid Violet",
    accent: "#7c3aed",
    hover: "#8b5cf6",
    softDark: "rgba(139, 92, 246, 0.22)",
    softLight: "rgba(124, 58, 237, 0.14)",
    ring: "#c4b5fd",
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    accent: "#059669",
    hover: "#10b981",
    softDark: "rgba(16, 185, 129, 0.2)",
    softLight: "rgba(5, 150, 105, 0.14)",
    ring: "#6ee7b7",
  },
  rose: {
    id: "rose",
    label: "Coral Rose",
    accent: "#e11d48",
    hover: "#f43f5e",
    softDark: "rgba(244, 63, 94, 0.2)",
    softLight: "rgba(225, 29, 72, 0.14)",
    ring: "#fda4af",
  },
};

export const PORTFOLIO_PROFILE = {
  name: "Sayantan Pachal",
  nickname: "Niku",
  osName: "SayantanOS",
  osBuild: "24H2 (26100.1)",
  title: "Sayantan Pachal | OS Portfolio",
  role: "Computer Science & Engineering Student | Full-Stack Developer",
  education: "Bachelor of Technology (B.Tech), Computer Science & Engineering",
  institution: "B. P. Poddar Institute of Management and Technology (BPPIMT)",
  university: "MAKAUT",
  duration: "2025-Present",
  location: "Howrah, West Bengal, India",
  availability: "Open to internships & part-time roles",
  contactIntro:
    "Open to internships, collaborations, and freelance opportunities. Let's connect!",
  url: "https://www.sayantanpachal.me",
  email: "pachalsayantan@gmail.com",
  githubUsername: "sayantan-pachal",
  githubUrl: "https://github.com/sayantan-pachal",
  linkedinUsername: "sayantan-pachal",
  linkedinUrl: "https://linkedin.com/in/sayantan-pachal",
  twitterUrl: "https://twitter.com/sayantan_pachal",
  credlyUrl: "https://www.credly.com/users/sayantan_pachal",
  resumePath: "/documents/sayantan-pachal-resume.pdf",
  profilePhoto: "/images/profile/sayantan-intro.jpg",
  aboutPhoto: "/images/profile/sayantan-about.jpg",
  description:
    "Portfolio of Sayantan Pachal, a Computer Science & Engineering student at BPPIMT (MAKAUT) building full-stack projects with React, Node.js, Java, Python, and Tailwind CSS.",
  bio: "I build clean, performant applications and love turning ideas into working products. I enjoy competitive programming, open-source contributions, and exploring ML models.",
  aboutParagraphs: [
    "I'm a Computer Science Engineering student and Full-Stack Developer who got into this field because I genuinely enjoy solving problems through code. My journey started with Data Structures and Algorithms using Java and C++, focusing on understanding how systems work at a fundamental level before writing code.",
    "As I progressed, I moved into full-stack development with React, Node.js, and Python. Building SmartKrishi taught me to optimize front-end performance for slower connections, reaching a 95+ Google Lighthouse score by keeping the end user in mind.",
    "More recently, I have been developing LearnStack, a collaborative learning platform built with serverless tooling like Google Apps Script and Python. Outside of code, I play cricket competitively, play chess seriously, and spend time with music.",
  ],
  hobbies: [
    "Playing chess seriously (strategic thinking)",
    "Playing cricket competitively (teamwork and handling pressure)",
    "Listening to and playing music",
    "Practicing spoken English with an American accent",
  ],
  skills: {
    languages: ["C", "C++", "C#", "Python", "Java", "JavaScript"],
    frameworks: [
      "React",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "REST APIs",
      "Flask",
      "Django",
      "Three.js",
      "React Three Fiber",
    ],
    databasesAndCloud: [
      "Git",
      "GitHub",
      "Linux",
      "MongoDB",
      "Google Apps Script",
      "Google Sheets",
      "Firebase Firestore",
      "Vercel",
    ],
  },
  allSkills: [
    "C",
    "C++",
    "C#",
    "Python",
    "Java",
    "JavaScript",
    "React",
    "Tailwind CSS",
    "Node.js",
    "Express.js",
    "REST APIs",
    "Flask",
    "Django",
    "Three.js",
    "React Three Fiber",
    "Git",
    "GitHub",
    "Linux",
    "MongoDB",
    "Google Apps Script",
    "Google Sheets",
    "Firebase Firestore",
    "Vercel",
  ],
} as const;

export const EDUCATION: EducationItem[] = [
  {
    id: "bppimt",
    institution:
      "B. P. Poddar Institute of Management and Technology (BPPIMT) - MAKAUT",
    degree: "Bachelor of Technology (B.Tech)",
    branch: "Computer Science & Engineering",
    year: "2025-Present",
    details: ["Relevant courses: Data Structures, OS, DBMS, Web Dev"],
  },
  {
    id: "psv-hs",
    institution: "Pancharul Srihari Vidyamandir",
    degree: "11th Standard - 12th Standard",
    branch: "Science (Phy, Chem, Math, Bio)",
    year: "2022-2024",
    details: [],
  },
  {
    id: "psv-school",
    institution: "Pancharul Srihari Vidyamandir",
    degree: "5th Standard - 10th Standard",
    branch: "Schooling (Phy, Math, Geo, His, Bio)",
    year: "2016-2022",
    details: [],
  },
];

// Kept empty intentionally — no internship/work entries were present in the legacy portfolio
export const EXPERIENCE: ExperienceItem[] = [];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "block-science-2019",
    name: "Block-level Science Competition",
    award: "Winner of 1st Place",
    year: "2019",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "cert-django-sql",
    name: "Django Application Development with SQL and Databases",
    shortName: "Django, SQL & Databases",
    issuer: "Coursera",
    issuerDetail: "IBM via Coursera",
    date: "November 14, 2026",
    credentialId: "IZQHMQ0A8Q0X",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/IZQHMQ0A8Q0X",
    documentId: "coursera-django-sql-databases",
  },
  {
    id: "cert-node-express",
    name: "Developing Back-End Apps with Node.js and Express",
    shortName: "Back-End with Node & Express",
    issuer: "Coursera",
    issuerDetail: "IBM via Coursera",
    date: "July 29, 2026",
    credentialId: "H8L89MIVO0GY",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/H8L89MIVO0GY",
    documentId: "coursera-node-express-backend",
  },
  {
    id: "cert-react-frontend",
    name: "Developing Front-End Apps with React",
    shortName: "Front-End with React",
    issuer: "Coursera",
    issuerDetail: "IBM via Coursera",
    date: "January 26, 2026",
    credentialId: "TZ9AZMFQUZWQ",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/TZ9AZMFQUZWQ",
    documentId: "coursera-react-frontend",
  },
  {
    id: "cert-fcc-js",
    name: "JavaScript Algorithms and Data Structures Developer Certification",
    shortName: "JS Algorithms & Data Structures",
    issuer: "freeCodeCamp",
    issuerDetail: "freeCodeCamp",
    date: "August 2, 2025",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/javascript-algorithms-and-data-structures-v8",
    documentId: "freecodecamp-javascript-algorithms",
  },
  {
    id: "cert-fcc-python",
    name: "Scientific Computing with Python Developer Certification",
    shortName: "Scientific Computing with Python",
    issuer: "freeCodeCamp",
    issuerDetail: "freeCodeCamp",
    date: "June 9, 2025",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/scientific-computing-with-python-v7",
    documentId: "freecodecamp-scientific-computing-python",
  },
  {
    id: "cert-fcc-responsive",
    name: "Responsive Web Design Developer Certification",
    shortName: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issuerDetail: "freeCodeCamp",
    date: "May 11, 2025",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/responsive-web-design",
    documentId: "freecodecamp-responsive-web-design",
  },
  {
    id: "cert-fcc-csharp",
    name: "Foundational C# with Microsoft Developer Certification",
    shortName: "Foundational C# with Microsoft",
    issuer: "freeCodeCamp",
    issuerDetail: "freeCodeCamp",
    date: "September 28, 2024",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/foundational-c-sharp-with-microsoft",
    documentId: "freecodecamp-foundational-csharp",
  },
];

export const BADGES: BadgeItem[] = [
  {
    id: "badge-node-express",
    name: "Node and Express Essentials",
    issuer: "Coursera",
    date: "July 29, 2026",
    credlyId: "d7da51cc-9ed4-4b9d-8209-910e06ca4c0a",
    verifyUrl:
      "https://www.credly.com/badges/d7da51cc-9ed4-4b9d-8209-910e06ca4c0a",
  },
  {
    id: "badge-python-ds-ai",
    name: "Python for Data Science and AI",
    issuer: "Coursera",
    date: "May 24, 2026",
    credlyId: "dafc57f1-d533-4680-9ddf-e7950b4b89f5",
    verifyUrl:
      "https://www.credly.com/badges/dafc57f1-d533-4680-9ddf-e7950b4b89f5",
  },
  {
    id: "badge-react-v2",
    name: "Front-end Development with React V2",
    issuer: "Coursera",
    date: "Jan 26, 2026",
    credlyId: "7c1d1546-b48c-417f-9cb0-02494174ac6a",
    verifyUrl:
      "https://www.credly.com/badges/7c1d1546-b48c-417f-9cb0-02494174ac6a",
  },
  {
    id: "badge-git-github",
    name: "Git and GitHub Essentials",
    issuer: "Coursera",
    date: "Jan 3, 2026",
    credlyId: "3b951a91-58f3-4550-a5df-51c97ee795a0",
    verifyUrl:
      "https://www.credly.com/badges/3b951a91-58f3-4550-a5df-51c97ee795a0",
  },
  {
    id: "badge-html-css-js",
    name: "Introduction to HTML, CSS, & JavaScript",
    issuer: "Coursera",
    date: "Dec 24, 2025",
    credlyId: "c4a6a122-eba7-488c-93ab-4142c45cdc63",
    verifyUrl:
      "https://www.credly.com/badges/c4a6a122-eba7-488c-93ab-4142c45cdc63",
  },
  {
    id: "badge-cloud-computing",
    name: "Introduction to Cloud Computing",
    issuer: "Coursera",
    date: "Dec 21, 2025",
    credlyId: "a22cf85a-701a-4301-beca-ce9ea4c7a8dc",
    verifyUrl:
      "https://www.credly.com/badges/a22cf85a-701a-4301-beca-ce9ea4c7a8dc",
  },
  {
    id: "badge-software-eng",
    name: "Software Engineering Essentials",
    issuer: "Coursera",
    date: "Nov 29, 2025",
    credlyId: "2d7d6212-ae6a-44ce-a796-eb9775efd202",
    verifyUrl:
      "https://www.credly.com/badges/2d7d6212-ae6a-44ce-a796-eb9775efd202",
  },
];

export const SOCIALS: SocialLinkItem[] = [
  {
    id: "github",
    social: "GitHub",
    username: "sayantan-pachal",
    label: "View",
    url: "https://github.com/sayantan-pachal",
  },
  {
    id: "linkedin",
    social: "LinkedIn",
    username: "sayantan-pachal",
    label: "Connect on",
    url: "https://linkedin.com/in/sayantan-pachal",
  },
  {
    id: "twitter",
    social: "Twitter",
    username: "sayantan_pachal",
    label: "Follow on",
    url: "https://twitter.com/sayantan_pachal",
  },
  {
    id: "instagram",
    social: "Instagram",
    username: "sayantan_pachal",
    label: "Follow on",
    url: "https://instagram.com/sayantan_pachal",
  },
  {
    id: "facebook",
    social: "Facebook",
    username: "pachal.sayantan",
    label: "Follow on",
    url: "https://facebook.com/pachal.sayantan",
  },
  {
    id: "discord",
    social: "Discord",
    username: "sayantan_pachal",
    label: "Connect on",
    url: "https://discord.com/users/1078352503973871626",
  },
];

// Real file sizes read from disk in public/documents/
export const DOCUMENTS: DocumentItem[] = [
  {
    id: RESUME_DOC_ID,
    title: "Sayantan Pachal - Resume",
    fileName: "Resume.pdf",
    url: "/documents/sayantan-pachal-resume.pdf",
    category: "resume",
    issuer: "Sayantan Pachal",
    sizeLabel: "81 KB",
    description:
      "Latest resume covering education at BPPIMT (MAKAUT), technical skills, projects, and certifications.",
    pinnedToQuickAccess: true,
  },
  {
    id: "coursera-django-sql-databases",
    title: "Django Application Development with SQL and Databases",
    fileName: "Coursera Django SQL and Databases.pdf",
    url: "/documents/coursera-django-sql-databases.pdf",
    category: "certification",
    issuer: "IBM via Coursera",
    date: "November 14, 2026",
    sizeLabel: "320 KB",
    credentialId: "IZQHMQ0A8Q0X",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/IZQHMQ0A8Q0X",
    description:
      "Course certificate issued by IBM via Coursera for Django, SQL, and relational database development.",
    pinnedToQuickAccess: true,
    relatedCertId: "cert-django-sql",
  },
  {
    id: "coursera-node-express-backend",
    title: "Developing Back-End Apps with Node.js and Express",
    fileName: "Coursera Back-End.pdf",
    url: "/documents/coursera-node-express-backend.pdf",
    category: "certification",
    issuer: "IBM via Coursera",
    date: "July 29, 2026",
    sizeLabel: "303 KB",
    credentialId: "H8L89MIVO0GY",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/H8L89MIVO0GY",
    description:
      "Course certificate issued by IBM via Coursera covering Node.js, Express, and REST APIs.",
    pinnedToQuickAccess: true,
    relatedCertId: "cert-node-express",
  },
  {
    id: "coursera-react-frontend",
    title: "Developing Front-End Apps with React",
    fileName: "Coursera Front-End.pdf",
    url: "/documents/coursera-react-frontend.pdf",
    category: "certification",
    issuer: "IBM via Coursera",
    date: "January 26, 2026",
    sizeLabel: "315 KB",
    credentialId: "TZ9AZMFQUZWQ",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/verify/TZ9AZMFQUZWQ",
    description:
      "Course certificate issued by IBM via Coursera for front-end development with React.",
    pinnedToQuickAccess: true,
    relatedCertId: "cert-react-frontend",
  },
  {
    id: "freecodecamp-javascript-algorithms",
    title: "JavaScript Algorithms and Data Structures",
    fileName: "Freecodecamp JavaScript.pdf",
    url: "/documents/freecodecamp-javascript-algorithms.pdf",
    category: "certification",
    issuer: "freeCodeCamp",
    date: "August 2, 2025",
    sizeLabel: "97 KB",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/javascript-algorithms-and-data-structures-v8",
    description:
      "Developer certification from freeCodeCamp covering JavaScript algorithms and data structures.",
    pinnedToQuickAccess: false,
    relatedCertId: "cert-fcc-js",
  },
  {
    id: "freecodecamp-scientific-computing-python",
    title: "Scientific Computing with Python",
    fileName: "Freecodecamp python.pdf",
    url: "/documents/freecodecamp-scientific-computing-python.pdf",
    category: "certification",
    issuer: "freeCodeCamp",
    date: "June 9, 2025",
    sizeLabel: "95 KB",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/scientific-computing-with-python-v7",
    description:
      "Developer certification from freeCodeCamp covering Python fundamentals and scientific computing.",
    pinnedToQuickAccess: false,
    relatedCertId: "cert-fcc-python",
  },
  {
    id: "freecodecamp-responsive-web-design",
    title: "Responsive Web Design",
    fileName: "Freecodecamp responsive.pdf",
    url: "/documents/freecodecamp-responsive-web-design.pdf",
    category: "certification",
    issuer: "freeCodeCamp",
    date: "May 11, 2025",
    sizeLabel: "92 KB",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/responsive-web-design",
    description:
      "Developer certification from freeCodeCamp covering HTML, CSS, and responsive layouts.",
    pinnedToQuickAccess: false,
    relatedCertId: "cert-fcc-responsive",
  },
  {
    id: "freecodecamp-foundational-csharp",
    title: "Foundational C# with Microsoft",
    fileName: "Freecodecamp Microsoft C sharp.pdf",
    url: "/documents/freecodecamp-foundational-csharp.pdf",
    category: "certification",
    issuer: "freeCodeCamp",
    date: "September 28, 2024",
    sizeLabel: "88 KB",
    verifyUrl:
      "https://www.freecodecamp.org/certification/sayantan_pachal/foundational-c-sharp-with-microsoft",
    description:
      "Developer certification from freeCodeCamp and Microsoft covering foundational C#.",
    pinnedToQuickAccess: false,
    relatedCertId: "cert-fcc-csharp",
  },
];

export const OS_APPS: OSAppDefinition[] = [
  {
    id: "about",
    name: "About Me",
    shortName: "About",
    route: "/about",
    description:
      "System Properties & device specs: education, skills, achievements, certifications, and badges.",
    showOnDesktop: true,
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#38bdf8",
    defaultSize: { width: 980, height: 660 },
    defaultPosition: { x: 112, y: 26 },
  },
  {
    id: "reader",
    name: "Adobe Acrobat",
    shortName: "Acrobat",
    route: "/reader",
    description:
      "Multi-tab PDF reader with Quick Access, Recent documents, and Resume viewer.",
    showOnDesktop: true,
    pinnedOnTaskbar: false,
    pinnedOnDock: true,
    accentColor: "#FA0F00",
    defaultSize: { width: 960, height: 610 },
    defaultPosition: { x: 162, y: 34 },
  },
  {
    id: "projects",
    name: "File Explorer",
    shortName: "Explorer",
    route: "/explorer",
    description:
      "Windows 11 File Explorer with Home, Projects, Documents, and Certifications folders.",
    showOnDesktop: true,
    pinnedOnTaskbar: false,
    pinnedOnDock: true,
    accentColor: "#f5b82e",
    defaultSize: { width: 980, height: 590 },
    defaultPosition: { x: 148, y: 44 },
  },
  {
    id: "github",
    name: "GitHub",
    shortName: "GitHub",
    route: "/github",
    description:
      "Public repositories, language tags, stars, and README previews.",
    showOnDesktop: true,
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#e2e8f0",
    defaultSize: { width: 860, height: 540 },
    defaultPosition: { x: 192, y: 56 },
  },
  {
    id: "terminal",
    name: "Terminal",
    shortName: "Terminal",
    route: "/terminal",
    description:
      "Interactive PowerShell-styled CLI with virtual files and app launchers.",
    showOnDesktop: true,
    pinnedOnTaskbar: true,
    pinnedOnDock: false,
    accentColor: "#10b981",
    defaultSize: { width: 780, height: 500 },
    defaultPosition: { x: 212, y: 70 },
  },
  {
    id: "browser",
    name: "Browser",
    shortName: "Browser",
    route: "/browser",
    description:
      "Multi-tab in-OS web browser with live embeds, smart link previews, bookmarks, and history.",
    showOnDesktop: true,
    pinnedOnTaskbar: true,
    pinnedOnDock: true,
    accentColor: "#0ea5e9",
    defaultSize: { width: 1020, height: 660 },
    defaultPosition: { x: 104, y: 26 },
  },
  {
    id: "music",
    name: "Music",
    shortName: "Music",
    route: "/music",
    description:
      "YouTube Music & Windows 11 Media Player with curated tracks, queue, shuffle, and local audio support.",
    showOnDesktop: true,
    pinnedOnTaskbar: false,
    pinnedOnDock: false,
    accentColor: "#ec4899",
    defaultSize: { width: 980, height: 650 },
    defaultPosition: { x: 120, y: 30 },
  },
  {
    id: "video",
    name: "Videos",
    shortName: "Videos",
    route: "/videos",
    description:
      "Clean Windows 11 video player supporting local .mp4/.webm files, drag-and-drop, and YouTube links.",
    showOnDesktop: true,
    pinnedOnTaskbar: false,
    pinnedOnDock: false,
    accentColor: "#6366f1",
    defaultSize: { width: 960, height: 620 },
    defaultPosition: { x: 140, y: 38 },
  },
  {
    id: "contact",
    name: "Contact",
    shortName: "Mail",
    route: "/contact",
    description:
      "In-OS mail composer with validated form, copyable email, and social profiles.",
    showOnDesktop: true,
    pinnedOnTaskbar: false,
    pinnedOnDock: true,
    accentColor: "#38bdf8",
    defaultSize: { width: 960, height: 640 },
    defaultPosition: { x: 132, y: 34 },
  },
  {
    id: "settings",
    name: "Settings",
    shortName: "Settings",
    route: "/settings",
    description:
      "Personalize wallpaper, Dark/Light theme, accent color, transparency, taskbar, and defaults.",
    showOnDesktop: false,
    pinnedOnTaskbar: false,
    pinnedOnDock: false,
    accentColor: "#60cdff",
    defaultSize: { width: 920, height: 580 },
    defaultPosition: { x: 168, y: 48 },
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
      "3D digital twin and remote operations platform for Maitri and Bharati Antarctic research stations.",
    details: [
      "Built for Smart India Hackathon problem statement SIH26060 targeting NCPOR Antarctic operations.",
      "Interactive 3D station visualization using Three.js and React Three Fiber.",
      "Backend API powered by Node.js, Express, and MongoDB Atlas.",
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
    status: "SIH26060",
  },
  {
    slug: "smartkrishi",
    title: "SmartKrishi",
    category: "Full-Stack",
    tags: ["AgriTech", "Weather", "Apps Script"],
    summary:
      "Smart farming web application built with React and Google Apps Script for crop tracking, farm health, and weather insights.",
    details: [
      "Helps farmers manage crops, monitor farm health, track harvest schedules, and view real-time weather insights.",
      "Optimized for slower rural connections, achieving a 95+ Google Lighthouse score.",
      "Built with React, Google Apps Script, Google Sheets, and REST APIs.",
    ],
    stack: ["React", "Google Apps Script", "Google Sheets", "REST APIs"],
    githubUrl: "https://github.com/sayantan-pachal/SmartKrishi",
    liveUrl: "https://smartkrishifarming.vercel.app/",
    thumbnailUrl: "/images/projects/smartkrishi.png",
    featured: true,
    status: "Complete",
  },
  {
    slug: "paradise-nursery",
    title: "Paradise Nursery",
    category: "Full-Stack",
    tags: ["E-Commerce", "React", "Tailwind CSS"],
    summary:
      "Responsive plant e-commerce frontend built with React, Tailwind CSS, and component-based state.",
    details: [
      "Built as part of the IBM Developing Front-End Apps with React course.",
      "Component-based architecture designed for fast rendering across desktop and mobile.",
      "Deployed on Vercel.",
    ],
    stack: ["React", "Tailwind CSS", "Vercel", "Responsive"],
    githubUrl:
      "https://github.com/sayantan-pachal/Developing-Front-End-Apps-with-React-IBM",
    liveUrl: "https://paradisenurseryspachal.vercel.app/",
    thumbnailUrl: "/images/projects/paradise-nursery.png",
    featured: true,
    status: "Complete",
  },
  {
    slug: "learnstack",
    title: "LearnStack",
    category: "Full-Stack",
    tags: ["EdTech", "Collaboration", "React"],
    summary:
      "Student-focused learning companion with organized study resources, programming fundamentals, and guided paths.",
    details: [
      "Collaborative learning platform aimed at streamlining study resources and skill tracking.",
      "Built with HTML, CSS, JavaScript, React, and Git.",
    ],
    stack: ["HTML", "CSS", "JavaScript", "React", "Git"],
    githubUrl: "https://github.com/sayantan-pachal/LearnStack-learning-companion",
    liveUrl: "https://learnstacklearning.vercel.app/",
    thumbnailUrl: "/images/projects/learnstack.png",
    featured: true,
    status: "Undergoing",
  },
  {
    slug: "financedash-ui",
    title: "FinanceDash UI",
    category: "Full-Stack",
    tags: ["Finance", "Dashboard", "Context API"],
    summary:
      "Personal finance dashboard with role-based access control, interactive analytics, and persistent local storage.",
    details: [
      "Features transaction management, analytics views, and responsive data visualization.",
      "Built with React, Tailwind CSS, Context API, and Vite.",
    ],
    stack: ["React", "Tailwind CSS", "Context API", "Vite"],
    githubUrl: "https://github.com/sayantan-pachal/FinanceDash-UI-Dashboard",
    liveUrl: "https://finance-dash-ui-dashboard.vercel.app",
    thumbnailUrl: "/images/projects/financedashui.png",
    featured: true,
    status: "Complete",
  },
  {
    slug: "careroute",
    title: "CareRoute",
    category: "Full-Stack",
    tags: ["Healthcare", "MERN"],
    summary:
      "Digital healthcare coordination platform connecting patients and care workflows.",
    details: [
      "Full-stack architecture built with Node.js, Express, MongoDB Atlas, React, and Tailwind CSS.",
    ],
    stack: ["Node.js", "Express", "MongoDB Atlas", "React", "Tailwind CSS"],
    featured: true,
    status: "In Portfolio",
  },
  {
    slug: "cloudport",
    title: "CloudPort",
    category: "Hackathons",
    tags: ["Serverless", "GDG BPPIMT", "Firestore"],
    summary:
      "Serverless GDG BPPIMT event registration platform backed by Firebase Firestore.",
    details: [
      "Deployed across Vercel and Render connected to Firebase Firestore.",
    ],
    stack: ["Vercel", "Render", "Firebase Firestore"],
    featured: true,
    status: "Shipped",
  },
  {
    slug: "25-5-clock",
    title: "25 + 5 Clock",
    category: "Mini-Apps",
    tags: ["React", "Timer", "FCC"],
    summary:
      "Pomodoro-style productivity timer engineered with React and custom CSS.",
    details: [
      "Alternates between focused work sessions and short breaks with precise state updates.",
    ],
    stack: ["React", "CSS", "JavaScript"],
    githubUrl:
      "https://github.com/sayantan-pachal/FCC_Project/tree/main/10.25%20%2B%205%20Clock",
    liveUrl: "https://sayantan-pachal.github.io/FCC_Project/10.25%20+%205%20Clock/",
    thumbnailUrl: "/images/projects/25-5-clock.jpg",
    featured: false,
    status: "Complete",
  },
  {
    slug: "javascript-calculator",
    title: "JavaScript Calculator",
    category: "Mini-Apps",
    tags: ["React", "FCC"],
    summary:
      "Digital calculator supporting arithmetic operations, parentheses, decimals, and backspace.",
    details: ["Built with React, CSS, and JavaScript."],
    stack: ["React", "CSS", "JavaScript"],
    githubUrl:
      "https://github.com/sayantan-pachal/FCC_Project/tree/main/09.JavaScript%20Calculator",
    liveUrl:
      "https://sayantan-pachal.github.io/FCC_Project/09.JavaScript%20Calculator/",
    thumbnailUrl: "/images/projects/javascript-calculator.jpg",
    featured: false,
    status: "Complete",
  },
  {
    slug: "tic-tac-toe-game",
    title: "Tic-Tac-Toe Game",
    category: "Mini-Apps",
    tags: ["React", "Game", "FCC"],
    summary:
      "Interactive Tic-Tac-Toe game with automatic winner detection, turn switching, and reset.",
    details: ["Built with React, CSS, and JavaScript."],
    stack: ["React", "CSS", "JavaScript"],
    githubUrl:
      "https://github.com/sayantan-pachal/FCC_Project/tree/main/08.Tic-Tac-Toe%20Game",
    liveUrl:
      "https://sayantan-pachal.github.io/FCC_Project/08.Tic-Tac-Toe%20Game/",
    thumbnailUrl: "/images/projects/tic-tac-toe-game.jpg",
    featured: false,
    status: "Complete",
  },
  {
    slug: "drum-machine",
    title: "Drum Machine",
    category: "Mini-Apps",
    tags: ["React", "Audio API", "FCC"],
    summary:
      "Keyboard-enabled beat pad built to experiment with audio playback in React.",
    details: ["Supports keyboard shortcuts and clickable audio pads."],
    stack: ["React", "CSS", "Audio API"],
    githubUrl:
      "https://github.com/sayantan-pachal/FCC_Project/tree/main/11.Drum%20Machine",
    liveUrl: "https://sayantan-pachal.github.io/FCC_Project/11.Drum%20Machine",
    featured: false,
    status: "Complete",
  },
  {
    slug: "city-skyline",
    title: "City Skyline CSS Experiment",
    category: "Mini-Apps",
    tags: ["HTML", "CSS"],
    summary:
      "Layered city skyline with automatic theme switching built using pure CSS.",
    details: ["Created as part of the freeCodeCamp Responsive Web Design track."],
    stack: ["HTML", "CSS"],
    githubUrl:
      "https://github.com/sayantan-pachal/FCC_Project/tree/main/06.City%20Skyline",
    liveUrl: "https://sayantan-pachal.github.io/FCC_Project/06.City%20Skyline",
    featured: false,
    status: "Complete",
  },
  {
    slug: "404-valentine-not-found",
    title: "404-valentine-not-found",
    category: "Mini-Apps",
    tags: ["HTML", "CSS", "JavaScript"],
    summary: "Playful Valentine's Day themed 404 page.",
    details: ["Lightweight static page using HTML, CSS, and JavaScript."],
    stack: ["HTML", "CSS", "JavaScript"],
    githubUrl:
      "https://github.com/sayantan-pachal/choses_speciales/tree/main/404-valentine-not-found",
    liveUrl:
      "https://sayantan-pachal.github.io/choses_speciales/404-valentine-not-found",
    featured: false,
    status: "Complete",
  },
  {
    slug: "random-quote-generator",
    title: "Random Quote Generator",
    category: "Mini-Apps",
    tags: ["React", "CSS"],
    summary: "Generates random quotes with smooth UI transitions.",
    details: [
      "Legacy portfolio data contained placeholder URLs for this item, so links are intentionally omitted until updated.",
    ],
    stack: ["React", "CSS"],
    thumbnailUrl: "/images/projects/random-quote-machine.jpg",
    featured: false,
    status: "Complete",
  },
];

export const FALLBACK_GITHUB_REPOS: FallbackRepo[] = [
  {
    id: 1,
    name: "SIH26060",
    full_name: "BPPIMTSIH26/SIH26060",
    description:
      "Polar Twin — 3D digital twin and remote operations platform for Maitri and Bharati Antarctic research stations.",
    html_url: "https://github.com/BPPIMTSIH26/SIH26060",
    homepage: "https://ncporpolartwin.vercel.app",
    language: "JavaScript",
    stargazers_count: 12,
    forks_count: 4,
    updated_at: "2026-12-10T10:00:00Z",
    topics: ["threejs", "react-three-fiber", "mongodb", "sih26060"],
    readme: `# Polar Twin (SIH26060)\n\n3D digital twin and remote operations platform for Maitri and Bharati Antarctic research stations.\n\n## Live Demo\nhttps://ncporpolartwin.vercel.app`,
  },
  {
    id: 2,
    name: "SmartKrishi",
    full_name: "sayantan-pachal/SmartKrishi",
    description:
      "Smart farming web application built with React and Google Apps Script (95+ Lighthouse score).",
    html_url: "https://github.com/sayantan-pachal/SmartKrishi",
    homepage: "https://smartkrishifarming.vercel.app/",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-11-28T08:30:00Z",
    topics: ["react", "google-apps-script", "google-sheets", "rest-api"],
    readme: `# SmartKrishi\n\nHelps farmers manage crops, monitor farm health, track harvest schedules, and view real-time weather insights.\n\n## Live Demo\nhttps://smartkrishifarming.vercel.app/`,
  },
  {
    id: 3,
    name: "Developing-Front-End-Apps-with-React-IBM",
    full_name: "sayantan-pachal/Developing-Front-End-Apps-with-React-IBM",
    description:
      "Paradise Nursery — Responsive e-commerce frontend built with React and Tailwind CSS.",
    html_url:
      "https://github.com/sayantan-pachal/Developing-Front-End-Apps-with-React-IBM",
    homepage: "https://paradisenurseryspachal.vercel.app/",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-01-26T08:00:00Z",
    topics: ["react", "tailwindcss", "vercel", "ecommerce"],
    readme: `# Paradise Nursery\n\nFully responsive e-commerce frontend for plant enthusiasts built with React and Tailwind CSS.\n\n## Live Demo\nhttps://paradisenurseryspachal.vercel.app/`,
  },
  {
    id: 4,
    name: "LearnStack-learning-companion",
    full_name: "sayantan-pachal/LearnStack-learning-companion",
    description:
      "Student-focused educational web app with organized study resources and guided learning paths.",
    html_url: "https://github.com/sayantan-pachal/LearnStack-learning-companion",
    homepage: "https://learnstacklearning.vercel.app/",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-11-12T12:15:00Z",
    topics: ["react", "edtech", "javascript"],
    readme: `# LearnStack\n\nCollaborative learning companion with organized study resources and programming fundamentals.\n\n## Live Demo\nhttps://learnstacklearning.vercel.app/`,
  },
  {
    id: 5,
    name: "FinanceDash-UI-Dashboard",
    full_name: "sayantan-pachal/FinanceDash-UI-Dashboard",
    description:
      "Personal finance dashboard with role-based access control, analytics, and local storage persistence.",
    html_url: "https://github.com/sayantan-pachal/FinanceDash-UI-Dashboard",
    homepage: "https://finance-dash-ui-dashboard.vercel.app",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-10-20T09:00:00Z",
    topics: ["react", "tailwindcss", "context-api", "vite"],
    readme: `# FinanceDash UI\n\nModern personal finance dashboard built with React, Tailwind CSS, Context API, and Vite.\n\n## Live Demo\nhttps://finance-dash-ui-dashboard.vercel.app`,
  },
  {
    id: 6,
    name: "FCC_Project",
    full_name: "sayantan-pachal/FCC_Project",
    description:
      "freeCodeCamp project collection including 25+5 Clock, JavaScript Calculator, Tic-Tac-Toe, Drum Machine, and City Skyline.",
    html_url: "https://github.com/sayantan-pachal/FCC_Project",
    homepage: null,
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2025-08-02T10:00:00Z",
    topics: ["freecodecamp", "react", "javascript", "css"],
    readme: `# freeCodeCamp Projects\n\n- 25 + 5 Clock\n- JavaScript Calculator\n- Tic-Tac-Toe Game\n- Drum Machine\n- City Skyline`,
  },
];

export const VFS_FILES: Record<string, string> = {
  "about.txt": [
    `Name:         ${PORTFOLIO_PROFILE.name} (${PORTFOLIO_PROFILE.nickname})`,
    `Role:         ${PORTFOLIO_PROFILE.role}`,
    `Location:     ${PORTFOLIO_PROFILE.location}`,
    `Availability: ${PORTFOLIO_PROFILE.availability}`,
    `Email:        ${PORTFOLIO_PROFILE.email}`,
    `Website:      ${PORTFOLIO_PROFILE.url}`,
    `GitHub:       ${PORTFOLIO_PROFILE.githubUrl}`,
    `LinkedIn:     ${PORTFOLIO_PROFILE.linkedinUrl}`,
  ].join("\n"),
  "education.md": EDUCATION.map(
    (e) =>
      `## ${e.institution}\n- ${e.degree} — ${e.branch} (${e.year})${
        e.details.length ? `\n- ${e.details.join("; ")}` : ""
      }`
  ).join("\n\n"),
  "skills.txt": [
    `Languages:   ${PORTFOLIO_PROFILE.skills.languages.join(", ")}`,
    `Frameworks:  ${PORTFOLIO_PROFILE.skills.frameworks.join(", ")}`,
    `Tools & DB:  ${PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}`,
  ].join("\n"),
  "certifications.txt": CERTIFICATIONS.map(
    (c, i) =>
      `${i + 1}. ${c.name}\n   Issuer: ${c.issuerDetail} | Date: ${c.date}${
        c.credentialId ? ` | ID: ${c.credentialId}` : ""
      }\n   PDF: ${c.documentId ?? "None"}`
  ).join("\n\n"),
  "documents.txt": DOCUMENTS.map(
    (d, i) => `${i + 1}. ${d.fileName} (${d.sizeLabel ?? ""}) -> id: ${d.id}`
  ).join("\n"),
  "projects.txt": PROJECTS.map(
    (p, i) =>
      `${i + 1}. ${p.title}${p.code ? ` (${p.code})` : ""} — ${p.category} [${p.status}]\n   ${p.summary}`
  ).join("\n\n"),
  "contact.txt": [
    `Email:    ${PORTFOLIO_PROFILE.email}`,
    `Location: ${PORTFOLIO_PROFILE.location}`,
    ...SOCIALS.map((s) => `${s.social.padEnd(9, " ")}: ${s.url}`),
  ].join("\n"),
  "readme.md": [
    "# SayantanOS Terminal",
    "Type `help` for commands.",
    "Try `open resume`, `ls documents`, `certs`, `education`, or `open projects`.",
  ].join("\n"),
};

export const OG_CARDS: Record<
  string,
  { badge: string; title: string; subtitle: string; accent: string }
> = {
  home: {
    badge: "SayantanOS • Dual-Shell Web OS",
    title: "Sayantan Pachal",
    subtitle: "B.Tech CSE @ BPPIMT (MAKAUT) • Full-Stack Developer & AI Enthusiast",
    accent: "#22d3ee",
  },
  about: {
    badge: "System Properties",
    title: "About Sayantan Pachal",
    subtitle: "B.Tech CSE • Education, Skills, Achievements & Certifications",
    accent: "#38bdf8",
  },
  resume: {
    badge: "Adobe Acrobat Reader",
    title: "Sayantan Pachal — Resume",
    subtitle: "Open directly inside SayantanOS Adobe Acrobat PDF Reader",
    accent: "#FA0F00",
  },
  reader: {
    badge: "Adobe Acrobat Reader",
    title: "Documents & Certificates",
    subtitle: "Multi-tab PDF reader with Quick Access and Recent documents",
    accent: "#FA0F00",
  },
  projects: {
    badge: "File Explorer",
    title: "Projects & Documents",
    subtitle: "SmartKrishi, Polar Twin, Paradise Nursery, LearnStack, FinanceDash UI",
    accent: "#f5b82e",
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
    subtitle: "Interactive shell with virtual files and PDF/app launchers",
    accent: "#10b981",
  },
  browser: {
    badge: "In-OS Web Browser",
    title: "SayantanOS Browser",
    subtitle: "Multi-tab Edge-style browser with smart link previews, bookmarks & history",
    accent: "#0ea5e9",
  },
  music: {
    badge: "Media Player • Music",
    title: "SayantanOS Music",
    subtitle: "Curated Bengali, Hindi, English & Focus playlists via YouTube IFrame API + local audio",
    accent: "#ec4899",
  },
  video: {
    badge: "Media Player • Videos",
    title: "SayantanOS Videos",
    subtitle: "Local .mp4/.webm drag-and-drop video player with custom controls & YouTube support",
    accent: "#6366f1",
  },
  contact: {
    badge: "Mail & Social",
    title: "Contact Sayantan Pachal",
    subtitle: "pachalsayantan@gmail.com • Howrah, West Bengal, India",
    accent: "#38bdf8",
  },
  settings: {
    badge: "System Settings",
    title: "Personalize SayantanOS",
    subtitle: "Wallpapers, Dark/Light mode, Accent Colors, Taskbar & Accessibility",
    accent: "#60cdff",
  },
};

export function getAppById(id: AppId): OSAppDefinition {
  return APP_REGISTRY[id];
}

export function getProjectBySlug(slug: string): ProjectSummary | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getDocumentById(id: string): DocumentItem | undefined {
  return DOCUMENTS.find((doc) => doc.id === id);
}

export function isValidAppId(value: string): value is AppId {
  return value in APP_REGISTRY;
}

export function getStaticRouteSlugs(): string[][] {
  return [
    [],
    ["resume"],
    ["explorer"],
    ["documents"],
    ["videos"],
    ...OS_APPS.map((app) => [app.id]),
    ...PROJECTS.map((project) => ["projects", project.slug]),
    ...DOCUMENTS.map((doc) => ["documents", doc.id]),
    ...DOCUMENTS.map((doc) => ["reader", doc.id]),
  ];
}
