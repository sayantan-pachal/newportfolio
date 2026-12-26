import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { OG_CARDS, PORTFOLIO_PROFILE } from "@/lib/portfolioData";

export async function GET(request: NextRequest) {
  const appParam = request.nextUrl.searchParams.get("app")?.toLowerCase() ?? "home";
  const card = OG_CARDS[appParam] ?? OG_CARDS.home;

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
            "linear-gradient(135deg, #07111f 0%, #0d2137 55%, #060b14 100%)",
          padding: "64px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          border: "2px solid rgba(56, 189, 248, 0.25)",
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

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#f8fafc",
            }}
          >
            {card.title}
          </div>
          <div
            style={{
              fontSize: "30px",
              color: "#94a3b8",
              lineHeight: 1.35,
              maxWidth: "960px",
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
            color: "#64748b",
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
