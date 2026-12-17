import Link from "next/link";
import { Github, Twitter, Linkedin, Mail, Zap, ArrowRight } from "lucide-react";
import { companyContact } from "@/lib/site-contact";

const footerLinks = {
  Product: [
    { name: "Startup Directory", href: "/startups" },
    { name: "Founder Matching", href: "/founders" },
    { name: "Jobs & Equity", href: "/jobs" },
    { name: "All Features", href: "/features" },
    { name: "Pricing", href: "/pricing" },
  ],
  Company: [
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Careers", href: "/careers" },
    { name: "Blog", href: "/blog" },
    { name: "Changelog", href: "/changelog" },
  ],
  Resources: [
    { name: "Community", href: "/community" },
    { name: "Events", href: "/events" },
    { name: "Documentation", href: "/docs" },
    { name: "Value Hub", href: "/resources" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
    { name: "AI Transparency", href: "/ai-transparency" },
  ],
};

const socialLinks = [
  {
    name: "X / Twitter",
    href: process.env.NEXT_PUBLIC_SOCIAL_X_URL,
    icon: Twitter,
  },
  {
    name: "GitHub",
    href: process.env.NEXT_PUBLIC_SOCIAL_GITHUB_URL,
    icon: Github,
  },
  {
    name: "LinkedIn",
    href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
    icon: Linkedin,
  },
].filter((link): link is { name: string; href: string; icon: typeof Twitter } => Boolean(link.href));

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 dark:border-border/80 bg-white dark:bg-zinc-950">
      {/* Top shimmer */}
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

      {/* CTA Banner */}
      <div className="border-b border-slate-100 dark:border-zinc-900 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-white font-black text-xl md:text-2xl tracking-tight">
              Ready to find your co-founder?
            </h3>
            <p className="text-blue-100 text-sm font-medium mt-1">
              Connect with founders and verified builders. Free forever for creators.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-white text-blue-700 font-bold text-sm px-6 py-3 shadow-lg hover:bg-blue-50 transition-all hover:scale-[1.02]"
            >
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 text-white font-bold text-sm px-6 py-3 hover:bg-white/10 transition-all"
            >
              View pricing
            </Link>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6 lg:grid-cols-6">
          {/* Brand column */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 group select-none">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/30">
                <Zap className="h-4 w-4 fill-white text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-blue-600 dark:text-blue-500 lowercase">
                startupsync
              </span>
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
              The premier ecosystem for startup founders and builders. Discover,
              connect, and hire the next generation of innovators.
            </p>

            {/* Contact */}
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={`mailto:${companyContact.email}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                {companyContact.email}
              </a>
            </div>

            {/* Social icons */}
            {socialLinks.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
                  >
                    <social.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="col-span-1">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-foreground transition-colors font-medium"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 border-t border-slate-100 dark:border-zinc-900 pt-8 flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-xs text-muted-foreground dark:text-zinc-500">
            © {new Date().getFullYear()} StartupSync Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 px-4 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
