"use client";

import { useState } from "react";
import {
  getProjectBySlug,
  PROJECTS,
  type ProjectCategory,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack",
  "Systems & 3D",
  "Hackathons",
];

export function ProjectsApp() {
  const { windows, pushRoute, handleBack } = useWindowManager();
  const routeStack = windows.projects.routeStack;
  const activeSlug = routeStack[routeStack.length - 1] ?? "";
  const selectedProject = activeSlug ? getProjectBySlug(activeSlug) : undefined;

  const [category, setCategory] = useState<"All" | ProjectCategory>("All");

  if (selectedProject) {
    return (
      <div className="mx-auto flex h-full max-w-3xl flex-col gap-5 p-5 text-[var(--text-primary)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
          >
            ← Back to Projects
          </button>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            /projects/{selectedProject.slug}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--border-active)] bg-[var(--accent-indigo)]/20 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-sky)]">
              {selectedProject.category}
            </span>
            {selectedProject.code && (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-cyan)]">
                {selectedProject.code}
              </span>
            )}
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
            {selectedProject.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {selectedProject.summary}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
          <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Highlights & Architecture
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {selectedProject.details.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-cyan)]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Tech Stack
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {selectedProject.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {selectedProject.liveUrl && (
            <a
              href={selectedProject.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-[var(--border-active)] bg-[var(--accent-cyan)]/15 px-4 py-2 text-xs font-medium text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)]/25"
            >
              Visit Live App ↗
            </a>
          )}
          {selectedProject.githubUrl && (
            <a
              href={selectedProject.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-white/10"
            >
              View Source Repo ↗
            </a>
          )}
        </div>
      </div>
    );
  }

  const filtered =
    category === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return (
    <div className="flex h-full flex-col gap-4 p-5 text-[var(--text-primary)]">
      {/* Explorer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h1 className="text-base font-semibold">Projects Explorer</h1>
          <p className="text-xs text-[var(--text-muted)]">
            {filtered.length} featured project{filtered.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                category === cat
                  ? "border-[var(--border-active)] bg-[var(--accent-sky)]/20 text-[var(--accent-sky)]"
                  : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 pb-4 sm:grid-cols-2">
        {filtered.map((project) => (
          <article
            key={project.slug}
            className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-4 transition-colors hover:border-[var(--border-active)] hover:bg-white/[0.05]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
                  {project.category}
                </span>
                {project.code && (
                  <span className="font-mono text-[10px] text-[var(--accent-cyan)]">
                    {project.code}
                  </span>
                )}
              </div>

              <h2 className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">
                {project.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {project.summary}
              </p>

              <div className="mt-3 flex flex-wrap gap-1">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                  >
                    {tech}
                  </span>
                ))}
                {project.stack.length > 4 && (
                  <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                    +{project.stack.length - 4}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/5 pt-3 text-[11px]">
              <button
                type="button"
                onClick={() => pushRoute("projects", project.slug)}
                className="rounded-md border border-[var(--border-active)] bg-[var(--accent-cyan)]/10 px-2.5 py-1 font-medium text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/20"
              >
                Inspect Details →
              </button>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[var(--text-secondary)] hover:text-white"
                >
                  Live ↗
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[var(--text-secondary)] hover:text-white"
                >
                  Repo ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
