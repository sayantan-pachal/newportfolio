"use client";

import { useState } from "react";
import { PORTFOLIO_PROFILE, PROJECTS } from "@/lib/portfolioData";

export function ResumeApp() {
  const [zoom, setZoom] = useState(100);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const handleDownloadPdf = async () => {
    setPdfNotice(null);
    try {
      const res = await fetch(PORTFOLIO_PROFILE.resumePath, { method: "HEAD" });
      if (res.ok) {
        const a = document.createElement("a");
        a.href = PORTFOLIO_PROFILE.resumePath;
        a.download = "Sayantan_Pachal_Resume.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        setPdfNotice(
          "resume.pdf hasn't been added to /public/resume.pdf yet. Drop the file there to enable one-click PDF downloads."
        );
      }
    } catch {
      setPdfNotice(
        "Unable to locate /public/resume.pdf right now. Drop your PDF into public/resume.pdf to enable downloads."
      );
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-white/[0.03] px-4 py-2">
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(75, z - 10))}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 hover:bg-white/10 hover:text-white"
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="min-w-11 text-center font-mono text-[11px]">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(130, z + 10))}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 hover:bg-white/10 hover:text-white"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="ml-1 rounded-md px-2 py-1 text-[11px] text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
          >
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-active)] bg-[var(--accent-cyan)]/15 px-3 py-1.5 text-xs font-medium text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)]/25"
        >
          <span>Download PDF</span>
        </button>
      </div>

      {pdfNotice && (
        <div className="border-b border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 px-4 py-2 text-xs text-[var(--accent-amber)]">
          {pdfNotice}
        </div>
      )}

      {/* Printable / Readable HTML Resume Sheet */}
      <div className="flex-1 overflow-auto bg-[#060b14] p-4 sm:p-6">
        <article
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
          className="mx-auto max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[#0f172a] p-6 text-[var(--text-primary)] shadow-2xl transition-transform sm:p-8"
        >
          <header className="border-b border-white/10 pb-4">
            <h1 className="text-2xl font-bold tracking-tight">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--accent-cyan)]">
              {PORTFOLIO_PROFILE.role}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
              <span>{PORTFOLIO_PROFILE.location}</span>
              <a
                href={PORTFOLIO_PROFILE.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[var(--accent-cyan)]"
              >
                sayantanpachal.me
              </a>
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[var(--accent-cyan)]"
              >
                github.com/{PORTFOLIO_PROFILE.githubUsername}
              </a>
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[var(--accent-cyan)]"
              >
                linkedin.com/in/{PORTFOLIO_PROFILE.linkedinUsername}
              </a>
            </div>
          </header>

          <section className="mt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-sky)]">
              Education
            </h2>
            <div className="mt-2 flex flex-col justify-between gap-0.5 sm:flex-row">
              <div>
                <p className="text-sm font-semibold">
                  {PORTFOLIO_PROFILE.institution}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {PORTFOLIO_PROFILE.education} ({PORTFOLIO_PROFILE.university})
                </p>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {PORTFOLIO_PROFILE.duration}
              </span>
            </div>
          </section>

          <section className="mt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-sky)]">
              Technical Skills
            </h2>
            <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <p>
                <strong className="text-[var(--text-primary)]">
                  Languages:{" "}
                </strong>
                {PORTFOLIO_PROFILE.skills.languages.join(", ")}
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">
                  Frameworks & 3D:{" "}
                </strong>
                {PORTFOLIO_PROFILE.skills.frameworks.join(", ")}
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">
                  Databases & Cloud:{" "}
                </strong>
                {PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}
              </p>
            </div>
          </section>

          <section className="mt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-sky)]">
              Featured Projects
            </h2>
            <div className="mt-2.5 space-y-3">
              {PROJECTS.map((project) => (
                <div key={project.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {project.title}
                      {project.code ? (
                        <span className="ml-2 font-mono text-[11px] text-[var(--accent-cyan)]">
                          {project.code}
                        </span>
                      ) : null}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {project.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {project.summary}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {project.stack.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
