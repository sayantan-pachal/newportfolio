import type { Metadata } from "next";
import { Suspense } from "react";
import { OSShell } from "@/components/os/OSShell";
import {
  getStaticRouteSlugs,
  OS_APPS,
  PORTFOLIO_PROFILE,
  PROJECTS,
} from "@/lib/portfolioData";

interface CatchAllPageProps {
  params: Promise<{ slug?: string[] }>;
}

export function generateStaticParams() {
  return getStaticRouteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CatchAllPageProps): Promise<Metadata> {
  const { slug = [] } = await params;

  if (slug.length === 0) {
    return {
      title: { absolute: PORTFOLIO_PROFILE.title },
      description: PORTFOLIO_PROFILE.description,
      openGraph: {
        title: PORTFOLIO_PROFILE.title,
        description: PORTFOLIO_PROFILE.description,
        images: [{ url: "/api/og?app=home", width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/api/og?app=home"],
      },
    };
  }

  if (slug[0] === "projects" && slug[1]) {
    const project = PROJECTS.find((item) => item.slug === slug[1]);
    if (project) {
      return {
        title: project.title,
        description: project.summary,
        openGraph: {
          title: `${project.title} | ${PORTFOLIO_PROFILE.name}`,
          description: project.summary,
          images: [{ url: "/api/og?app=projects", width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          images: ["/api/og?app=projects"],
        },
      };
    }
  }

  const app = OS_APPS.find((item) => item.id === slug[0]);
  if (app) {
    const ogUrl = `/api/og?app=${encodeURIComponent(app.id)}`;
    return {
      title: app.name,
      description: app.description,
      openGraph: {
        title: `${app.name} | ${PORTFOLIO_PROFILE.name}`,
        description: app.description,
        images: [{ url: ogUrl, width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: [ogUrl],
      },
    };
  }

  return {
    title: PORTFOLIO_PROFILE.osName,
    description: PORTFOLIO_PROFILE.description,
    openGraph: {
      images: [{ url: "/api/og?app=home", width: 1200, height: 630 }],
    },
  };
}

async function OSShellWithParams({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const activePath = slug.length > 0 ? `/${slug.join("/")}` : "/";

  return <OSShell initialPath={activePath} />;
}

export default function CatchAllPage({ params }: CatchAllPageProps) {
  return (
    <Suspense fallback={<OSShell initialPath="/" />}>
      <OSShellWithParams params={params} />
    </Suspense>
  );
}
