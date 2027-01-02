import dns from "node:dns/promises";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface ProbeResult {
  embeddable: "allowed" | "blocked" | "unknown";
  reason?: string;
  title?: string;
  description?: string;
  siteName?: string;
  iconUrl?: string;
  finalUrl: string;
}

interface CacheEntry {
  expiresAt: number;
  data: ProbeResult;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 3000;
const MAX_BODY_BYTES = 32 * 1024;

const probeCache = new Map<string, CacheEntry>();

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true; // 0.0.0.0/8, 10/8, loopback
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (normalized === "::1" || normalized === "::") return true;
    if (normalized.startsWith("fe80:")) return true; // link-local
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA
    if (normalized.startsWith("::ffff:")) {
      return isPrivateIp(normalized.slice(7));
    }
    return false;
  }

  return true;
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    return true;
  }
  if (net.isIP(host)) {
    return isPrivateIp(host);
  }
  return false;
}

async function assertPublicHost(url: URL): Promise<boolean> {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (isBlockedHostname(host)) return false;

  if (!net.isIP(host)) {
    try {
      const addresses = await dns.lookup(host, { all: true });
      if (addresses.length === 0) return false;
      for (const addr of addresses) {
        if (isPrivateIp(addr.address)) return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function parseFramingHeaders(headers: Headers): {
  blocked: boolean;
  reason?: string;
} {
  const xfo = headers.get("x-frame-options")?.toLowerCase().trim() ?? "";
  if (xfo.includes("deny") || xfo.includes("sameorigin")) {
    return {
      blocked: true,
      reason: `Site sent X-Frame-Options: ${headers.get("x-frame-options")}`,
    };
  }

  const csp = headers.get("content-security-policy") ?? "";
  if (csp) {
    const match = csp.match(/frame-ancestors\s+([^;]+)/i);
    if (match) {
      const directive = match[1].trim().toLowerCase();
      if (directive === "'none'") {
        return {
          blocked: true,
          reason: "Site CSP sets frame-ancestors 'none'.",
        };
      }
      if (
        directive === "'self'" ||
        (!directive.includes("*") &&
          !directive.includes("sayantanpachal.me") &&
          !directive.includes("http:"))
      ) {
        return {
          blocked: true,
          reason: "Site CSP restricts frame-ancestors embedding.",
        };
      }
    }
  }

  return { blocked: false };
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractAttr(tag: string, attr: string): string | undefined {
  const re = new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, "i");
  const match = tag.match(re);
  return match ? decodeEntities(match[1]) : undefined;
}

function resolveSafeIconUrl(
  snippet: string,
  finalUrl: URL
): string | undefined {
  const linkTags = snippet.match(/<link\b[^>]*>/gi) ?? [];
  const candidates: Array<{ priority: number; href: string }> = [];

  for (const tag of linkTags) {
    const rel = extractAttr(tag, "rel")?.toLowerCase() ?? "";
    const href = extractAttr(tag, "href");
    if (!href) continue;

    let priority = 0;
    if (rel.includes("apple-touch-icon")) priority = 3;
    else if (rel.includes("shortcut icon")) priority = 2;
    else if (/\bicon\b/.test(rel)) priority = 1;
    if (priority > 0) candidates.push({ priority, href });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  for (const c of candidates) {
    try {
      const resolved = new URL(c.href, finalUrl);
      if (
        (resolved.protocol === "http:" || resolved.protocol === "https:") &&
        !isBlockedHostname(resolved.hostname)
      ) {
        return resolved.toString();
      }
    } catch {
      // Skip malformed href
    }
  }
  return undefined;
}

function extractMeta(
  snippet: string,
  finalUrl: URL
): {
  title?: string;
  description?: string;
  siteName?: string;
  iconUrl?: string;
} {
  const titleMatch = snippet.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]).slice(0, 140) : undefined;

  const descMatch =
    snippet.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i
    ) ??
    snippet.match(
      /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i
    ) ??
    snippet.match(
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["'][^>]*>/i
    );
  const description = descMatch
    ? decodeEntities(descMatch[1]).slice(0, 240)
    : undefined;

  const siteMatch =
    snippet.match(
      /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']*)["'][^>]*>/i
    ) ??
    snippet.match(
      /<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:site_name["'][^>]*>/i
    );
  const siteName = siteMatch
    ? decodeEntities(siteMatch[1]).slice(0, 80)
    : title ?? finalUrl.hostname.replace(/^www\./, "");

  const iconUrl = resolveSafeIconUrl(snippet, finalUrl);

  return { title, description, siteName, iconUrl };
}

async function readCappedSnippet(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < MAX_BODY_BYTES) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  const combined = new Uint8Array(Math.min(total, MAX_BODY_BYTES));
  let offset = 0;
  for (const c of chunks) {
    const remaining = combined.byteLength - offset;
    if (remaining <= 0) break;
    const slice = c.byteLength > remaining ? c.subarray(0, remaining) : c;
    combined.set(slice, offset);
    offset += slice.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(combined);
}

function storeCache(key: string, data: ProbeResult) {
  if (probeCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = probeCache.keys().next().value;
    if (oldestKey) probeCache.delete(oldestKey);
  }
  probeCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data,
  });
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url")?.trim() ?? "";
  if (!rawUrl) {
    return NextResponse.json(
      { embeddable: "blocked", reason: "Missing url parameter", finalUrl: "" },
      { status: 400 }
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json(
      { embeddable: "blocked", reason: "Invalid URL", finalUrl: rawUrl },
      { status: 400 }
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return NextResponse.json(
      {
        embeddable: "blocked",
        reason: "Only http and https URLs are allowed",
        finalUrl: rawUrl,
      },
      { status: 400 }
    );
  }

  if (isBlockedHostname(parsed.hostname)) {
    return NextResponse.json(
      {
        embeddable: "blocked",
        reason: "Private or loopback addresses cannot be probed",
        finalUrl: parsed.toString(),
      },
      { status: 400 }
    );
  }

  const cacheKey = parsed.toString();
  const cached = probeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data, {
      headers: { "Cache-Control": "public, max-age=300" },
    });
  }

  const isPublic = await assertPublicHost(parsed);
  if (!isPublic) {
    return NextResponse.json(
      {
        embeddable: "blocked",
        reason: "Target resolved to a private or unreachable address",
        finalUrl: parsed.toString(),
      },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    let currentUrl = parsed;
    let res: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      res = await fetch(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "SayantanOS-BrowserProbe/1.0",
          Accept: "text/html,application/xhtml+xml",
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        try {
          await res.body?.cancel();
        } catch {
          // Ignore
        }
        if (!loc) break;
        const nextUrl = new URL(loc, currentUrl);
        if (!(await assertPublicHost(nextUrl))) {
          return NextResponse.json(
            {
              embeddable: "blocked",
              reason: "Redirect pointed to a restricted host",
              finalUrl: nextUrl.toString(),
            },
            { status: 400 }
          );
        }
        currentUrl = nextUrl;
        continue;
      }
      break;
    }

    if (!res) {
      return NextResponse.json({
        embeddable: "unknown",
        reason: "Could not verify framing headers",
        finalUrl: parsed.toString(),
      });
    }

    const framing = parseFramingHeaders(res.headers);
    const contentType = res.headers.get("content-type") ?? "";
    let meta: {
      title?: string;
      description?: string;
      siteName?: string;
      iconUrl?: string;
    } = {};

    if (contentType.includes("text/html")) {
      const snippet = await readCappedSnippet(res);
      meta = extractMeta(snippet, currentUrl);
    } else {
      try {
        await res.body?.cancel();
      } catch {
        // Ignore
      }
    }

    const result: ProbeResult = {
      embeddable: framing.blocked
        ? "blocked"
        : res.status >= 200 && res.status < 400
          ? "allowed"
          : "unknown",
      reason: framing.blocked
        ? framing.reason
        : res.status >= 400
          ? `Server responded with status ${res.status}`
          : undefined,
      title: meta.title,
      description: meta.description,
      siteName: meta.siteName,
      iconUrl: meta.iconUrl,
      finalUrl: currentUrl.toString(),
    };

    storeCache(cacheKey, result);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch {
    return NextResponse.json({
      embeddable: "unknown",
      reason: "Could not verify framing headers",
      finalUrl: parsed.toString(),
    });
  } finally {
    clearTimeout(timeout);
  }
}
