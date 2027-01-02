import {
  CERTIFICATIONS,
  DOCUMENTS,
  EDUCATION,
  OS_APPS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  type AppId,
} from "./portfolioData";

export type SearchFilterKind = "all" | "app" | "doc" | "project" | "setting";

export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  kind: Exclude<SearchFilterKind, "all">;
  keywords: string;
  appId?: AppId;
  subPath?: string;
  docId?: string;
  recencyLabel?: string;
}

export const RECENT_SEARCHES_STORAGE_KEY = "sayantanos_recent_searches_v1";

export const SETTINGS_SEARCH_ENTRIES: Array<{
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
}> = [
  {
    id: "personalization",
    title: "Personalization",
    subtitle: "Wallpaper, Dark/Light theme, accents, taskbar",
    keywords: "settings wallpaper theme dark light mode bloom color accent taskbar alignment search icon size",
  },
  {
    id: "system",
    title: "System & Display",
    subtitle: "Brightness, about device, storage",
    keywords: "settings display brightness about specs bppimt makaut storage localstorage",
  },
  {
    id: "apps",
    title: "Installed Apps",
    subtitle: "Launch core SayantanOS apps",
    keywords: "settings apps launch installed explorer acrobat terminal github",
  },
  {
    id: "accessibility",
    title: "Accessibility",
    subtitle: "Transparency effects and reduced motion",
    keywords: "settings accessibility mica blur transparency reduced motion",
  },
  {
    id: "reset",
    title: "Reset & Defaults",
    subtitle: "Restore settings and icon layout",
    keywords: "settings reset defaults restore clear layout cache",
  },
];

export const DEFAULT_RECENT_SEARCH_IDS: string[] = [
  "app:reader",
  "app:projects",
  `doc:${RESUME_DOC_ID}`,
  "project:polar-twin",
  "app:settings",
];

export function buildSearchCatalog(): SearchItem[] {
  const skillsText = PORTFOLIO_PROFILE.allSkills.join(" ").toLowerCase();
  const eduText = EDUCATION.map(
    (e) => `${e.institution} ${e.degree} ${e.branch} ${e.year}`
  )
    .join(" ")
    .toLowerCase();

  const items: SearchItem[] = [];

  for (const app of OS_APPS) {
    const extraKeywords =
      app.id === "about"
        ? `profile bio skills education ${skillsText} ${eduText}`
        : app.id === "projects"
          ? "file explorer folders projects documents certifications"
          : app.id === "reader"
            ? "adobe acrobat pdf resume viewer certificates"
            : "";
    items.push({
      id: `app:${app.id}`,
      title: app.name,
      subtitle: "App",
      kind: "app",
      appId: app.id,
      keywords: `${app.name} ${app.shortName} ${app.description} ${extraKeywords}`.toLowerCase(),
      recencyLabel: "Pinned",
    });
  }

  for (const doc of DOCUMENTS) {
    const cert = CERTIFICATIONS.find((c) => c.documentId === doc.id);
    items.push({
      id: `doc:${doc.id}`,
      title: doc.title,
      subtitle: "PDF Document",
      kind: "doc",
      docId: doc.id,
      keywords: `${doc.title} ${doc.fileName} ${doc.category} ${doc.issuer ?? ""} ${cert?.credentialId ?? ""} pdf document`.toLowerCase(),
      recencyLabel: doc.sizeLabel ? `PDF · ${doc.sizeLabel}` : "Recently opened",
    });
  }

  for (const project of PROJECTS) {
    items.push({
      id: `project:${project.slug}`,
      title: project.title,
      subtitle: "Project",
      kind: "project",
      appId: "projects",
      subPath: project.slug,
      keywords: `${project.title} ${project.slug} ${project.code ?? ""} ${project.category} ${project.summary} ${project.stack.join(" ")} ${project.tags.join(" ")}`.toLowerCase(),
      recencyLabel: project.category,
    });
  }

  for (const entry of SETTINGS_SEARCH_ENTRIES) {
    items.push({
      id: `setting:${entry.id}`,
      title: entry.title,
      subtitle: "Setting",
      kind: "setting",
      appId: "settings",
      subPath: entry.id,
      keywords: entry.keywords,
      recencyLabel: "Settings",
    });
  }

  return items;
}

export function getSeededRecentItems(catalog: SearchItem[]): SearchItem[] {
  const map = new Map(catalog.map((item) => [item.id, item]));
  const result: SearchItem[] = [];
  for (const id of DEFAULT_RECENT_SEARCH_IDS) {
    const found = map.get(id);
    if (found) result.push(found);
  }
  return result;
}

function scoreMatch(item: SearchItem, q: string): number {
  const titleLower = item.title.toLowerCase();
  if (titleLower === q) return 100;
  if (titleLower.startsWith(q)) return 80;
  if (titleLower.includes(q)) return 60;
  if (item.keywords.includes(q)) return 30;
  // Multi-word partial match
  const terms = q.split(/\s+/).filter(Boolean);
  if (terms.length > 1 && terms.every((t) => titleLower.includes(t) || item.keywords.includes(t))) {
    return 25;
  }
  return 0;
}

export function searchOSItems(
  catalog: SearchItem[],
  query: string,
  filter: SearchFilterKind
): { bestMatch: SearchItem | null; matches: SearchItem[] } {
  const q = query.trim().toLowerCase();
  const filteredPool =
    filter === "all" ? catalog : catalog.filter((item) => item.kind === filter);

  if (!q) {
    return { bestMatch: null, matches: [] };
  }

  const scored = filteredPool
    .map((item) => ({ item, score: scoreMatch(item, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const order: Record<SearchItem["kind"], number> = {
        app: 0,
        doc: 1,
        project: 2,
        setting: 3,
      };
      return order[a.item.kind] - order[b.item.kind];
    })
    .map((entry) => entry.item);

  return {
    bestMatch: scored[0] ?? null,
    matches: scored.slice(1, 14),
  };
}
