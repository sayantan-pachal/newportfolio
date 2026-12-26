import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(PORTFOLIO_PROFILE.url),
  title: {
    default: PORTFOLIO_PROFILE.title,
    template: `%s | ${PORTFOLIO_PROFILE.name}`,
  },
  description: PORTFOLIO_PROFILE.description,
  authors: [{ name: PORTFOLIO_PROFILE.name, url: PORTFOLIO_PROFILE.url }],
  creator: PORTFOLIO_PROFILE.name,
  openGraph: {
    type: "website",
    url: PORTFOLIO_PROFILE.url,
    title: PORTFOLIO_PROFILE.title,
    description: PORTFOLIO_PROFILE.description,
    siteName: PORTFOLIO_PROFILE.osName,
    images: [{ url: "/api/og?app=home", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: PORTFOLIO_PROFILE.title,
    description: PORTFOLIO_PROFILE.description,
    images: ["/api/og?app=home"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07111f",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: PORTFOLIO_PROFILE.name,
      url: PORTFOLIO_PROFILE.url,
      jobTitle: PORTFOLIO_PROFILE.role,
      description: PORTFOLIO_PROFILE.bio,
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: `${PORTFOLIO_PROFILE.institution}, ${PORTFOLIO_PROFILE.university}`,
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Howrah / Kolkata",
        addressRegion: "West Bengal",
        addressCountry: "IN",
      },
      sameAs: [PORTFOLIO_PROFILE.githubUrl, PORTFOLIO_PROFILE.linkedinUrl],
      knowsAbout: PORTFOLIO_PROFILE.allSkills,
    },
    {
      "@type": "WebSite",
      name: PORTFOLIO_PROFILE.title,
      alternateName: PORTFOLIO_PROFILE.osName,
      url: PORTFOLIO_PROFILE.url,
      description: PORTFOLIO_PROFILE.description,
      author: {
        "@type": "Person",
        name: PORTFOLIO_PROFILE.name,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full dark antialiased`}
    >
      <body className="h-full w-full overflow-hidden bg-[var(--bg-obsidian)] text-[var(--text-primary)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
