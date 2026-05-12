import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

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
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "StartupSync",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${playfair.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
