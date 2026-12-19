import type { Metadata } from "next";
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
    };
  }

  if (slug[0] === "projects" && slug[1]) {
    const project = PROJECTS.find((item) => item.slug === slug[1]);
    if (project) {
      return {
        title: project.title,
        description: project.summary,
      };
    }
  }

  const app = OS_APPS.find((item) => item.id === slug[0]);
  if (app) {
    return {
      title: app.name,
      description: app.description,
    };
  }

  return {
    title: PORTFOLIO_PROFILE.osName,
    description: PORTFOLIO_PROFILE.description,
  };
}

export default async function CatchAllPage({ params }: CatchAllPageProps) {
  const { slug = [] } = await params;
  const activePath = slug.length > 0 ? `/${slug.join("/")}` : "/";

  return <OSShell initialPath={activePath} />;
}
