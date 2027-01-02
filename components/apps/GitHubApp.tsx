"use client";

import { useEffect, useState } from "react";
import {
  FALLBACK_GITHUB_REPOS,
  PORTFOLIO_PROFILE,
  type FallbackRepo,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";
import { SmartLink } from "@/components/ui/SmartLink";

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
    <div className="flex h-full flex-col bg-[var(--os-surface-content)] text-[var(--os-text-primary)] md:flex-row">
      {/* Sidebar / Mobile List */}
      <aside
        className={`w-full shrink-0 flex-col border-r border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] md:flex md:w-72 ${
          showingDetailOnMobile ? "hidden" : "flex"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--os-border-subtle)] px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-[var(--os-text-primary)]">
              @{PORTFOLIO_PROFILE.githubUsername}
            </p>
            <p className="text-[11px] text-[var(--os-text-muted)]">
              {repos.length} repositories ·{" "}
              {source === "live"
                ? "Live GitHub"
                : source === "cache"
                  ? "Cached"
                  : "Local snapshot"}
            </p>
          </div>
          <SmartLink
            href={PORTFOLIO_PROFILE.githubUrl}
            browserTitle={`GitHub — @${PORTFOLIO_PROFILE.githubUsername}`}
            className="fluent-btn-secondary rounded-md px-2 py-1 text-[11px] font-medium"
          >
            Profile ↗
          </SmartLink>
        </div>

        <ul className="flex-1 divide-y divide-[var(--os-border-subtle)] overflow-auto">
          {repos.map((repo) => {
            const isSelected = activeRepo?.id === repo.id;
            return (
              <li key={repo.id}>
                <button
                  type="button"
                  onClick={() => pushRoute("github", repo.name)}
                  className={`w-full border-l-2 px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-l-[var(--os-accent)] bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
                      : "border-l-transparent hover:bg-[var(--os-hover)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-[var(--os-accent)]">
                      {repo.name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[#d97706] dark:text-[#fbbf24]">
                      ★ {repo.stargazers_count}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--os-text-secondary)]">
                    {repo.description}
                  </p>
                  <span className="fluent-pill mt-2 inline-block rounded px-1.5 py-0.5 text-[10px]">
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
        className={`min-w-0 flex-1 flex-col overflow-auto p-6 ${
          showingDetailOnMobile ? "flex" : "hidden md:flex"
        }`}
      >
        {showingDetailOnMobile && (
          <button
            type="button"
            onClick={handleBack}
            className="fluent-btn-secondary mb-3 self-start rounded-md px-3 py-1 text-xs font-medium md:hidden"
          >
            ← Back to repos
          </button>
        )}

        {activeRepo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--os-border-subtle)] pb-4">
              <div>
                <p className="font-mono text-[11px] text-[var(--os-text-muted)]">
                  {activeRepo.full_name}
                </p>
                <h2 className="mt-0.5 text-xl font-semibold text-[var(--os-text-primary)]">
                  {activeRepo.name}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--os-text-secondary)]">
                  {activeRepo.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeRepo.homepage && (
                  <SmartLink
                    href={activeRepo.homepage}
                    browserTitle={`${activeRepo.name} — Live Demo`}
                    className="fluent-btn-primary rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Live Demo ↗
                  </SmartLink>
                )}
                <SmartLink
                  href={activeRepo.html_url}
                  browserTitle={activeRepo.full_name}
                  className="fluent-btn-secondary rounded-lg px-3.5 py-1.5 text-xs font-medium"
                >
                  Open Repo ↗
                </SmartLink>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="fluent-pill rounded-full px-2.5 py-1">
                Language: {activeRepo.language}
              </span>
              <span className="fluent-pill rounded-full px-2.5 py-1">
                ★ {activeRepo.stargazers_count} stars
              </span>
              <span className="fluent-pill rounded-full px-2.5 py-1">
                ⑂ {activeRepo.forks_count} forks
              </span>
            </div>

            {activeRepo.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeRepo.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-md border border-[var(--os-accent)]/30 bg-[var(--os-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--os-text-primary)]"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            )}

            <div className="fluent-card rounded-xl p-5">
              <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                README.md preview
              </p>
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[var(--os-text-secondary)]">
                {activeRepo.readme}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
