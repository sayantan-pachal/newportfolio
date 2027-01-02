import type { Metadata } from "next";
import { Suspense } from "react";
import { OSShell } from "@/components/os/OSShell";
import {
  getDocumentById,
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

  const head = slug[0].toLowerCase();

  if (head === "explorer") {
    return {
      title: "File Explorer",
      description: `Browse ${PORTFOLIO_PROFILE.name}'s projects, documents, and certifications inside Windows 11 File Explorer.`,
      openGraph: {
        title: `File Explorer | ${PORTFOLIO_PROFILE.name}`,
        description: `Projects, Documents & Certifications inside SayantanOS.`,
        images: [{ url: "/api/og?app=projects", width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/api/og?app=projects"],
      },
    };
  }

  if (head === "documents" && !slug[1]) {
    return {
      title: "Documents",
      description: `Browse ${PORTFOLIO_PROFILE.name}'s Resume and certificate PDFs inside File Explorer.`,
      openGraph: {
        title: `Documents | ${PORTFOLIO_PROFILE.name}`,
        description: `Resume and certification PDF documents on SayantanOS.`,
        images: [{ url: "/api/og?app=reader", width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/api/og?app=reader"],
      },
    };
  }

  if (head === "videos") {
    return {
      title: "Videos",
      description: `Play local .mp4/.webm files or YouTube videos inside ${PORTFOLIO_PROFILE.osName} Videos Player.`,
      openGraph: {
        title: `Videos | ${PORTFOLIO_PROFILE.name}`,
        description: `Windows 11 style video player inside ${PORTFOLIO_PROFILE.osName}.`,
        images: [{ url: "/api/og?app=video", width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/api/og?app=video"],
      },
    };
  }

  if (head === "resume") {
    return {
      title: "Resume",
      description: `Resume of ${PORTFOLIO_PROFILE.name} — opened inside Adobe Acrobat Reader on SayantanOS.`,
      openGraph: {
        title: `Resume | ${PORTFOLIO_PROFILE.name}`,
        description: `View or download ${PORTFOLIO_PROFILE.name}'s resume PDF.`,
        images: [{ url: "/api/og?app=resume", width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/api/og?app=resume"],
      },
    };
  }

  if ((head === "reader" || head === "documents") && slug[1]) {
    const doc = getDocumentById(slug[1]);
    if (doc) {
      const ogUrl = `/api/og?doc=${encodeURIComponent(doc.id)}`;
      return {
        title: doc.title,
        description:
          doc.description ??
          `${doc.title} — opened inside Adobe Acrobat Reader on SayantanOS.`,
        openGraph: {
          title: `${doc.title} | ${PORTFOLIO_PROFILE.name}`,
          description: doc.description ?? doc.title,
          images: [{ url: ogUrl, width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          images: [ogUrl],
        },
      };
    }
  }

  if (head === "projects" && slug[1]) {
    const project = PROJECTS.find((item) => item.slug === slug[1]);
    if (project) {
      const ogUrl = `/api/og?project=${encodeURIComponent(project.slug)}`;
      return {
        title: project.title,
        description: project.summary,
        openGraph: {
          title: `${project.title} | ${PORTFOLIO_PROFILE.name}`,
          description: project.summary,
          images: [{ url: ogUrl, width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          images: [ogUrl],
        },
      };
    }
  }

  const app = OS_APPS.find((item) => item.id === head);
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
