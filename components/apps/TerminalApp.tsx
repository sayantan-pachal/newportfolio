"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BADGES,
  CERTIFICATIONS,
  DOCUMENTS,
  getDocumentById,
  isValidAppId,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  VFS_FILES,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

interface TerminalEntry {
  id: number;
  command?: string;
  output: string;
  tone?: "normal" | "accent" | "error";
}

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
  "bash",
  "sudo",
]);

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 1,
    tone: "accent",
    output: `${PORTFOLIO_PROFILE.osName} PowerShell ${PORTFOLIO_PROFILE.osBuild}\nType 'help' for available commands. Try 'open resume', 'certs', or 'ls documents'.`,
  },
];

export function TerminalApp() {
  const { openApp, openDocument } = useWindowManager();
  const [cwd, setCwd] = useState("C:\\Users\\Sayantan");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY);
  const nextIdRef = useRef(2);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const append = (entry: Omit<TerminalEntry, "id">) => {
    const id = nextIdRef.current++;
    setHistory((prev) => [...prev, { ...entry, id }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      append({ command: raw, output: "" });
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ");
    const argLower = arg.toLowerCase().trim();

    if (cmd === "clear" || cmd === "cls") {
      setHistory([]);
      return;
    }

    if (cmd === "help") {
      append({
        command: trimmed,
        tone: "accent",
        output: [
          "Available commands:",
          "  help                   Show this help menu",
          "  whoami | about         Show profile summary",
          "  education              Show education timeline",
          "  skills                 List languages, frameworks, and tools",
          "  projects               List all projects",
          "  certs | certifications List certifications & PDF IDs",
          "  badges                 List Credly digital badges",
          "  contact                Show email and social links",
          "  dir | ls [folder]      List files (try: ls documents, ls certifications)",
          "  cat | type <file>      Print a virtual file (e.g. cat about.txt)",
          "  open | start <target>  Open app or PDF (resume, reader, <doc-id>, projects, ...)",
          "  clear | cls            Clear terminal output",
        ].join("\n"),
      });
      return;
    }

    if (cmd === "dir" || cmd === "ls") {
      if (argLower === "documents" || argLower === "pdfs") {
        append({
          command: trimmed,
          output: DOCUMENTS.map(
            (d) => `  -a----  ${d.sizeLabel?.padStart(6, " ")}  ${d.fileName}  [${d.id}]`
          ).join("\n"),
        });
        return;
      }
      if (argLower === "certifications" || argLower === "certs") {
        append({
          command: trimmed,
          output: CERTIFICATIONS.map(
            (c) => `  -a----  ${c.shortName}  [${c.documentId ?? "no-pdf"}]`
          ).join("\n"),
        });
        return;
      }
      append({
        command: trimmed,
        output: [
          "  d-----  documents/",
          "  d-----  certifications/",
          ...Object.keys(VFS_FILES).map((file) => `  -a----  ${file}`),
        ].join("\n"),
      });
      return;
    }

    if (cmd === "cd") {
      if (!argLower || argLower === "~" || argLower === "\\" || argLower === "..") {
        setCwd("C:\\Users\\Sayantan");
        append({ command: trimmed, output: "" });
      } else if (["projects", "documents", "certifications"].includes(argLower)) {
        setCwd(`C:\\Users\\Sayantan\\${argLower}`);
        append({ command: trimmed, output: "" });
      } else {
        append({
          command: trimmed,
          tone: "error",
          output: `cd: Cannot find path '${arg}'.`,
        });
      }
      return;
    }

    if (cmd === "cat" || cmd === "type") {
      if (!argLower) {
        append({
          command: trimmed,
          tone: "error",
          output: `Usage: ${cmd} <filename> (try: ${cmd} about.txt)`,
        });
      } else if (argLower in VFS_FILES) {
        append({ command: trimmed, output: VFS_FILES[argLower] });
      } else {
        append({
          command: trimmed,
          tone: "error",
          output: `${cmd}: '${arg}' not found. Run 'ls' to list files.`,
        });
      }
      return;
    }

    if (cmd === "whoami" || cmd === "about") {
      append({ command: trimmed, output: VFS_FILES["about.txt"] });
      return;
    }

    if (cmd === "education") {
      append({ command: trimmed, output: VFS_FILES["education.md"] });
      return;
    }

    if (cmd === "skills") {
      append({ command: trimmed, output: VFS_FILES["skills.txt"] });
      return;
    }

    if (cmd === "certs" || cmd === "certifications") {
      append({ command: trimmed, output: VFS_FILES["certifications.txt"] });
      return;
    }

    if (cmd === "badges") {
      append({
        command: trimmed,
        output: BADGES.map(
          (b, i) => `${i + 1}. ${b.name} — ${b.issuer} (${b.date})`
        ).join("\n"),
      });
      return;
    }

    if (cmd === "projects") {
      append({
        command: trimmed,
        output: PROJECTS.map(
          (p, i) =>
            `${i + 1}. ${p.title}${p.code ? ` [${p.code}]` : ""} (${p.category})\n   ${p.summary}`
        ).join("\n\n"),
      });
      return;
    }

    if (cmd === "contact") {
      append({ command: trimmed, output: VFS_FILES["contact.txt"] });
      return;
    }

    if (cmd === "open" || cmd === "start") {
      if (argLower === "resume" || argLower === "resume.pdf") {
        openDocument(RESUME_DOC_ID);
        append({
          command: trimmed,
          tone: "accent",
          output: "Opening Resume.pdf in Adobe Acrobat...",
        });
        return;
      }

      const matchingDoc =
        getDocumentById(argLower) ??
        DOCUMENTS.find(
          (d) =>
            d.fileName.toLowerCase() === argLower ||
            d.title.toLowerCase().includes(argLower)
        );
      if (argLower && matchingDoc) {
        openDocument(matchingDoc.id);
        append({
          command: trimmed,
          tone: "accent",
          output: `Opening '${matchingDoc.fileName}' in Adobe Acrobat...`,
        });
        return;
      }

      if (isValidAppId(argLower)) {
        openApp(argLower);
        append({
          command: trimmed,
          tone: "accent",
          output: `Launching '${argLower}'...`,
        });
        return;
      }

      append({
        command: trimmed,
        tone: "error",
        output: `Unknown target '${arg}'. Try: resume, reader, about, projects, github, terminal, contact, settings, or a document id from 'ls documents'.`,
      });
      return;
    }

    if (UNSUPPORTED_RUNTIMES.has(cmd)) {
      append({
        command: trimmed,
        tone: "error",
        output: `'${cmd}' is not available in this browser shell.\nType 'help' to see supported commands.`,
      });
      return;
    }

    append({
      command: trimmed,
      tone: "error",
      output: `'${cmd}' is not recognized as a cmdlet, function, or script file.\nType 'help' to see available commands.`,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full cursor-text flex-col bg-[rgba(11,14,21,0.94)] p-4 font-mono text-[13px] leading-relaxed text-[#f8fafc]"
    >
      <div className="flex-1 space-y-2.5 overflow-auto pr-1">
        {history.map((item) => (
          <div key={item.id}>
            {typeof item.command === "string" && (
              <p className="break-all">
                <span className="text-[#60cdff]">PS {cwd}&gt;</span>{" "}
                <span className="text-[#f8fafc]">{item.command}</span>
              </p>
            )}
            {item.output && (
              <pre
                className={`mt-1 whitespace-pre-wrap break-words font-mono text-xs ${
                  item.tone === "error"
                    ? "text-[#fb7185]"
                    : item.tone === "accent"
                      ? "text-[#34d399]"
                      : "text-[#cbd5e1]"
                }`}
              >
                {item.output}
              </pre>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-2 flex shrink-0 items-center gap-2 border-t border-white/[0.08] pt-2.5"
      >
        <span className="shrink-0 text-xs text-[#60cdff]">PS {cwd}&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type 'help', 'open resume', or 'ls documents'..."
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-xs text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/70"
        />
      </form>
    </div>
  );
}
