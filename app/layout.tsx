import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { PwaRegister } from "@/components/layout/PwaRegister";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";


const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://startupsync.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "StartupSync — The Startup Network for Founders and Builders",
    template: "%s | StartupSync",
  },
  description:
    "A clean startup network for discovering companies, meeting founders, hiring builders, and turning ecosystem momentum into useful conversations.",
  keywords: [
    "startup networking",
    "founder community",
    "startup jobs",
    "co-founder matching",
    "startup hiring",
    "startup discovery",
    "founder network",
  ],
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "StartupSync",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "StartupSync",
    url: siteUrl,
    title: "StartupSync — The Startup Network for Founders and Builders",
    description:
      "Discover startups, connect with founders, and hire builders from one modern startup network.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "StartupSync platform preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StartupSync — Startup Network for Founders",
    description:
      "Discover companies, meet founders, and hire builders in one clean startup network.",
    images: ["/twitter-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    "@type": "Organization",
    name: "StartupSync",
    url: siteUrl,
    logo: `${siteUrl}/opengraph-image`,
    sameAs: [
      process.env.NEXT_PUBLIC_SOCIAL_X_URL,
      process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
      process.env.NEXT_PUBLIC_SOCIAL_GITHUB_URL,
    ].filter(Boolean),
  };

  const websiteSchema = {
    "@type": "WebSite",
    name: "StartupSync",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/startups?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
        >{`
          (() => {
            try {
              const stored = localStorage.getItem('theme');
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (stored === 'dark' || (!stored && prefersDark)) {
                document.documentElement.classList.add('dark');
                document.documentElement.classList.remove('light');
              } else {
                document.documentElement.classList.add('light');
                document.documentElement.classList.remove('dark');
              }
            } catch {}
          })();
        `}</Script>
        <script
          id="schema-org"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [organizationSchema, websiteSchema],
            }),
          }}
        />
      </head>
      <body
        className="font-sans antialiased"
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div id="main-content" tabIndex={-1} className="page-content">
          {children}
        </div>
        <PwaRegister />
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
