import { NextResponse, type NextRequest } from "next/server";
import type { MusicTrack } from "@/lib/mediaData";

interface CacheEntry {
  expiresAt: number;
  results: MusicTrack[];
}

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes to conserve 100/day search.list quota
const MAX_CACHE_ENTRIES = 100;
const searchCache = new Map<string, CacheEntry>();

function decodeHtmlEntities(input: string): string {
  return input
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function formatIsoDuration(iso?: string): string {
  if (!iso) return "—";
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return "—";
  const h = Number(match[1] ?? 0);
  const m = Number(match[2] ?? 0);
  const s = Number(match[3] ?? 0);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function cacheSet(key: string, results: MusicTrack[]) {
  if (searchCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    results,
  });
}

export async function GET(req: NextRequest) {
  const rawQuery = req.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.trim().replace(/\s+/g, " ");
  const maxRaw = Number(req.nextUrl.searchParams.get("maxResults") ?? "12");
  const maxResults = Number.isFinite(maxRaw)
    ? Math.min(15, Math.max(1, Math.round(maxRaw)))
    : 12;
  const musicOnly = req.nextUrl.searchParams.get("musicOnly") !== "false";

  if (query.length < 2 || query.length > 100) {
    return NextResponse.json(
      {
        source: "error",
        results: [],
        message: "Search query must be between 2 and 100 characters.",
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        source: "unconfigured",
        results: [],
        message:
          "Live YouTube search requires YOUTUBE_API_KEY in server environment.",
      },
      { status: 200 }
    );
  }

  const cacheKey = `${musicOnly ? "m" : "a"}:${maxResults}:${query.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      { source: "youtube", results: cached.results, cached: true },
      { status: 200 }
    );
  }

  try {
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("videoEmbeddable", "true");
    if (musicOnly) {
      searchUrl.searchParams.set("videoCategoryId", "10");
    }
    searchUrl.searchParams.set("maxResults", String(maxResults));
    searchUrl.searchParams.set("q", query);
    searchUrl.searchParams.set("key", apiKey);

    const searchRes = await fetch(searchUrl.toString(), {
      cache: "no-store",
    });

    if (searchRes.status === 403 || searchRes.status === 429) {
      return NextResponse.json(
        {
          source: "error",
          results: [],
          message:
            "YouTube search quota reached for today. Try again later or paste a direct URL.",
        },
        { status: 200 }
      );
    }

    if (!searchRes.ok) {
      return NextResponse.json(
        {
          source: "error",
          results: [],
          message: "YouTube search is temporarily unavailable.",
        },
        { status: 200 }
      );
    }

    const searchData = (await searchRes.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          thumbnails?: {
            high?: { url?: string };
            medium?: { url?: string };
            default?: { url?: string };
          };
        };
      }>;
    };

    const rawItems = (searchData.items ?? []).filter(
      (item): item is { id: { videoId: string }; snippet?: typeof item.snippet } =>
        Boolean(item.id?.videoId)
    );

    if (rawItems.length === 0) {
      cacheSet(cacheKey, []);
      return NextResponse.json(
        { source: "youtube", results: [] },
        { status: 200 }
      );
    }

    // One videos.list call (1 unit from 10,000/day pool) for real durations + embeddable status
    const ids = rawItems.map((i) => i.id.videoId).join(",");
    const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    videosUrl.searchParams.set("part", "contentDetails,status");
    videosUrl.searchParams.set("id", ids);
    videosUrl.searchParams.set("key", apiKey);

    const metaMap = new Map<
      string,
      { durationLabel: string; embeddable: boolean }
    >();

    const videosRes = await fetch(videosUrl.toString(), { cache: "no-store" });
    if (videosRes.ok) {
      const videosData = (await videosRes.json()) as {
        items?: Array<{
          id?: string;
          contentDetails?: { duration?: string };
          status?: { embeddable?: boolean };
        }>;
      };
      for (const item of videosData.items ?? []) {
        if (!item.id) continue;
        metaMap.set(item.id, {
          durationLabel: formatIsoDuration(item.contentDetails?.duration),
          embeddable: item.status?.embeddable !== false,
        });
      }
    }

    const results: MusicTrack[] = [];
    for (const item of rawItems) {
      const videoId = item.id.videoId;
      const meta = metaMap.get(videoId);
      if (meta && !meta.embeddable) continue;
      const thumbs = item.snippet?.thumbnails;
      results.push({
        id: `search-${videoId}`,
        title: decodeHtmlEntities(item.snippet?.title ?? videoId),
        artist: decodeHtmlEntities(item.snippet?.channelTitle ?? "YouTube"),
        category: "English",
        durationLabel: meta?.durationLabel ?? "—",
        sourceType: "youtube",
        youtubeId: videoId,
        artworkUrl:
          thumbs?.medium?.url ??
          thumbs?.high?.url ??
          thumbs?.default?.url ??
          `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      });
    }

    cacheSet(cacheKey, results);
    return NextResponse.json(
      { source: "youtube", results, cached: false },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        source: "error",
        results: [],
        message: "Could not reach YouTube search right now.",
      },
      { status: 200 }
    );
  }
}
