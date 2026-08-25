import Link from "next/link";
import { Zap, Github, Twitter, Linkedin, Mail, Phone } from "lucide-react";
import { companyContact } from "@/lib/site-contact";

const footerLinks = {
  Product: [
    { name: "Startups", href: "/startups" },
    { name: "Founders", href: "/founders" },
    { name: "Jobs", href: "/jobs" },
    { name: "Pricing", href: "/pricing" },
  ],
  Company: [
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Careers", href: "/careers" },
    { name: "Blog", href: "/blog" },
  ],
  Legal: [
    { name: "Privacy", href: "/privacy" },
    { name: "Terms", href: "/terms" },
    { name: "Cookies", href: "/cookies" },
  ],
  Resources: [
    { name: "Community", href: "/community" },
    { name: "Events", href: "/events" },
    { name: "Documentation", href: "/docs" },
    { name: "Changelog", href: "/changelog" },
  ],
};

const socialLinks = [
  {
    name: "X",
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
    <footer className="enterprise-shell relative overflow-hidden border-t border-border/70 bg-background pb-10 pt-20 signature-surface">
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent" />
      
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-12 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)]">
                <Zap className="h-4 w-4 fill-white text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground">StartupSync</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              The premier ecosystem for startup founders and builders. Discover,
              connect, and hire the next generation of innovators.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`mailto:${companyContact.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/55 px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
              >
                <Mail className="h-3.5 w-3.5" />
                Email us
              </a>
              <a
                href={`tel:${companyContact.phoneHref}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/55 px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5" />
                {companyContact.phoneDisplay}
              </a>
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-8 flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="rounded-2xl border border-border/70 bg-muted/45 p-2 text-muted-foreground transition-all hover:border-primary/35 hover:bg-muted hover:text-foreground"
                  >
                    <social.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="col-span-1">
              <h4 className="text-sm font-semibold text-foreground tracking-wide">
                {category}
              </h4>
              <ul className="mt-6 space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 border-t border-border pt-8 flex flex-col items-center justify-between gap-6 md:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} StartupSync Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">Systems Operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
