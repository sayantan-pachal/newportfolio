import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import {
  getDocumentById,
  getProjectBySlug,
  OG_CARDS,
  PORTFOLIO_PROFILE,
} from "@/lib/portfolioData";

export const runtime = "nodejs";

let cachedLogoDataUri: string | null = null;

function getBrandLogoDataUri(): string | null {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri;
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "images",
      "brand",
      "logo.png"
    );
    const bytes = fs.readFileSync(filePath);
    cachedLogoDataUri = `data:image/png;base64,${bytes.toString("base64")}`;
    return cachedLogoDataUri;
  } catch {
    cachedLogoDataUri = "";
    return null;
  }
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const docParam = sp.get("doc");
  const projectParam = sp.get("project");
  const appParam = sp.get("app")?.toLowerCase() ?? "home";

  let card = OG_CARDS[appParam] ?? OG_CARDS.home;
  const brandLogoUri = getBrandLogoDataUri();

  if (docParam) {
    const doc = getDocumentById(docParam);
    if (doc) {
      card = {
        badge: `Adobe Acrobat • ${doc.category.toUpperCase()}`,
        title: doc.title,
        subtitle: `${doc.issuer ?? PORTFOLIO_PROFILE.name}${doc.date ? ` • ${doc.date}` : ""}${doc.sizeLabel ? ` • ${doc.sizeLabel}` : ""}`,
        accent: "#FA0F00",
      };
    }
  } else if (projectParam) {
    const project = getProjectBySlug(projectParam);
    if (project) {
      card = {
        badge: `File Explorer • ${project.category}`,
        title: project.title,
        subtitle: project.summary,
        accent: "#f5b82e",
      };
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #071126 0%, #0d1b3d 55%, #060b14 100%)",
          padding: "64px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          border: "2px solid rgba(96, 205, 255, 0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "9999px",
                background: card.accent,
              }}
            />
            <div
              style={{
                fontSize: "24px",
                color: card.accent,
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              {card.badge}
            </div>
          </div>

          {brandLogoUri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brandLogoUri}
              alt=""
              width={64}
              height={54}
              style={{ objectFit: "contain" }}
            />
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#f8fafc",
            }}
          >
            {card.title}
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#cbd5e1",
              lineHeight: 1.35,
              maxWidth: "980px",
            }}
          >
            {card.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <span>{PORTFOLIO_PROFILE.url.replace("https://", "")}</span>
          <span>{PORTFOLIO_PROFILE.osName}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
