"use server";

import { createClient } from "@/lib/supabase/server";

export interface ChangelogRelease {
  version: string;
  date: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  howTo: string;
}

const staticChangelogs: ChangelogRelease[] = [
  {
    version: "v3.1.0",
    date: "September 7, 2026",
    title: "More Affordable & Market Friendly Pricing",
    badge: "Update",
    description: "We've significantly reduced the pricing of our premium tiers to make the platform more accessible for early-stage founders and growing teams.",
    highlights: [
      "Founder Plan: Reduced to $19/mo (or $15/mo billed annually), down from $49/mo.",
      "Recruiter / Studio Plan: Reduced to $79/mo (or $59/mo billed annually), down from $199/mo.",
      "Pricing UI Updates: Refreshed pricing and checkout pages to accurately reflect the new subscription costs and improved savings calculations."
    ],
    howTo: "Visit the /pricing page to see the new tiers or /checkout to subscribe at the new rates."
  },
  {
    version: "v3.0.0",
    date: "July 22, 2026",
    title: "Messaging System Overhaul, AI Job Parser, Real-Time Presence & Account Analytics",
    badge: "Major Release",
    description: "A flagship platform upgrade introducing real-time glassmorphic messaging, AI-powered job description parsing, user presence tracking (Online/Offline & Last Seen), feed post impression counters, LinkedIn-style educational qualifications, and account reach visitor analytics.",
    highlights: [
      "Messaging Overhaul: Glassmorphic composer, auto-resizing textareas up to 160px, read receipts (✓/✓✓), floating reaction toolbar, Gemini AI smart replies, thread pin management, and draft saving.",
      "Real-Time User Presence Engine: Heartbeat detection resolving Online/Offline status and relative last-seen timestamps across messaging, member cards, and post author cards.",
      "AI Job Description & Requirements Parser: Integrated Gemini AI parser and 1-click Auto-Fill modal drawer on /dashboard/jobs/new.",
      "Feed Post Impression Tracker & Engagement Popover: View counter on social feed posts, automated viewport intersection observer, and engagement modal displaying viewer list.",
      "LinkedIn-Style Educational Qualifications: Interactive timeline view on user profiles with modal editor for degrees, universities, and study dates.",
      "Account Reach Analytics Dashboard: 'Who Viewed Your Profile' visitor tracking card and total engagement metrics on the main dashboard."
    ],
    howTo: "Go to Dashboard -> Messages to try out the redesigned messaging experience and AI smart replies. Head to Dashboard -> Jobs -> New Job to test the 1-click AI Auto-Fill parser!"
  },
  {
    version: "v2.5.0",
    date: "July 9, 2026",
    title: "Account Security Audit Ledger & Infinite Logo Marquee Carousel",
    badge: "Minor Update",
    description: "Added a real-time account security audit log ledger, enabling users to track administrative and credential events from their settings panel. Added smooth, hardware-accelerated logo marquee tracks to the landing page and resolved critical layout and TypeScript union type checks.",
    highlights: [
      "Security Audit Log Ledger: Tracks user actions such as login attempts, registration events, profile settings revisions, and AI API keys modifications.",
      "Settings Security Card UI: Built a dedicated Security Audit tab inside the settings panel listing IP addresses, clients, action levels, and timestamps.",
      "Logo Cloud Marquee track: Registered marquee-left and marquee-right Tailwind CSS animations for infinite marquee logo clouds.",
      "Profile Router Repair: Fixed duplicate brackets at the end of the founder profile sub-route preventing rendering.",
      "Strong Dashboard Tab Typing: Declared explicit types for dashboard TABS arrays to resolve union typing errors."
    ],
    howTo: "Go to Dashboard -> Settings -> Security Audit to view your account activity logs."
  }
];

export async function getChangelogReleases(): Promise<{ data: ChangelogRelease[]; error: string | null }> {
  const supabase = await createClient();
  try {
    const { data, error } = await (supabase as any)
      .from("changelogs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: staticChangelogs, error: null };
    }

    const mapped: ChangelogRelease[] = data.map((c: any) => ({
      version: c.version,
      date: new Date(c.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      title: c.title,
      badge: c.badge || "Release",
      description: c.description,
      highlights: c.highlights || [],
      howTo: c.how_to || "",
    }));

    return { data: mapped, error: null };
  } catch (e: any) {
    return { data: staticChangelogs, error: null };
  }
}
