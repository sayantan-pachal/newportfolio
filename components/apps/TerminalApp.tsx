"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  isValidAppId,
  PORTFOLIO_PROFILE,
  PROJECTS,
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
    output: `${PORTFOLIO_PROFILE.osName} PowerShell v1.0\nCopyright (C) ${PORTFOLIO_PROFILE.name}. All rights reserved.\nType 'help' for available commands.`,
  },
];

export function TerminalApp() {
  const { openApp } = useWindowManager();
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
          "  help                Show this help menu",
          "  dir | ls            List files in the virtual directory",
          "  cd <dir>            Change directory (~, .., projects)",
          "  cat | type <file>   Display contents of a virtual file",
          "  whoami              Show profile summary",
          "  skills              List programming languages & frameworks",
          "  projects            List featured projects",
          "  open | start <app>  Launch OS app (about, resume, projects, github, contact)",
          "  clear | cls         Clear terminal screen",
        ].join("\n"),
      });
      return;
    }

    if (cmd === "dir" || cmd === "ls") {
      append({
        command: trimmed,
        output: Object.keys(VFS_FILES)
          .map((file) => `  -a----   ${file}`)
          .join("\n"),
      });
      return;
    }

    if (cmd === "cd") {
      if (!arg || arg === "~" || arg === "\\") {
        setCwd("C:\\Users\\Sayantan");
        append({ command: trimmed, output: "" });
      } else if (arg === "..") {
        setCwd("C:\\Users\\Sayantan");
        append({ command: trimmed, output: "" });
      } else if (arg.toLowerCase() === "projects") {
        setCwd("C:\\Users\\Sayantan\\projects");
        append({ command: trimmed, output: "" });
      } else {
        append({
          command: trimmed,
          tone: "error",
          output: `cd: Cannot find path '${arg}' because it does not exist.`,
        });
      }
      return;
    }

    if (cmd === "cat" || cmd === "type") {
      const target = arg.toLowerCase();
      if (!target) {
        append({
          command: trimmed,
          tone: "error",
          output: `Usage: ${cmd} <filename>  (try: ${cmd} about.txt)`,
        });
      } else if (target in VFS_FILES) {
        append({ command: trimmed, output: VFS_FILES[target] });
      } else {
        append({
          command: trimmed,
          tone: "error",
          output: `${cmd}: '${arg}' not found. Run 'ls' to list available files.`,
        });
      }
      return;
    }

    if (cmd === "whoami") {
      append({ command: trimmed, output: VFS_FILES["about.txt"] });
      return;
    }

    if (cmd === "skills") {
      append({ command: trimmed, output: VFS_FILES["skills.txt"] });
      return;
    }

    if (cmd === "projects") {
      append({
        command: trimmed,
        output: PROJECTS.map(
          (p) =>
            `• ${p.title}${p.code ? ` [${p.code}]` : ""} (${p.category})\n  ${p.summary}`
        ).join("\n\n"),
      });
      return;
    }

    if (cmd === "open" || cmd === "start") {
      const target = arg.toLowerCase().trim();
      if (isValidAppId(target)) {
        openApp(target);
        append({
          command: trimmed,
          tone: "accent",
          output: `Launching '${target}' window...`,
        });
      } else {
        append({
          command: trimmed,
          tone: "error",
          output: `Unknown app '${arg}'. Try: about, resume, projects, github, terminal, contact`,
        });
      }
      return;
    }

    if (UNSUPPORTED_RUNTIMES.has(cmd)) {
      append({
        command: trimmed,
        tone: "error",
        output: `'${cmd}' is not recognized as an internal or external runtime in this browser shell.\nInstalled commands: help, ls, dir, cd, cat, type, whoami, skills, projects, open, start, clear.`,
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
      className="flex h-full cursor-text flex-col bg-[#050a14] p-4 font-mono text-[13px] leading-relaxed text-[var(--text-primary)]"
    >
      <div className="flex-1 space-y-2.5 overflow-auto pr-1">
        {history.map((item) => (
          <div key={item.id}>
            {typeof item.command === "string" && (
              <p className="break-all">
                <span className="text-[var(--accent-cyan)]">PS {cwd}&gt;</span>{" "}
                <span>{item.command}</span>
              </p>
            )}
            {item.output && (
              <pre
                className={`mt-1 whitespace-pre-wrap break-words font-mono text-xs ${
                  item.tone === "error"
                    ? "text-[var(--accent-rose)]"
                    : item.tone === "accent"
                      ? "text-[var(--accent-emerald)]"
                      : "text-[var(--text-secondary)]"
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
        className="mt-2 flex shrink-0 items-center gap-2 border-t border-white/10 pt-2.5"
      >
        <span className="shrink-0 text-xs text-[var(--accent-cyan)]">
          PS {cwd}&gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type 'help' or 'open projects'..."
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
      </form>
    </div>
  );
}
