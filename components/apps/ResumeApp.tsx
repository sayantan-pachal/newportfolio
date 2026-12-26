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
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[rgba(14,17,24,0.65)] px-4 py-2.5">
        <div className="flex items-center gap-1.5 text-xs text-[#cbd5e1]">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(75, z - 10))}
            className="fluent-btn-secondary rounded-md px-2.5 py-1 text-xs font-medium"
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="min-w-12 text-center font-mono text-[11px] font-medium text-[#f8fafc]">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(130, z + 10))}
            className="fluent-btn-secondary rounded-md px-2.5 py-1 text-xs font-medium"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="ml-1 rounded-md px-2 py-1 text-[11px] text-[#94a3b8] transition-colors hover:bg-white/[0.08] hover:text-[#f8fafc]"
          >
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="fluent-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
        >
          <span>Download PDF</span>
        </button>
      </div>

      {pdfNotice && (
        <div className="border-b border-[#f59e0b]/35 bg-[#f59e0b]/12 px-4 py-2 text-xs text-[#fde68a]">
          {pdfNotice}
        </div>
      )}

      {/* Printable / Readable HTML Resume Sheet */}
      <div className="flex-1 overflow-auto bg-[rgba(10,13,20,0.68)] p-5 sm:p-6">
        <article
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
          className="mx-auto max-w-2xl rounded-xl border border-white/[0.12] bg-[#141923] p-6 text-[#f8fafc] shadow-[0_20px_48px_rgba(0,0,0,0.5)] transition-transform sm:p-8"
        >
          <header className="border-b border-white/[0.1] pb-4">
            <h1 className="text-2xl font-bold tracking-tight text-[#f8fafc]">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#60cdff]">
              {PORTFOLIO_PROFILE.role}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#cbd5e1]">
              <span>{PORTFOLIO_PROFILE.location}</span>
              <a
                href={PORTFOLIO_PROFILE.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#60cdff]"
              >
                sayantanpachal.me
              </a>
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#60cdff]"
              >
                github.com/{PORTFOLIO_PROFILE.githubUsername}
              </a>
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#60cdff]"
              >
                linkedin.com/in/{PORTFOLIO_PROFILE.linkedinUsername}
              </a>
            </div>
          </header>

          <section className="mt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
              Education
            </h2>
            <div className="mt-2 flex flex-col justify-between gap-0.5 sm:flex-row">
              <div>
                <p className="text-sm font-semibold text-[#f8fafc]">
                  {PORTFOLIO_PROFILE.institution}
                </p>
                <p className="text-xs text-[#cbd5e1]">
                  {PORTFOLIO_PROFILE.education} ({PORTFOLIO_PROFILE.university})
                </p>
              </div>
              <span className="font-mono text-xs text-[#94a3b8]">
                {PORTFOLIO_PROFILE.duration}
              </span>
            </div>
          </section>

          <section className="mt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
              Technical Skills
            </h2>
            <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#cbd5e1]">
              <p>
                <strong className="text-[#f8fafc]">Languages: </strong>
                {PORTFOLIO_PROFILE.skills.languages.join(", ")}
              </p>
              <p>
                <strong className="text-[#f8fafc]">Frameworks & 3D: </strong>
                {PORTFOLIO_PROFILE.skills.frameworks.join(", ")}
              </p>
              <p>
                <strong className="text-[#f8fafc]">Databases & Cloud: </strong>
                {PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}
              </p>
            </div>
          </section>

          <section className="mt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
              Featured Projects
            </h2>
            <div className="mt-2.5 space-y-3.5">
              {PROJECTS.map((project) => (
                <div key={project.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#f8fafc]">
                      {project.title}
                      {project.code ? (
                        <span className="ml-2 font-mono text-[11px] text-[#60cdff]">
                          {project.code}
                        </span>
                      ) : null}
                    </h3>
                    <span className="text-[11px] text-[#94a3b8]">
                      {project.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#cbd5e1]">
                    {project.summary}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#94a3b8]">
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
