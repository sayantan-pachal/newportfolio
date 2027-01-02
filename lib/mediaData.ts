export type MusicCategory = "Bengali" | "Hindi" | "English" | "Focus" | "Local";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  category: MusicCategory;
  durationLabel: string;
  sourceType: "youtube" | "local";
  youtubeId?: string;
  localUrl?: string;
  artworkUrl?: string;
}

export type VideoCategory = "Projects" | "Demos" | "Personal" | "Local";

export interface VideoItem {
  id: string;
  title: string;
  description?: string;
  category: VideoCategory;
  durationLabel?: string;
  sourceType: "youtube" | "local";
  youtubeId?: string;
  localUrl?: string;
  thumbnailUrl?: string;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const u = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
    const host = u.hostname.toLowerCase().replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\//, "").split("/")[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      if (u.pathname === "/watch") {
        const id = u.searchParams.get("v") ?? "";
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (u.pathname.startsWith("/embed/") || u.pathname.startsWith("/shorts/")) {
        const id = u.pathname.split("/")[2] ?? "";
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function ytThumb(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export const DEFAULT_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: "du-haatey-mutho-bhorey",
    title: "Du Haatey Mutho Bhorey",
    artist: "Debraj Bhattacharya",
    category: "Bengali",
    durationLabel: "4:01",
    sourceType: "youtube",
    youtubeId: "qAvT2OcMdnk",
    artworkUrl: ytThumb("qAvT2OcMdnk"),
  },
  {
    id: "ekla-cholo-re",
    title: "Jodi Tor Daak Shune Keu (Ekla Cholo Re)",
    artist: "Kishore Kumar",
    category: "Bengali",
    durationLabel: "3:57",
    sourceType: "youtube",
    youtubeId: "yLwheCzwLSw",
    artworkUrl: ytThumb("yLwheCzwLSw"),
  },
  {
    id: "dil-diyan-gallan",
    title: "Dil Diyan Gallan",
    artist: "Atif Aslam",
    category: "Hindi",
    durationLabel: "3:05",
    sourceType: "youtube",
    youtubeId: "SAcpESN_Fk4",
    artworkUrl: ytThumb("SAcpESN_Fk4"),
  },
  {
    id: "bekhayali-sachet",
    title: "Bekhayali (Lyrical)",
    artist: "Sachet Tandon",
    category: "Hindi",
    durationLabel: "6:29",
    sourceType: "youtube",
    youtubeId: "fhBYrqYU13w",
    artworkUrl: ytThumb("fhBYrqYU13w"),
  },
  {
    id: "bekhayali-arijit",
    title: "Bekhayali (Arijit Singh Version)",
    artist: "Arijit Singh",
    category: "Hindi",
    durationLabel: "5:54",
    sourceType: "youtube",
    youtubeId: "Ps4aVpIESkc",
    artworkUrl: ytThumb("Ps4aVpIESkc"),
  },
  {
    id: "kar-har-maidaan-fateh",
    title: "Kar Har Maidaan Fateh",
    artist: "Sukhwinder Singh & Shreya Ghoshal",
    category: "Hindi",
    durationLabel: "3:32",
    sourceType: "youtube",
    youtubeId: "9iIX4PBplAY",
    artworkUrl: ytThumb("9iIX4PBplAY"),
  },
  {
    id: "aarambh",
    title: "Aarambh (Gulaal)",
    artist: "Piyush Mishra",
    category: "Hindi",
    durationLabel: "4:56",
    sourceType: "youtube",
    youtubeId: "gg1tN-gkcwk",
    artworkUrl: ytThumb("gg1tN-gkcwk"),
  },
  {
    id: "unstoppable",
    title: "Unstoppable",
    artist: "Sia",
    category: "English",
    durationLabel: "3:47",
    sourceType: "youtube",
    youtubeId: "YaEG2aWJnZ8",
    artworkUrl: ytThumb("YaEG2aWJnZ8"),
  },
  {
    id: "believer",
    title: "Believer",
    artist: "Imagine Dragons",
    category: "English",
    durationLabel: "3:37",
    sourceType: "youtube",
    youtubeId: "7wtfhZwyrcc",
    artworkUrl: ytThumb("7wtfhZwyrcc"),
  },
  {
    id: "cornfield-chase",
    title: "Cornfield Chase (Interstellar)",
    artist: "Hans Zimmer",
    category: "Focus",
    durationLabel: "2:07",
    sourceType: "youtube",
    youtubeId: "JuSsvM8B4Jc",
    artworkUrl: ytThumb("JuSsvM8B4Jc"),
  },
  {
    id: "lofi-study-session",
    title: "1 A.M Study Session [lofi hip hop]",
    artist: "Lofi Girl",
    category: "Focus",
    durationLabel: "1:01:14",
    sourceType: "youtube",
    youtubeId: "lTRiuFIWV54",
    artworkUrl: ytThumb("lTRiuFIWV54"),
  },
];

// Kept cleanly empty — add personally owned or demo videos in public/media/videos/ or via the Videos app
export const DEFAULT_VIDEOS: VideoItem[] = [];
