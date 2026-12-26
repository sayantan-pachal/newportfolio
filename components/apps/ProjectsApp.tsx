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
      <div className="mx-auto flex h-full max-w-3xl flex-col gap-5 p-6 text-[#f8fafc]">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <button
            type="button"
            onClick={handleBack}
            className="fluent-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            ← Back to Projects
          </button>
          <span className="font-mono text-[11px] text-[#94a3b8]">
            /projects/{selectedProject.slug}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#60cdff]/35 bg-[#60cdff]/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#60cdff]">
              {selectedProject.category}
            </span>
            {selectedProject.code && (
              <span className="fluent-pill rounded-full px-2.5 py-0.5 font-mono">
                {selectedProject.code}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#f8fafc]">
            {selectedProject.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">
            {selectedProject.summary}
          </p>
        </div>

        <div className="fluent-card rounded-xl p-5">
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
            Highlights & Architecture
          </h2>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[#cbd5e1]">
            {selectedProject.details.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#60cdff]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
            Tech Stack
          </h2>
          <div className="flex flex-wrap gap-2">
            {selectedProject.stack.map((tech) => (
              <span key={tech} className="fluent-pill rounded-md px-2.5 py-1">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pb-4 pt-1">
          {selectedProject.liveUrl && (
            <a
              href={selectedProject.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="fluent-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Visit Live App ↗
            </a>
          )}
          {selectedProject.githubUrl && (
            <a
              href={selectedProject.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="fluent-btn-secondary rounded-lg px-4 py-2 text-xs font-medium"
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
    <div className="flex h-full flex-col gap-5 p-6 text-[#f8fafc]">
      {/* Explorer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight text-[#f8fafc]">
            Projects Explorer
          </h1>
          <p className="mt-0.5 text-xs text-[#94a3b8]">
            {filtered.length} featured project{filtered.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-all ${
                category === cat
                  ? "border-transparent bg-[#0078d4] text-white shadow-[0_0_16px_rgba(0,120,212,0.35)]"
                  : "border-white/[0.12] bg-white/[0.05] text-[#cbd5e1] hover:bg-white/[0.1] hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 pb-5 sm:grid-cols-2">
        {filtered.map((project) => (
          <article
            key={project.slug}
            className="fluent-card fluent-card-interactive flex flex-col justify-between rounded-xl p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
                  {project.category}
                </span>
                {project.code && (
                  <span className="rounded-md border border-[#60cdff]/25 bg-[#60cdff]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#7dd3fc]">
                    {project.code}
                  </span>
                )}
              </div>

              <h2 className="mt-2 text-[17px] font-semibold tracking-tight text-[#f8fafc]">
                {project.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#cbd5e1]">
                {project.summary}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="fluent-pill rounded-md px-2 py-0.5"
                  >
                    {tech}
                  </span>
                ))}
                {project.stack.length > 4 && (
                  <span className="fluent-pill rounded-md px-2 py-0.5 text-[#cbd5e1]">
                    +{project.stack.length - 4}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-3.5 text-xs">
              <button
                type="button"
                onClick={() => pushRoute("projects", project.slug)}
                className="fluent-btn-primary rounded-lg px-3 py-1.5 text-[11px] font-semibold"
              >
                Inspect Details →
              </button>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="fluent-btn-secondary rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                >
                  Live ↗
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="fluent-btn-secondary rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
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
