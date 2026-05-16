import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://startupsync.app";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "StartupSync — Discover, Connect & Hire in the Startup Ecosystem",
    template: "%s | StartupSync",
  },
  description:
    "The platform where founders discover startups, post jobs, find co-founders, and build meaningful connections in the startup ecosystem.",
  keywords: [
    "startup networking",
    "founder community",
    "startup jobs",
    "co-founder matching",
    "startup hiring",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "StartupSync",
    url: siteUrl,
    title: "StartupSync — Discover, Connect & Hire in the Startup Ecosystem",
    description:
      "A real-time startup network for founders, builders, hiring, and momentum.",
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
    title: "StartupSync — Discover, Connect & Hire",
    description:
      "A real-time startup network for founders, builders, hiring, and momentum.",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
        >{`
          (() => {
            try {
              const stored = localStorage.getItem('theme');
              const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
              const theme = stored === 'light' || stored === 'dark' ? stored : (prefersLight ? 'light' : 'dark');
              if (theme === 'light') document.documentElement.classList.add('light');
            } catch {}
          })();
        `}</Script>
        <Script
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
        className={`${dmSans.variable} ${playfair.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
