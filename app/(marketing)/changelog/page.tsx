import { Sparkles, Zap, ShieldCheck, LayoutTemplate, Rocket, Code2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const updates = [
  {
    version: "v3.0.0",
    date: "July 22, 2026",
    title: "Messaging System Overhaul, AI Job Parser, Real-Time Presence & Account Analytics",
    badge: "Major Release",
    icon: Sparkles,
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
    icon: ShieldCheck,
    description: "Added a real-time account security audit log ledger, enabling users to track administrative and credential events from their settings panel. Added smooth, hardware-accelerated logo marquee tracks to the landing page and resolved critical layout and TypeScript union type checks.",
    highlights: [
      "Security Audit Log Ledger: Tracks user actions such as login attempts, registration events, profile settings revisions, and AI API keys modifications.",
      "Settings Security Card UI: Built a dedicated Security Audit tab inside the settings panel listing IP addresses, clients, action levels, and timestamps.",
      "Logo Cloud Marquee track: Registered marquee-left and marquee-right Tailwind CSS animations for infinite marquee logo clouds.",
      "Profile Router Repair: Fixed duplicate brackets at the end of the founder profile sub-route preventing rendering.",
      "Strong Dashboard Tab Typing: Declared explicit types for dashboard TABS arrays to resolve union typing errors.",
      "Verification: Type checks and automated test suites successfully passed."
    ],
    howTo: "Go to Dashboard -> Settings -> Security Audit to view your account activity logs. View the landing page logo cloud to see the scrolling animations in action."
  },
  {
    version: "v2.4.0",
    date: "June 18, 2026",
    title: "Supabase Database Synchronization & Inbox Management",
    badge: "Minor Update",
    icon: ShieldCheck,
    description: "Successfully applied and synchronized missing database migrations and schema updates with the remote Supabase project. This update establishes correct database structures for premium billing tiers, AI usage tracking, and thread-based inbox organization, ensuring robust runtime operation.",
    highlights: [
      "Database Synchronization: Applied and registered migrations 023, 028, 029, and 032 directly to the active remote Supabase project.",
      "Billing Tier Schema Integration: Added billing_tier column to profiles table to support Builder, Founder, and Recruiter tiers.",
      "AI Usage Tracking: Created the ai_usage_logs table to audit and enforce query limits for AI search matchmaking and pitch validations.",
      "Inbox Management: Expanded thread_participants with inbox_category and deleted_at columns for primary, general, and requests thread sorting.",
      "Notifications RLS Security: Configured Notifications insert service role row-level security policy for secure server-side inserts.",
      "System Verification: Achieved 100% test coverage compliance with all 65 unit tests passing successfully."
    ],
    howTo: "Premium feature gating, AI limits, and inbox categorization are now actively supported by the synced database schema. Go to your Thread Inbox to manage different inbox categories."
  },
  {
    version: "v2.3.0",
    date: "June 12, 2026",
    title: "Platform-Wide UI Overhaul, Rich Blog Engine & Page Redesigns",
    badge: "Major Release",
    icon: Sparkles,
    description: "A sweeping visual upgrade across the entire StartupSync platform. Every marketing page has been redesigned with premium ambient effects, rich micro-animations, and polished layouts. The blog engine now features 8 in-depth articles with reading progress bars, author bios, social sharing, and related post recommendations. Careers, Community, and Events pages have been completely rebuilt from stubs into full-featured premium experiences.",
    highlights: [
      "Blog Engine Expansion: 8 rich articles with premium detail pages, reading progress bars, author bio cards, social sharing, and related post recommendations.",
      "Careers Page Redesign: Full culture values, perks & benefits grid, and life-at-StartupSync section replacing the previous stub.",
      "Community Landing Page: New community stats dashboard, featured discussions, guidelines preview, and animated join CTA.",
      "Events Page Overhaul: Upcoming events with countdown cards, past events archive, speaker highlights, and premium hover effects.",
      "About, Features, Contact, Pricing Polish: Enhanced sections, richer content, additional FAQ items, and founder story narratives.",
      "Privacy & Terms Refresh: Expanded compliance sections, updated dates, and improved navigation with table of contents.",
      "Error State Premium Design: Redesigned 404, error, and loading pages with branded animations and ambient effects."
    ],
    howTo: "Browse any page on the platform to experience the redesigned UI. Visit /blog to explore the expanded article library with rich detail pages. Check /careers, /community, and /events for the new full-featured pages."
  },
  {
    version: "v2.2.0",
    date: "June 10, 2026",
    title: "AI Pitch History Management, Fast Filters, and RLS Deletion Policies",
    badge: "Minor Update",
    icon: Code2,
    description: "Empowering founders with full control over their validated startup ideas. Users can now search and filter their entire pitch history by keyword or industry sector, delete old or outdated analysis runs with security policies protecting their data, and see instant UI responses.",
    highlights: [
      "Secure Pitch History Deletion: Implemented a dedicated DELETE database policy and safe server actions to delete pitches.",
      "Instant Deletion Refetching: The validation interface automatically selects the next latest record on delete.",
      "Keyword History Search: Query previous idea names and taglines using the fast filter bar.",
      "Industry Sector Filter: Instantly drill down into specific sectors (e.g. AI & SaaS, Fintech, Developer Tools).",
      "Full Test Coverage: Added robust integration assertions ensuring deletion safety and authentication checks."
    ],
    howTo: "Go to Dashboard -> Pitch Validator. Use the new search bar and industry selector at the top of the sidebar history. Hover over any past validation item to see the delete (Trash) icon and click to remove."
  },
  {
    version: "v2.1.0",
    date: "June 6, 2026",
    title: "AI Pitch Validator, Co-founder Matchmaking, and Checkout Subscriptions",
    badge: "Major Update",
    icon: Sparkles,
    description: "A major release introducing the AI Pitch Validator page, synergic team matching, and dual payment gateways for premium subscriptions.",
    highlights: [
      "AI Pitch Critiques: Submit your concept and receive instantaneous PMF/viability scores, tech recommendations, action items, strengths, and risks.",
      "Synergic Team Matchmaking: Algorithmic matchmaking linking your pitch details to developers and builders in the network.",
      "Stripe and Razorpay Gateways: Seamless checkout integration supporting multiple currencies, cards, UPI, and digital wallets.",
      "Interactive Subscription Checkout: Upgrades supporting Builder, Founder, and Recruiter tiers.",
      "Autopilot & Founder OS Analytics: AI hiring autopilot, analytics dashboards, and developer score tracking."
    ],
    howTo: "Visit /checkout to subscribe to a premium plan. Visit Dashboard -> Pitch Validator to input a startup idea name, tagline, description, and sector for analysis."
  },
  {
    version: "v2.0.0",
    date: "May 21, 2026",
    title: "AI Job Autopilot, Dynamic Resume Tailoring, and Live Trigger Engines",
    badge: "Major Release",
    icon: Rocket,
    description: "A monumental upgrade establishing SyncHub AI as a fully automated background job hunting assistant. Candidates can configure autopilot matching rules once and let AI dynamically custom-tailor resumes, craft warm introductory referrals, and automate the application loop entirely in the background. We have also introduced real-time social engagement trigger systems.",
    highlights: [
      "Dynamic AI Resume Customization: Tailor resume bullet points side-by-side matching specific job stack requirements",
      "Automated Outreach Messaging: Auto-generate professional warm referral and follow-up templates matching target startup tones",
      "Interactive AI OCR Scanner Simulator: Upload and view real-time extracted profile capabilities and matching scores",
      "Background Autopilot Dashboard: Autotune target filters, remote preferences, salaries, and track pipeline application logs",
      "Social-Messaging Live Triggers: Synchronized automated updates keeping post likes, comment counts, and repost tracking active on the feed",
      "Robust Database Migration System: Successfully loaded and deployed idempotent Supabase database schemas and real-time channels using advanced browser automation"
    ],
    howTo: "Go to Dashboard -> Jobs -> Autopilot to configure your target job titles, locations, and tones. Toggle 'Autopilot Active' to start background applications. Head to any Job Detail page to test the interactive AI Drag-and-Drop Resume Scanner directly!"
  },
  {
    version: "v1.3.0",
    date: "May 17, 2026",
    title: "Founder Discovery, AI Shipyard UX, and Job Apply Experience Refresh",
    badge: "Platform Update",
    icon: Sparkles,
    description: "This release focused on usability and conversion across community and hiring surfaces. Founders can now be discovered faster, AI Shipyard feels more discussion-first, and Easy Apply is smoother and more premium.",
    highlights: [
      "Founders page redesigned with sticky filters, real sorting, and cleaner profile cards",
      "AI Shipyard upgraded with lane navigation and thread sorting (Hot/New/Top)",
      "Top Discussions and Repo Exchange rails for faster community discovery",
      "Easy Apply moved to a polished popup flow with improved interaction design",
      "Connection Cluster Map enhanced with stronger visual clarity and interaction feedback",
      "New branded favicon added for consistent tab identity"
    ],
    howTo: "Open Founders to use new filters and sorting, visit AI Shipyard to browse by lane and thread ranking, and test Easy Apply on any job detail page for the upgraded popup experience."
  },
  {
    version: "v1.2.0",
    date: "May 16, 2026",
    title: "Google Authentication & Seamless Onboarding",
    badge: "New Feature",
    icon: ShieldCheck,
    description: "We've entirely streamlined the signup and login process by integrating one-click Google Authentication. Gone are the days of forgotten passwords and slow onboarding. Jump straight into the ecosystem instantly.",
    highlights: [
      "One-click Google Sign-In",
      "Automatic username generation and collision handling",
      "Avatar and Profile data auto-sync from Google",
      "Refined, focused Auth UI removing visual clutter"
    ],
    howTo: "Simply head to the Login or Sign Up page and click 'Continue with Google'. Your profile will automatically be populated and you'll be dropped straight into your dashboard."
  },
  {
    version: "v1.1.0",
    date: "May 15, 2026",
    title: "AI Shipyard & Build Showcases",
    badge: "Major Update",
    icon: Zap,
    description: "Founders are building with AI faster than ever. We've introduced the 'AI Build' post type directly into the social feed. Share the specific AI tools, LLMs, and frameworks you're using, along with live demo links and GitHub repos.",
    highlights: [
      "Dedicated 'AI Build' post format",
      "Fields for Tool Name, Use Case, Demo URL, and Repo URL",
      "Beautiful glassmorphic glowing cards in the feed",
      "Clickable repository and live preview links right from the feed timeline"
    ],
    howTo: "When creating a new post from the Dashboard Feed, toggle the 'AI Build' switch. Fill in the specific AI stack you used, link your repo, and post. The community will instantly see a specialized glowing card."
  },
  {
    version: "v1.0.5",
    date: "May 14, 2026",
    title: "Premium Glassmorphic UI & 3D Mockups",
    badge: "Design",
    icon: LayoutTemplate,
    description: "We've elevated the visual identity of SyncHub AI to a premium, world-class standard. New 3D glassmorphic mockups and dynamic glowing networks have been integrated across the platform.",
    highlights: [
      "Stunning new Hero section visuals",
      "Dynamic data-driven network graph aesthetic",
      "Polished, consistent dark-mode styling across the marketing layer",
      "Smooth layout transitions and interaction affordances"
    ],
    howTo: "Simply browse the landing page to experience the new aesthetic. All UI components across the dashboard will begin adopting this standard."
  }
];

export default function ChangelogPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] h-[400px] w-[400px] rounded-full bg-brand-500/10 blur-[100px]" />
      </div>

      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-20 animate-fade-in">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-brand-400 shadow-[0_0_15px_rgba(var(--brand-500),0.2)]">
              <Sparkles className="h-4 w-4" /> Product Updates
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Building the <span className="brand-gradient">Future</span>
            </h1>
            <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
              Track the evolution of the ecosystem. Discover new tools, enhanced features, and platform upgrades.
            </p>
          </div>

          <div className="space-y-12">
            {updates.map((update, i) => (
              <div 
                key={update.version} 
                className="group relative rounded-[2rem] border border-white/10 bg-card/40 p-8 md:p-10 shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-all hover:bg-card/60 animate-fade-in"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                {/* Decorative glow */}
                <div className="absolute -inset-0.5 rounded-[2rem] bg-gradient-to-br from-brand-500/20 to-primary/0 opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none blur" />
                
                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                    <div className="flex items-center gap-5">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20 shadow-[0_0_20px_rgba(var(--brand-500),0.15)] group-hover:scale-110 transition-transform duration-500">
                        <update.icon className="h-8 w-8" />
                      </div>
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{update.title}</h2>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{update.badge}</span>
                          <span className="text-sm font-semibold text-muted-foreground">{update.version} • {update.date}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-foreground/90 text-lg leading-relaxed mb-8">
                      {update.description}
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Code2 className="h-4 w-4" /> What's New
                        </h4>
                        <ul className="space-y-3">
                          {update.highlights.map((highlight, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/20">
                                <span className="h-2 w-2 rounded-full bg-brand-500" />
                              </span>
                              <span className="text-foreground/80 leading-snug">{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {update.howTo && (
                        <div className="rounded-3xl bg-background/50 p-6 border border-white/5 h-fit shadow-inner">
                          <h4 className="text-sm font-bold uppercase tracking-widest text-brand-400 flex items-center gap-2 mb-3">
                            <Rocket className="h-4 w-4" /> How to use it
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {update.howTo}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-20 text-center">
            <Link href="/dashboard">
              <Button size="lg" className="rounded-full h-14 px-10 text-lg font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-[0_0_30px_rgba(var(--brand-500),0.3)] hover:shadow-[0_0_40px_rgba(var(--brand-500),0.5)] transition-all">
                Experience the Updates
              </Button>
            </Link>
          </div>
          
        </div>
      </section>
    </div>
  );
}
