import {
  ACHIEVEMENTS,
  BADGES,
  CERTIFICATIONS,
  DOCUMENTS,
  EDUCATION,
  PORTFOLIO_PROFILE,
  PROJECTS,
  SOCIALS,
} from "@/lib/portfolioData";

export function GET() {
  const lines: string[] = [
    `# ${PORTFOLIO_PROFILE.name} — ${PORTFOLIO_PROFILE.osName}`,
    "",
    `> ${PORTFOLIO_PROFILE.role}`,
    "",
    PORTFOLIO_PROFILE.bio,
    "",
    `- Location: ${PORTFOLIO_PROFILE.location}`,
    `- Availability: ${PORTFOLIO_PROFILE.availability}`,
    `- Email: ${PORTFOLIO_PROFILE.email}`,
    `- Website: ${PORTFOLIO_PROFILE.url}`,
    `- Resume PDF: ${PORTFOLIO_PROFILE.url}/resume`,
    "",
    "## Education",
    ...EDUCATION.map(
      (e) =>
        `- **${e.institution}** — ${e.degree}, ${e.branch} (${e.year})${
          e.details.length ? ` | ${e.details.join("; ")}` : ""
        }`
    ),
    "",
    "## Skills",
    `- Languages: ${PORTFOLIO_PROFILE.skills.languages.join(", ")}`,
    `- Web & Frameworks: ${PORTFOLIO_PROFILE.skills.frameworks.join(", ")}`,
    `- Tools & DB: ${PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}`,
    "",
    "## Projects",
    ...PROJECTS.map((p) => {
      const links = [
        p.liveUrl ? `[Live](${p.liveUrl})` : null,
        p.githubUrl ? `[GitHub](${p.githubUrl})` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      return `- **${p.title}** (${p.category}, ${p.status}): ${p.summary} Stack: ${p.stack.join(", ")}.${links ? ` ${links}` : ""}`;
    }),
    "",
    "## Certifications",
    ...CERTIFICATIONS.map(
      (c) =>
        `- **${c.name}** — ${c.issuerDetail} (${c.date})${
          c.credentialId ? ` [ID: ${c.credentialId}]` : ""
        } · [Verify](${c.verifyUrl})${
          c.documentId ? ` · [PDF](${PORTFOLIO_PROFILE.url}/reader/${c.documentId})` : ""
        }`
    ),
    "",
    "## Credly Badges",
    ...BADGES.map(
      (b) => `- **${b.name}** — ${b.issuer} (${b.date}) · [Verify](${b.verifyUrl})`
    ),
    "",
    "## Achievements",
    ...ACHIEVEMENTS.map((a) => `- **${a.name}** — ${a.award} (${a.year})`),
    "",
    "## Documents (PDF)",
    ...DOCUMENTS.map(
      (d) =>
        `- ${d.title} (${d.sizeLabel ?? "PDF"}): ${PORTFOLIO_PROFILE.url}${d.url}`
    ),
    "",
    "## Links",
    ...SOCIALS.map((s) => `- ${s.social}: ${s.url}`),
    `- Credly: ${PORTFOLIO_PROFILE.credlyUrl}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
