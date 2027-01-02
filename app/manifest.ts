import type { MetadataRoute } from "next";
import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PORTFOLIO_PROFILE.name} | ${PORTFOLIO_PROFILE.osName}`,
    short_name: PORTFOLIO_PROFILE.osName,
    description: PORTFOLIO_PROFILE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#071126",
    theme_color: "#071126",
    icons: [
      {
        src: "/images/brand/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/images/brand/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
