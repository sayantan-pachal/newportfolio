"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ACHIEVEMENTS,
  BADGES,
  CERTIFICATIONS,
  DOCUMENTS,
  EDUCATION,
  getDocumentById,
  isValidAppId,
  OS_APPS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  SOCIALS,
  VFS_FILES,
} from "@/lib/portfolioData";
import { useMedia } from "@/lib/mediaStore";
import { useWindowManager } from "@/lib/windowStore";
import { looksLikeUrl, parseOmniboxInput } from "@/lib/browserUtils";
import { SmartLink } from "@/components/ui/SmartLink";

type LineKind = "system" | "user" | "output" | "success" | "warning" | "error";

interface TerminalLine {
  id: number;
  kind: LineKind;
  text: string;
}

const LINE_CLASS: Record<LineKind, string> = {
  system: "text-[#94a3b8] italic",
  user: "text-[#f8fafc] font-semibold mt-2",
  output: "text-[#93c5fd]",
  success: "text-[#4ade80]",
  warning: "text-[#facc15] font-semibold mt-1",
  error: "text-[#f87171] font-semibold",
};

const COMMAND_LIST = [
  "help",
  "about",
  "whoami",
  "skills",
  "education",
  "projects",
  "mini-apps",
  "certs",
  "certifications",
  "badges",
  "awards",
  "hobbies",
  "contact",
  "date",
  "ls",
  "dir",
  "cd",
  "cat",
  "type",
  "open",
  "start",
  "browse",
  "music",
  "play",
  "sudo",
  "clear",
  "cls",
];

const UNSUPPORTED_RUNTIMES = new Set([
  "go",
  "rustc",
  "cargo",
  "php",
  "ruby",
  "rb",
  "perl",
  "swift",
  "kotlin",
  "dotnet",
]);

const INITIAL_BOOT_LOG: Omit<TerminalLine, "id">[] = [
  { kind: "system", text: "SayantanOS v3.5.0 (tty1)" },
  {
    kind: "system",
    text: "Establishing secure connection to portfolio... [OK]",
  },
  {
    kind: "system",
    text: `Loading user profile: ${PORTFOLIO_PROFILE.name}... [OK]`,
  },
  { kind: "system", text: 'Type "help" to see available commands.' },
];

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

function renderWithLinks(text: string): ReactNode {
  const parts = text.split(URL_REGEX);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.startsWith("http://") || part.startsWith("https://") ? (
      <SmartLink
        key={i}
        href={part}
        onClick={(e) => e.stopPropagation()}
        className="underline decoration-[#60cdff]/60 underline-offset-2 hover:text-[#60cdff]"
      >
        {part}
      </SmartLink>
    ) : (
      part
    )
  );
}

export function TerminalApp() {
  const { openApp, openDocument, openInBrowser } = useWindowManager();
  const { allTracks, currentTrack, playTrack } = useMedia();

  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("~");
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    INITIAL_BOOT_LOG.map((entry, idx) => ({ ...entry, id: idx + 1 }))
  );
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const nextIdRef = useRef(INITIAL_BOOT_LOG.length + 1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pushLines = useCallback((batch: Array<Omit<TerminalLine, "id">>) => {
    setLines((prev) => [
      ...prev,
      ...batch.map((item) => ({ ...item, id: nextIdRef.current++ })),
    ]);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const promptPrefix = `guest@sayantanos:${cwd}$`;

  const getCompletions = (raw: string): string[] => {
    const endsWithSpace = /\s$/.test(raw);
    const trimmed = raw.trimStart();
    const parts = trimmed.split(/\s+/);

    if (parts.length <= 1 && !endsWithSpace) {
      const prefix = (parts[0] ?? "").toLowerCase();
      return COMMAND_LIST.filter((c) => c.startsWith(prefix));
    }

    const cmd = parts[0].toLowerCase();
    const argPrefix = endsWithSpace
      ? ""
      : parts.slice(1).join(" ").toLowerCase();

    if (cmd === "open" || cmd === "start") {
      const targets = [
        "resume",
        "resume.pdf",
        "videos",
        ...OS_APPS.map((a) => a.id),
        ...DOCUMENTS.map((d) => d.id),
      ];
      return targets.filter((t) => t.toLowerCase().startsWith(argPrefix));
    }

    if (cmd === "play") {
      return allTracks
        .map((t) => t.id)
        .filter((id) => id.toLowerCase().startsWith(argPrefix));
    }

    if (cmd === "cat" || cmd === "type") {
      return Object.keys(VFS_FILES).filter((f) =>
        f.toLowerCase().startsWith(argPrefix)
      );
    }

    if (cmd === "ls" || cmd === "dir" || cmd === "cd") {
      const folders = ["projects", "documents", "certifications", "..", "~"];
      return folders.filter((f) => f.toLowerCase().startsWith(argPrefix));
    }

    return [];
  };

  const execute = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    const promptLine: Omit<TerminalLine, "id"> = {
      kind: "user",
      text: `${promptPrefix} ${rawCmd}`,
    };

    if (trimmed) {
      setCmdHistory((prev) => [...prev, trimmed]);
    }
    setHistoryIdx(-1);

    if (!trimmed) {
      pushLines([promptLine]);
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ");
    const argLower = arg.toLowerCase().trim();

    if (cmd === "clear" || cmd === "cls") {
      setLines([]);
      return;
    }

    if (cmd === "help") {
      pushLines([
        promptLine,
        { kind: "output", text: "Available commands:" },
        { kind: "success", text: "  about            - Professional overview & background" },
        { kind: "success", text: "  skills           - Technical skills & languages" },
        { kind: "success", text: "  education        - Academic background" },
        { kind: "success", text: "  projects         - Main portfolio projects" },
        { kind: "success", text: "  mini-apps        - Mini-apps & UI experiments" },
        { kind: "success", text: "  certs            - Certifications & PDF document IDs" },
        { kind: "success", text: "  badges           - Coursera/IBM Credly badges" },
        { kind: "success", text: "  awards           - Achievements & recognitions" },
        { kind: "success", text: "  hobbies          - What I do offline" },
        { kind: "success", text: "  contact          - Email & social links" },
        { kind: "output", text: "  ls [folder]      - List directory contents (documents, certifications)" },
        { kind: "output", text: "  cd <dir>         - Change directory (~, .., projects, documents)" },
        { kind: "output", text: "  cat <file>       - Print virtual file (e.g. cat about.txt)" },
        { kind: "output", text: "  open <app|doc>   - Launch app or PDF (resume, reader, music, videos)" },
        { kind: "output", text: "  music            - Open Music player & show current track" },
        { kind: "output", text: "  play <query>     - Play a track from the Music library" },
        { kind: "output", text: "  whoami           - Print effective user" },
        { kind: "output", text: "  date             - Print current date and time" },
        { kind: "output", text: "  clear            - Clear terminal screen (Ctrl+L)" },
      ]);
      return;
    }

    if (cmd === "whoami") {
      pushLines([
        promptLine,
        {
          kind: "output",
          text: `guest (Viewing profile: ${PORTFOLIO_PROFILE.name}, aka ${PORTFOLIO_PROFILE.nickname})`,
        },
      ]);
      return;
    }

    if (cmd === "about") {
      pushLines([
        promptLine,
        { kind: "warning", text: `[ ${PORTFOLIO_PROFILE.name} — ${PORTFOLIO_PROFILE.role} ]` },
        { kind: "output", text: `  Location     : ${PORTFOLIO_PROFILE.location}` },
        { kind: "output", text: `  Availability : ${PORTFOLIO_PROFILE.availability}` },
        { kind: "output", text: `  Email        : ${PORTFOLIO_PROFILE.email}` },
        ...PORTFOLIO_PROFILE.aboutParagraphs.map((p) => ({
          kind: "output" as LineKind,
          text: `  ${p}`,
        })),
      ]);
      return;
    }

    if (cmd === "skills") {
      pushLines([
        promptLine,
        { kind: "warning", text: "[ LANGUAGES ]" },
        { kind: "output", text: `  ${PORTFOLIO_PROFILE.skills.languages.join(", ")}` },
        { kind: "warning", text: "[ WEB & FRAMEWORKS ]" },
        { kind: "output", text: `  ${PORTFOLIO_PROFILE.skills.frameworks.join(", ")}` },
        { kind: "warning", text: "[ TOOLS & DB ]" },
        { kind: "output", text: `  ${PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}` },
      ]);
      return;
    }

    if (cmd === "education") {
      pushLines([
        promptLine,
        ...EDUCATION.flatMap((edu) => [
          { kind: "warning" as LineKind, text: `[ ${edu.institution} ]` },
          { kind: "success" as LineKind, text: `  ${edu.degree} - ${edu.branch}` },
          { kind: "output" as LineKind, text: `  Timeline: ${edu.year}` },
          ...(edu.details.length
            ? [{ kind: "output" as LineKind, text: `  ${edu.details.join(" · ")}` }]
            : []),
        ]),
      ]);
      return;
    }

    if (cmd === "awards") {
      pushLines([
        promptLine,
        { kind: "warning", text: "[ ACHIEVEMENTS ]" },
        ...ACHIEVEMENTS.map((a) => ({
          kind: "success" as LineKind,
          text: `  ${a.name} — ${a.award} (${a.year})`,
        })),
      ]);
      return;
    }

    if (cmd === "hobbies") {
      pushLines([
        promptLine,
        { kind: "warning", text: "[ HOBBIES ]" },
        ...PORTFOLIO_PROFILE.hobbies.map((h) => ({
          kind: "output" as LineKind,
          text: `  - ${h}`,
        })),
      ]);
      return;
    }

    if (cmd === "contact") {
      pushLines([
        promptLine,
        { kind: "warning", text: PORTFOLIO_PROFILE.contactIntro },
        { kind: "output", text: `  Email    : ${PORTFOLIO_PROFILE.email}` },
        { kind: "output", text: `  Location : ${PORTFOLIO_PROFILE.location}` },
        ...SOCIALS.map((s) => ({
          kind: "output" as LineKind,
          text: `  ${s.social.padEnd(9, " ")}: ${s.url}`,
        })),
      ]);
      return;
    }

    if (cmd === "projects") {
      const main = PROJECTS.filter((p) => p.category !== "Mini-Apps");
      pushLines([
        promptLine,
        { kind: "warning", text: `[ PROJECTS (${main.length}) ]` },
        ...main.flatMap((p, idx) => [
          {
            kind: "success" as LineKind,
            text: `  ${idx + 1}. ${p.title}${p.code ? ` (${p.code})` : ""} — ${p.category} [${p.status}]`,
          },
          { kind: "output" as LineKind, text: `     ${p.summary}` },
          ...(p.liveUrl
            ? [{ kind: "output" as LineKind, text: `     Live: ${p.liveUrl}` }]
            : []),
          ...(p.githubUrl
            ? [{ kind: "output" as LineKind, text: `     Repo: ${p.githubUrl}` }]
            : []),
        ]),
      ]);
      return;
    }

    if (cmd === "mini-apps") {
      const minis = PROJECTS.filter((p) => p.category === "Mini-Apps");
      pushLines([
        promptLine,
        { kind: "warning", text: `[ MINI-APPS (${minis.length}) ]` },
        ...minis.flatMap((p, idx) => [
          { kind: "success" as LineKind, text: `  ${idx + 1}. ${p.title}` },
          { kind: "output" as LineKind, text: `     ${p.summary}` },
          ...(p.liveUrl
            ? [{ kind: "output" as LineKind, text: `     Live: ${p.liveUrl}` }]
            : []),
        ]),
      ]);
      return;
    }

    if (cmd === "certs" || cmd === "certifications") {
      pushLines([
        promptLine,
        { kind: "warning", text: `[ CERTIFICATIONS (${CERTIFICATIONS.length}) ]` },
        ...CERTIFICATIONS.flatMap((c, idx) => [
          {
            kind: "success" as LineKind,
            text: `  ${idx + 1}. ${c.name} (${c.date})`,
          },
          {
            kind: "output" as LineKind,
            text: `     ${c.issuerDetail}${c.credentialId ? ` · ID: ${c.credentialId}` : ""} · open ${c.documentId}`,
          },
          { kind: "output" as LineKind, text: `     Verify: ${c.verifyUrl}` },
        ]),
      ]);
      return;
    }

    if (cmd === "badges") {
      pushLines([
        promptLine,
        { kind: "warning", text: `[ CREDLY BADGES (${BADGES.length}) ]` },
        ...BADGES.flatMap((b, idx) => [
          { kind: "success" as LineKind, text: `  ${idx + 1}. ${b.name} (${b.date})` },
          { kind: "output" as LineKind, text: `     Verify: ${b.verifyUrl}` },
        ]),
      ]);
      return;
    }

    if (cmd === "date") {
      pushLines([promptLine, { kind: "output", text: new Date().toString() }]);
      return;
    }

    if (cmd === "ls" || cmd === "dir") {
      if (argLower === "documents" || argLower === "pdfs") {
        pushLines([
          promptLine,
          ...DOCUMENTS.map((d) => ({
            kind: "output" as LineKind,
            text: `  ${(d.sizeLabel ?? "").padStart(7, " ")}  ${d.fileName}  (${d.id})`,
          })),
        ]);
        return;
      }
      if (argLower === "certifications" || argLower === "certs") {
        pushLines([
          promptLine,
          ...CERTIFICATIONS.map((c) => ({
            kind: "output" as LineKind,
            text: `  ${c.shortName.padEnd(36, " ")} ${c.documentId ?? "no-pdf"}`,
          })),
        ]);
        return;
      }
      pushLines([
        promptLine,
        {
          kind: "output",
          text: [
            "projects/",
            "documents/",
            "certifications/",
            ...Object.keys(VFS_FILES),
          ].join("   "),
        },
      ]);
      return;
    }

    if (cmd === "cd") {
      if (!argLower || argLower === "~" || argLower === "..") {
        setCwd("~");
        pushLines([promptLine]);
      } else if (["projects", "documents", "certifications"].includes(argLower)) {
        setCwd(`~/${argLower}`);
        pushLines([promptLine]);
      } else {
        pushLines([
          promptLine,
          { kind: "error", text: `cd: ${arg}: No such file or directory` },
        ]);
      }
      return;
    }

    if (cmd === "cat" || cmd === "type") {
      if (!argLower) {
        pushLines([
          promptLine,
          { kind: "error", text: `usage: ${cmd} <filename> (try: cat about.txt)` },
        ]);
      } else if (argLower in VFS_FILES) {
        pushLines([promptLine, { kind: "output", text: VFS_FILES[argLower] }]);
      } else {
        pushLines([
          promptLine,
          { kind: "error", text: `${cmd}: ${arg}: No such file` },
        ]);
      }
      return;
    }

    if (cmd === "browse") {
      if (!arg) {
        openApp("browser");
        pushLines([promptLine, { kind: "success", text: "Launching Browser..." }]);
        return;
      }
      const parsedTarget = parseOmniboxInput(arg);
      if (parsedTarget.kind === "pdf") {
        if (parsedTarget.docId) {
          openDocument(parsedTarget.docId);
          pushLines([
            promptLine,
            { kind: "success", text: "Opening PDF in Adobe Acrobat..." },
          ]);
        } else {
          pushLines([
            promptLine,
            { kind: "error", text: `PDF not found: ${arg}` },
          ]);
        }
        return;
      }
      if (parsedTarget.kind === "error") {
        pushLines([promptLine, { kind: "error", text: parsedTarget.reason }]);
        return;
      }
      const targetUrl = parsedTarget.url;
      openInBrowser(targetUrl);
      pushLines([
        promptLine,
        { kind: "success", text: `Opening ${targetUrl} in Browser...` },
      ]);
      return;
    }

    if (cmd === "music") {
      openApp("music");
      pushLines([
        promptLine,
        {
          kind: "success",
          text: currentTrack
            ? `Opening Music... (${allTracks.length} tracks · current: ${currentTrack.title} — ${currentTrack.artist})`
            : `Opening Music... (${allTracks.length} tracks ready)`,
        },
      ]);
      return;
    }

    if (cmd === "play") {
      if (!argLower) {
        openApp("music");
        pushLines([
          promptLine,
          {
            kind: "output",
            text: `Usage: play <title|artist|id>. Launching Music (${allTracks.length} tracks)...`,
          },
        ]);
        return;
      }
      const match = allTracks.find((t) =>
        `${t.id} ${t.title} ${t.artist} ${t.category}`
          .toLowerCase()
          .includes(argLower)
      );
      if (!match) {
        pushLines([
          promptLine,
          { kind: "error", text: `play: no track matching '${arg}'.` },
        ]);
        return;
      }
      openApp("music");
      playTrack(match.id);
      pushLines([
        promptLine,
        {
          kind: "success",
          text: `Playing: ${match.title} — ${match.artist} (${match.category})`,
        },
      ]);
      return;
    }

    if (cmd === "open" || cmd === "start") {
      if (arg && looksLikeUrl(arg)) {
        const parsedTarget = parseOmniboxInput(arg);
        if (parsedTarget.kind === "error") {
          pushLines([promptLine, { kind: "error", text: parsedTarget.reason }]);
          return;
        }
        if (parsedTarget.kind === "external" || parsedTarget.kind === "self") {
          openInBrowser(parsedTarget.url);
          pushLines([
            promptLine,
            {
              kind: "success",
              text: `Opening ${parsedTarget.url} in Browser...`,
            },
          ]);
          return;
        }
      }

      if (argLower === "resume" || argLower === "resume.pdf") {
        openDocument(RESUME_DOC_ID);
        pushLines([
          promptLine,
          { kind: "success", text: "Opening Resume.pdf in Adobe Acrobat..." },
        ]);
        return;
      }

      const docMatch =
        getDocumentById(argLower) ??
        DOCUMENTS.find(
          (d) =>
            d.fileName.toLowerCase() === argLower ||
            d.title.toLowerCase().includes(argLower)
        );
      if (argLower && docMatch) {
        openDocument(docMatch.id);
        pushLines([
          promptLine,
          {
            kind: "success",
            text: `Opening ${docMatch.fileName} in Adobe Acrobat...`,
          },
        ]);
        return;
      }

      if (argLower === "explorer" || argLower === "files") {
        openApp("projects", "home");
        pushLines([
          promptLine,
          { kind: "success", text: "Launching File Explorer..." },
        ]);
        return;
      }

      if (argLower === "videos" || argLower === "video") {
        openApp("video");
        pushLines([
          promptLine,
          { kind: "success", text: "Launching Videos..." },
        ]);
        return;
      }

      if (isValidAppId(argLower)) {
        openApp(argLower);
        pushLines([
          promptLine,
          { kind: "success", text: `Launching ${argLower}...` },
        ]);
        return;
      }

      pushLines([
        promptLine,
        {
          kind: "error",
          text: `open: '${arg}' not found. Try: resume, reader, about, projects, explorer, github, contact, settings, or a PDF doc ID.`,
        },
      ]);
      return;
    }

    if (cmd === "sudo") {
      pushLines([
        promptLine,
        {
          kind: "error",
          text: argLower
            ? "Permission denied. Only Niku has root privileges."
            : "guest is not in the sudoers file. This incident will be reported to Sayantan.",
        },
      ]);
      return;
    }

    if (UNSUPPORTED_RUNTIMES.has(cmd)) {
      pushLines([
        promptLine,
        {
          kind: "error",
          text: `${cmd}: runtime not installed in SayantanOS browser tty. Type "help" for available commands.`,
        },
      ]);
      return;
    }

    pushLines([
      promptLine,
      {
        kind: "error",
        text: `bash: ${cmd}: command not found. Type "help" for available commands.`,
      },
    ]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const matches = getCompletions(input);
      if (matches.length === 1) {
        const parts = input.trimStart().split(/\s+/);
        if (parts.length <= 1 && !/\s$/.test(input)) {
          setInput(matches[0]);
        } else {
          setInput(`${parts[0]} ${matches[0]}`);
        }
      } else if (matches.length > 1) {
        pushLines([
          { kind: "user", text: `${promptPrefix} ${input}` },
          { kind: "system", text: matches.join("   ") },
        ]);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIdx < cmdHistory.length - 1) {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[cmdHistory.length - 1 - nextIdx]);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[cmdHistory.length - 1 - nextIdx]);
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInput("");
      }
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      execute(input);
      setInput("");
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      style={{
        fontFamily:
          '"Cascadia Mono", "Consolas", var(--font-jetbrains-mono), "JetBrains Mono", ui-monospace, monospace',
      }}
      className="h-full w-full cursor-text overflow-y-auto bg-[#0c0e14] px-4 py-3 text-[13px] leading-[1.55] text-[#e2e8f0]"
    >
      {/* Flat monospace output stream — zero card/pill wrapper divs */}
      {lines.map((line) => (
        <pre
          key={line.id}
          className={`m-0 whitespace-pre-wrap break-words font-[inherit] ${LINE_CLASS[line.kind]}`}
        >
          {renderWithLinks(line.text)}
        </pre>
      ))}

      {/* Blended inline prompt line with blinking cursor */}
      <label className="mt-2 flex items-center gap-2 font-semibold">
        <span className="shrink-0 text-[#4ade80]">{promptPrefix}</span>
        <span className="relative flex min-w-0 flex-1 items-center">
          <span className="whitespace-pre text-[#f8fafc]">{input}</span>
          <span
            aria-hidden="true"
            className="inline-block h-[1.15em] w-[7px] shrink-0 animate-pulse bg-[#e2e8f0]"
          />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command input"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="absolute inset-0 h-full w-full border-0 bg-transparent p-0 text-transparent caret-transparent outline-none"
          />
        </span>
      </label>
    </div>
  );
}
