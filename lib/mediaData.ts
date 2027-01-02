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
  fileSizeLabel?: string;
  licenseLabel?: string;
}

export type VideoCategory =
  | "Projects"
  | "Demos"
  | "Personal"
  | "Music Videos"
  | "Local";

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
  posterUrl?: string;
  fileSizeLabel?: string;
  licenseLabel?: string;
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
  // mqdefault.jpg is native 16:9 (320x180) without YouTube's baked-in 4:3 black letterbox bars
  return `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`;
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
  // Additional verified Bengali tracks
  {
    id: "bela-bose",
    title: "2441139 (Bela Bose)",
    artist: "Anjan Dutt",
    category: "Bengali",
    durationLabel: "5:34",
    sourceType: "youtube",
    youtubeId: "0iUmptTmJ2k",
    artworkUrl: ytThumb("0iUmptTmJ2k"),
  },
  {
    id: "bojhena-shey-bojhena",
    title: "Bojhena Shey Bojhena",
    artist: "Arijit Singh",
    category: "Bengali",
    durationLabel: "4:09",
    sourceType: "youtube",
    youtubeId: "J2JQQm1h6xQ",
    artworkUrl: ytThumb("J2JQQm1h6xQ"),
  },
  {
    id: "alo-amar-alo",
    title: "Alo Amar Alo Ogo",
    artist: "Indrani Sen",
    category: "Bengali",
    durationLabel: "4:19",
    sourceType: "youtube",
    youtubeId: "mYFhSdnh6WA",
    artworkUrl: ytThumb("mYFhSdnh6WA"),
  },
  {
    id: "ei-path-jodi-na-shesh-hoy",
    title: "Ei Path Jodi Na Sesh Hoy",
    artist: "Hemanta Mukherjee & Sandhya Mukherjee",
    category: "Bengali",
    durationLabel: "4:21",
    sourceType: "youtube",
    youtubeId: "87zevcwOlYE",
    artworkUrl: ytThumb("87zevcwOlYE"),
  },
  {
    id: "amra-korbo-joy",
    title: "Amra Korbo Joy",
    artist: "Bhupen Hazarika & Chorus",
    category: "Bengali",
    durationLabel: "4:36",
    sourceType: "youtube",
    youtubeId: "qJxLWj72aVQ",
    artworkUrl: ytThumb("qJxLWj72aVQ"),
  },
  // Additional verified Hindi tracks
  {
    id: "zinda",
    title: "Zinda",
    artist: "Siddharth Mahadevan",
    category: "Hindi",
    durationLabel: "3:30",
    sourceType: "youtube",
    youtubeId: "Ax0G_P2dSBw",
    artworkUrl: ytThumb("Ax0G_P2dSBw"),
  },
  {
    id: "lakshya",
    title: "Lakshya (Title Track)",
    artist: "Shankar Mahadevan",
    category: "Hindi",
    durationLabel: "4:42",
    sourceType: "youtube",
    youtubeId: "8DMF0U6xV78",
    artworkUrl: ytThumb("8DMF0U6xV78"),
  },
  {
    id: "chak-de-india",
    title: "Chak De India",
    artist: "Sukhwinder Singh",
    category: "Hindi",
    durationLabel: "2:45",
    sourceType: "youtube",
    youtubeId: "bnqLzCsffwY",
    artworkUrl: ytThumb("bnqLzCsffwY"),
  },
  {
    id: "tum-hi-ho",
    title: "Tum Hi Ho",
    artist: "Arijit Singh",
    category: "Hindi",
    durationLabel: "4:28",
    sourceType: "youtube",
    youtubeId: "Umqb9KENgmk",
    artworkUrl: ytThumb("Umqb9KENgmk"),
  },
  // Additional verified English tracks
  {
    id: "lose-yourself",
    title: "Lose Yourself",
    artist: "Eminem",
    category: "English",
    durationLabel: "5:28",
    sourceType: "youtube",
    youtubeId: "xFYQQPAOz7Y",
    artworkUrl: ytThumb("xFYQQPAOz7Y"),
  },
  {
    id: "remember-the-name",
    title: "Remember The Name",
    artist: "Fort Minor",
    category: "English",
    durationLabel: "3:49",
    sourceType: "youtube",
    youtubeId: "VDvr08sCPOc",
    artworkUrl: ytThumb("VDvr08sCPOc"),
  },
  {
    id: "cheap-thrills",
    title: "Cheap Thrills",
    artist: "Sia ft. Sean Paul",
    category: "English",
    durationLabel: "4:22",
    sourceType: "youtube",
    youtubeId: "nYh-n7EOtMA",
    artworkUrl: ytThumb("nYh-n7EOtMA"),
  },
  // Additional verified Focus track
  {
    id: "interstellar-main-theme",
    title: "Interstellar Main Theme (Extended)",
    artist: "Hans Zimmer",
    category: "Focus",
    durationLabel: "12:56",
    sourceType: "youtube",
    youtubeId: "UDVtMYqUAyw",
    artworkUrl: ytThumb("UDVtMYqUAyw"),
  },
  // Self-hosted royalty-free / CC / Public Domain local MP3 tracks (see public/media/CREDITS.md)
  {
    id: "local-lofi-coding-flow",
    title: "Lofi Coding Flow",
    artist: "Caden Currie",
    category: "Local",
    durationLabel: "1:28",
    sourceType: "local",
    localUrl: "/media/audio/lofi-coding-flow.mp3",
    fileSizeLabel: "1.35 MB",
    licenseLabel: "CC BY 3.0",
  },
  {
    id: "local-ambient-electronic-pulse",
    title: "Hypnotic Ambient Electronic",
    artist: "MusicLM (Nosferattus)",
    category: "Local",
    durationLabel: "0:20",
    sourceType: "local",
    localUrl: "/media/audio/ambient-electronic-pulse.mp3",
    fileSizeLabel: "310 KB",
    licenseLabel: "Public Domain",
  },
  {
    id: "local-electronic-focus-mixkit",
    title: "Electronic Focus (Mixkit #464)",
    artist: "Lily J",
    category: "Local",
    durationLabel: "1:38",
    sourceType: "local",
    localUrl: "/media/audio/electronic-focus-mixkit.mp3",
    fileSizeLabel: "2.98 MB",
    licenseLabel: "Mixkit Free",
  },
];

// Self-hosted royalty-free videos & music videos (see public/media/CREDITS.md)
export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: "vid-micro-metal-guitar",
    title: "Micro Metal Guitar (1990s)",
    description:
      "Short live guitar performance clip with full audio track — great for testing volume, scrubbing, and Music auto-pause.",
    category: "Music Videos",
    durationLabel: "0:16",
    sourceType: "local",
    localUrl: "/media/videos/micro-metal-guitar.webm",
    fileSizeLabel: "2.77 MB",
    licenseLabel: "CC BY-SA 4.0",
  },
  {
    id: "vid-synth-stage-lights",
    title: "Stage Lights Visual Loop",
    description: "Atmospheric rhythmic stage lighting loop (silent 720p visual).",
    category: "Music Videos",
    durationLabel: "0:12",
    sourceType: "local",
    localUrl: "/media/videos/synth-stage-lights.mp4",
    posterUrl: "/media/posters/synth-stage-lights.jpg",
    thumbnailUrl: "/media/posters/synth-stage-lights.jpg",
    fileSizeLabel: "3.20 MB",
    licenseLabel: "Mixkit Free",
  },
  {
    id: "vid-developer-workspace",
    title: "Developer Workspace",
    description: "A software developer working and drinking coffee (720p, silent).",
    category: "Projects",
    durationLabel: "0:03",
    sourceType: "local",
    localUrl: "/media/videos/developer-workspace.mp4",
    posterUrl: "/media/posters/developer-workspace.jpg",
    thumbnailUrl: "/media/posters/developer-workspace.jpg",
    fileSizeLabel: "635 KB",
    licenseLabel: "Mixkit Free",
  },
  {
    id: "vid-digital-space-orbit",
    title: "Digital Space Orbit",
    description: "Ambient space orbit motion clip (720p, silent).",
    category: "Demos",
    durationLabel: "0:08",
    sourceType: "local",
    localUrl: "/media/videos/digital-space-orbit.mp4",
    posterUrl: "/media/posters/digital-space-orbit.jpg",
    thumbnailUrl: "/media/posters/digital-space-orbit.jpg",
    fileSizeLabel: "2.83 MB",
    licenseLabel: "Mixkit Free",
  },
  {
    id: "vid-starry-night-desert",
    title: "Starry Night in the Desert",
    description: "Night sky timelapse over desert horizon (720p, silent).",
    category: "Personal",
    durationLabel: "0:13",
    sourceType: "local",
    localUrl: "/media/videos/starry-night-desert.mp4",
    posterUrl: "/media/posters/starry-night-desert.jpg",
    thumbnailUrl: "/media/posters/starry-night-desert.jpg",
    fileSizeLabel: "4.55 MB",
    licenseLabel: "Mixkit Free",
  },
];
