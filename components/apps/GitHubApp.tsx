"use client";

import { useEffect, useState } from "react";
import {
  FALLBACK_GITHUB_REPOS,
  PORTFOLIO_PROFILE,
  type FallbackRepo,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

const CACHE_KEY = "sayantan_os_github_repos_v1";

interface GitHubApiRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage?: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics?: string[];
  fork?: boolean;
}

export function GitHubApp() {
  const { windows, pushRoute, handleBack } = useWindowManager();
  const routeStack = windows.github.routeStack;
  const selectedSlug = routeStack[routeStack.length - 1] ?? "";

  const [repos, setRepos] = useState<FallbackRepo[]>(FALLBACK_GITHUB_REPOS);
  const [source, setSource] = useState<"fallback" | "cache" | "live">(
    "fallback"
  );

  useEffect(() => {
    let active = true;

    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as FallbackRepo[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRepos(parsed);
          setSource("cache");
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    fetch(
      `https://api.github.com/users/${PORTFOLIO_PROFILE.githubUsername}/repos?sort=updated&per_page=15`
    )
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: GitHubApiRepo[]) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped: FallbackRepo[] = data
          .filter((r) => !r.fork)
          .map((r) => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            description:
              r.description || "Repository by Sayantan Pachal on GitHub.",
            html_url: r.html_url,
            homepage: r.homepage,
            language: r.language || "Code",
            stargazers_count: r.stargazers_count,
            forks_count: r.forks_count,
            updated_at: r.updated_at,
            topics: r.topics ?? [],
            readme: `# ${r.name}\n\n${r.description || "Public repository by @sayantan-pachal."}\n\n- Language: ${r.language || "Multiple"}\n- Stars: ${r.stargazers_count}\n- Forks: ${r.forks_count}\n- URL: ${r.html_url}`,
          }));

        if (mapped.length > 0) {
          setRepos(mapped);
          setSource("live");
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(mapped));
          } catch {
            // Ignore quota errors
          }
        }
      })
      .catch(() => {
        // Keep instant fallback silently
      });

    return () => {
      active = false;
    };
  }, []);

  const activeRepo =
    repos.find((r) => r.name.toLowerCase() === selectedSlug.toLowerCase()) ??
    repos[0];

  const showingDetailOnMobile = Boolean(selectedSlug);

  return (
    <div className="flex h-full flex-col md:flex-row">
      {/* Sidebar / Mobile List */}
      <aside
        className={`w-full shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-sidebar)] md:flex md:w-72 ${
          showingDetailOnMobile ? "hidden" : "flex"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              @{PORTFOLIO_PROFILE.githubUsername}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">
              {repos.length} repositories ·{" "}
              {source === "live"
                ? "Live GitHub"
                : source === "cache"
                  ? "Cached"
                  : "Local snapshot"}
            </p>
          </div>
          <a
            href={PORTFOLIO_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-[var(--text-secondary)] hover:text-white"
          >
            Profile ↗
          </a>
        </div>

        <ul className="flex-1 divide-y divide-white/5 overflow-auto">
          {repos.map((repo) => {
            const isSelected = activeRepo?.id === repo.id;
            return (
              <li key={repo.id}>
                <button
                  type="button"
                  onClick={() => pushRoute("github", repo.name)}
                  className={`w-full px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "bg-[var(--accent-sky)]/15 text-[var(--text-primary)]"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[var(--accent-sky)]">
                      {repo.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--accent-amber)]">
                      ★ {repo.stargazers_count}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                    {repo.description}
                  </p>
                  <span className="mt-1.5 inline-block rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                    {repo.language}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Detail Pane */}
      <div
        className={`min-w-0 flex-1 flex-col overflow-auto p-5 ${
          showingDetailOnMobile ? "flex" : "hidden md:flex"
        }`}
      >
        {showingDetailOnMobile && (
          <button
            type="button"
            onClick={handleBack}
            className="mb-3 self-start rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-white md:hidden"
          >
            ← Back to repos
          </button>
        )}

        {activeRepo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  {activeRepo.full_name}
                </p>
                <h2 className="mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                  {activeRepo.name}
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  {activeRepo.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={activeRepo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
                >
                  Open Repo ↗
                </a>
                {activeRepo.homepage && (
                  <a
                    href={activeRepo.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[var(--border-active)] bg-[var(--accent-cyan)]/15 px-3 py-1.5 text-xs font-medium text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/25"
                  >
                    Live Demo ↗
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[var(--text-secondary)]">
                Language: {activeRepo.language}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[var(--accent-amber)]">
                ★ {activeRepo.stargazers_count} stars
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[var(--text-secondary)]">
                ⑂ {activeRepo.forks_count} forks
              </span>
            </div>

            {activeRepo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeRepo.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-md bg-[var(--accent-indigo)]/15 px-2 py-0.5 text-[11px] text-[var(--accent-sky)]"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[#060b14] p-4">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                README.md preview
              </p>
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeRepo.readme}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
