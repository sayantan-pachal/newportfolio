import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import {
  CERTIFICATIONS,
  EDUCATION,
  PORTFOLIO_PROFILE,
  SOCIALS,
} from "@/lib/portfolioData";
import { TabAwayTitle } from "@/components/os/TabAwayTitle";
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
    creator: "@sayantan_pachal",
  },
};

export const viewport: Viewport = {
  themeColor: "#071126",
  colorScheme: "dark light",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: PORTFOLIO_PROFILE.name,
      alternateName: PORTFOLIO_PROFILE.nickname,
      url: PORTFOLIO_PROFILE.url,
      image: `${PORTFOLIO_PROFILE.url}${PORTFOLIO_PROFILE.profilePhoto}`,
      email: `mailto:${PORTFOLIO_PROFILE.email}`,
      jobTitle: PORTFOLIO_PROFILE.role,
      description: PORTFOLIO_PROFILE.bio,
      alumniOf: EDUCATION.map((edu) => ({
        "@type": "EducationalOrganization",
        name: edu.institution,
      })),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Howrah",
        addressRegion: "West Bengal",
        addressCountry: "IN",
      },
      hasCredential: CERTIFICATIONS.map((cert) => ({
        "@type": "EducationalOccupationalCredential",
        name: cert.name,
        url: cert.verifyUrl,
        recognizedBy: {
          "@type": "Organization",
          name: cert.issuerDetail,
        },
        ...(cert.credentialId ? { identifier: cert.credentialId } : {}),
      })),
      sameAs: [...SOCIALS.map((s) => s.url), PORTFOLIO_PROFILE.credlyUrl],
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
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full dark antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full w-full overflow-hidden bg-[var(--bg-obsidian)] text-[var(--os-text-primary)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <TabAwayTitle />
        {children}
      </body>
    </html>
  );
}
