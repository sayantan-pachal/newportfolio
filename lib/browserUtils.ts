import {
  CERTIFICATIONS,
  DOCUMENTS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  SOCIALS,
  type AppId,
} from "./portfolioData";

export type EmbedPolicy = "blocked" | "allow-embed" | "unknown";

export interface BrowserLinkMeta {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  sourceLabel?: string;
}

export interface BrowserHandoff {
  kind: "github" | "project" | "cert";
  label: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  appId?: AppId;
  subPath?: string;
  docId?: string;
}

export type InternalBrowserPage =
  | "newtab"
  | "search"
  | "bookmarks"
  | "history";

export type ParsedOmniboxResult =
  | {
      kind: "internal";
      url: string;
      page: InternalBrowserPage;
      query?: string;
    }
  | { kind: "pdf"; path: string; docId?: string }
  | { kind: "self"; url: string }
  | { kind: "external"; url: string; youtubeEmbedUrl?: string }
  | { kind: "search"; query: string; url: string }
  | { kind: "error"; reason: string };

export const BROWSER_NEW_TAB_URL = "browser://newtab";
export const BROWSER_BOOKMARKS_URL = "browser://bookmarks";
export const BROWSER_HISTORY_URL = "browser://history";

const BLOCKED_DOMAINS = [
  "github.com",
  "linkedin.com",
  "x.com",
  "twitter.com",
  "instagram.com",
  "facebook.com",
  "discord.com",
  "discord.gg",
  "google.com",
  "gmail.com",
  "credly.com",
  "coursera.org",
  "freecodecamp.org",
];

const SELF_HOSTNAMES = new Set([
  "sayantanpachal.me",
  "www.sayantanpachal.me",
]);

const ALLOW_EMBED_DOMAINS = new Set<string>(
  PROJECTS.map((p) => {
    if (!p.liveUrl) return "";
    try {
      return new URL(p.liveUrl).hostname.toLowerCase();
    } catch {
      return "";
    }
  }).filter(Boolean)
);

const UNSAFE_SCHEME_RE = /^(javascript|data|vbscript|file|blob|about):/i;
const BARE_DOMAIN_RE =
  /^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?$/;

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return url;
  }
}

export function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = u.pathname.replace(/^\//, "").split("/")[0];
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname === "/watch") {
        videoId = u.searchParams.get("v") ?? "";
      } else if (u.pathname.startsWith("/embed/")) {
        videoId = u.pathname.split("/embed/")[1]?.split("/")[0] ?? "";
      } else if (u.pathname.startsWith("/shorts/")) {
        videoId = u.pathname.split("/shorts/")[1]?.split("/")[0] ?? "";
      }
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function isSelfOriginUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (SELF_HOSTNAMES.has(host)) {
      // Allow read-only text endpoint like /llms.txt
      if (u.pathname === "/llms.txt") return false;
      return true;
    }
    if (typeof window !== "undefined") {
      const currentOrigin = window.location.origin;
      if (u.origin === currentOrigin) {
        if (u.pathname === "/llms.txt") return false;
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

export function matchPdfDocId(pathOrUrl: string): string | undefined {
  const lower = pathOrUrl.toLowerCase();
  const byUrl = DOCUMENTS.find((d) => lower.endsWith(d.url.toLowerCase()));
  if (byUrl) return byUrl.id;
  if (lower.endsWith("/resume.pdf") || lower === "resume.pdf") {
    return DOCUMENTS.find((d) => d.category === "resume")?.id;
  }
  return undefined;
}

export function parseOmniboxInput(rawInput: string): ParsedOmniboxResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { kind: "internal", url: BROWSER_NEW_TAB_URL, page: "newtab" };
  }

  // Internal browser:// pages
  if (/^browser:\/\//i.test(trimmed)) {
    const rest = trimmed.replace(/^browser:\/\//i, "");
    const [rawPage, rawQuery] = rest.split("?");
    const page = (rawPage || "newtab").toLowerCase();
    if (page === "newtab" || page === "bookmarks" || page === "history") {
      return {
        kind: "internal",
        url: `browser://${page}`,
        page,
      };
    }
    if (page === "search") {
      const params = new URLSearchParams(rawQuery ?? "");
      const q = params.get("q") ?? "";
      return {
        kind: "internal",
        url: `browser://search?q=${encodeURIComponent(q)}`,
        page: "search",
        query: q,
      };
    }
    return {
      kind: "error",
      reason: `Unknown internal page: browser://${page}`,
    };
  }

  // Local PDF handoff
  if (
    /^\/(resume\.pdf|documents\/[^?#]+\.pdf)([?#].*)?$/i.test(trimmed) ||
    /\.pdf([?#].*)?$/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)
  ) {
    return {
      kind: "pdf",
      path: trimmed,
      docId: matchPdfDocId(trimmed),
    };
  }

  // Allow safe internal relative text route like /llms.txt
  if (trimmed === "/llms.txt") {
    return { kind: "external", url: "/llms.txt" };
  }

  // Reject unsafe schemes explicitly
  if (UNSAFE_SCHEME_RE.test(trimmed)) {
    const scheme = trimmed.split(":")[0].toLowerCase();
    return {
      kind: "error",
      reason: `Blocked unsafe URL scheme "${scheme}:". Only http:, https:, and browser:// are allowed.`,
    };
  }

  // Full http(s) URL
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return {
          kind: "error",
          reason: `Unsupported URL protocol "${parsed.protocol}".`,
        };
      }
      const normalized = parsed.toString();
      if (isSelfOriginUrl(normalized)) {
        return { kind: "self", url: normalized };
      }
      const youtubeEmbedUrl = getYouTubeEmbedUrl(normalized) ?? undefined;
      return { kind: "external", url: normalized, youtubeEmbedUrl };
    } catch {
      return { kind: "error", reason: "Invalid URL format." };
    }
  }

  // Reject unknown colon schemes (e.g. ftp://, ssh://)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return {
      kind: "error",
      reason: "Only http://, https://, and browser:// URLs are supported.",
    };
  }

  // Bare domain (no spaces)
  if (!/\s/.test(trimmed) && BARE_DOMAIN_RE.test(trimmed)) {
    const withHttps = `https://${trimmed}`;
    try {
      const parsed = new URL(withHttps);
      const normalized = parsed.toString();
      if (isSelfOriginUrl(normalized)) {
        return { kind: "self", url: normalized };
      }
      const youtubeEmbedUrl = getYouTubeEmbedUrl(normalized) ?? undefined;
      return { kind: "external", url: normalized, youtubeEmbedUrl };
    } catch {
      return { kind: "error", reason: "Invalid domain format." };
    }
  }

  // Otherwise treat as local search query
  return {
    kind: "search",
    query: trimmed,
    url: `browser://search?q=${encodeURIComponent(trimmed)}`,
  };
}

export function getEmbedPolicy(url: string): EmbedPolicy {
  if (url === "/llms.txt") return "allow-embed";
  if (getYouTubeEmbedUrl(url)) return "allow-embed";

  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");

    if (
      ALLOW_EMBED_DOMAINS.has(u.hostname.toLowerCase()) ||
      ALLOW_EMBED_DOMAINS.has(host)
    ) {
      return "allow-embed";
    }

    if (
      BLOCKED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))
    ) {
      return "blocked";
    }

    if (host.endsWith(".vercel.app") || host.endsWith(".netlify.app")) {
      return "allow-embed";
    }

    return "unknown";
  } catch {
    return "unknown";
  }
}

export function matchNativeHandoff(url: string): BrowserHandoff | null {
  if (!url || url.startsWith("browser://") || url.startsWith("/")) {
    return null;
  }

  const lower = url.toLowerCase().replace(/\/+$/, "");

  // Match portfolio project live/repo URLs
  for (const project of PROJECTS) {
    const live = project.liveUrl?.toLowerCase().replace(/\/+$/, "");
    const repo = project.githubUrl?.toLowerCase().replace(/\/+$/, "");
    if (live && lower === live) {
      return {
        kind: "project",
        label: "Explore in File Explorer",
        title: project.title,
        description: project.summary,
        thumbnailUrl: project.thumbnailUrl,
        appId: "projects",
        subPath: project.slug,
      };
    }
    if (repo && lower === repo) {
      return {
        kind: "github",
        label: "Open in GitHub App",
        title: project.title,
        description: project.summary,
        thumbnailUrl: project.thumbnailUrl,
        appId: "github",
        subPath: repo.split("/").pop() ?? "",
      };
    }
  }

  // Match certifications verifyUrl
  for (const cert of CERTIFICATIONS) {
    const verify = cert.verifyUrl.toLowerCase().replace(/\/+$/, "");
    if (lower === verify || lower.startsWith(verify)) {
      return {
        kind: "cert",
        label: cert.documentId ? "View Certificate PDF" : "Open About Me",
        title: cert.name,
        description: `${cert.issuerDetail} · ${cert.date}${
          cert.credentialId ? ` · ID: ${cert.credentialId}` : ""
        }`,
        docId: cert.documentId,
        appId: cert.documentId ? "reader" : "about",
      };
    }
  }

  // Match user's GitHub profile or repos
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    const ghPrefix = `/${PORTFOLIO_PROFILE.githubUsername.toLowerCase()}`;
    if (host === "github.com" && u.pathname.toLowerCase().startsWith(ghPrefix)) {
      const segments = u.pathname.split("/").filter(Boolean);
      return {
        kind: "github",
        label: "Open in GitHub App",
        title:
          segments.length >= 2
            ? `${segments[0]}/${segments[1]}`
            : `@${PORTFOLIO_PROFILE.githubUsername}`,
        description: "Browse repositories, stars, and README previews natively inside SayantanOS.",
        appId: "github",
        subPath: segments[1] ?? "",
      };
    }
  } catch {
    return null;
  }

  return null;
}

export interface DefaultBookmark {
  url: string;
  title: string;
}

export function getDefaultBookmarks(): DefaultBookmark[] {
  const polarTwin = PROJECTS.find((p) => p.slug === "polar-twin");
  const smartKrishi = PROJECTS.find((p) => p.slug === "smartkrishi");
  const linkedin = SOCIALS.find((s) => s.social.toLowerCase() === "linkedin");

  const list: DefaultBookmark[] = [];
  if (polarTwin?.liveUrl) {
    list.push({ url: polarTwin.liveUrl, title: "Polar Twin Live" });
  }
  if (smartKrishi?.liveUrl) {
    list.push({ url: smartKrishi.liveUrl, title: "SmartKrishi" });
  }
  list.push({ url: PORTFOLIO_PROFILE.githubUrl, title: "GitHub" });
  if (linkedin) {
    list.push({ url: linkedin.url, title: "LinkedIn" });
  }
  list.push({ url: PORTFOLIO_PROFILE.credlyUrl, title: "Credly" });
  list.push({ url: "/llms.txt", title: "llms.txt" });
  return list;
}

export function isValidBookmarkUrl(url: string): boolean {
  if (url === "/llms.txt") return true;
  if (url.startsWith("browser://")) return false;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function looksLikeUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^browser:\/\//i.test(trimmed)) return true;
  return BARE_DOMAIN_RE.test(trimmed);
}
