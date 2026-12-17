import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, KeyRound, Server, Eye, CheckCircle2, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { cn } from "@/lib/utils/helpers";

export const metadata: Metadata = {
  title: "Security & Trust",
  description: "Learn about StartupSync's infrastructure security, data encryption, RLS policies, and access controls.",
  alternates: { canonical: "/security" },
};

const securityHighlights = [
  {
    icon: Lock,
    title: "Row-Level Security (RLS)",
    desc: "Every database table enforces strict row-level isolation policies. Founders and candidates can only read and mutate authorized records.",
    color: "blue"
  },
  {
    icon: KeyRound,
    title: "Secure Authentication & OAuth",
    desc: "Enterprise-grade session authentication backed by Supabase Auth with Google OAuth PKCE flows and encrypted tokens.",
    color: "violet"
  },
  {
    icon: Server,
    title: "TLS Encryption in Transit",
    desc: "Traffic between your browser and StartupSync is encrypted over HTTPS/TLS 1.3 with automated HSTS header enforcement and HTTP downgrade prevention.",
    color: "emerald"
  },
  {
    icon: Eye,
    title: "Continuous Security Auditing",
    desc: "Real-time security audit logging tracks account events, credential changes, and admin actions directly inside user settings.",
    color: "amber"
  },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 h-[700px] w-[700px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute bottom-1/4 -left-1/4 h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px]" />
      </div>
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-primary mb-6 shadow-sm">
                <ShieldCheck className="h-4 w-4" />
                <span>SECURITY & TRUST CENTER</span>
              </div>
              
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
                Built with Security at the <span className="bg-gradient-to-r from-emerald-500 via-blue-500 to-violet-500 bg-clip-text text-transparent">Core</span>
              </h1>
              
              <p className="mt-4 text-lg text-muted-foreground font-medium leading-relaxed">
                We protect your startup data, confidential pitches, and hiring communications with world-class engineering standards.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid sm:grid-cols-2 gap-6 mb-16">
            {securityHighlights.map((item, index) => (
              <ScrollReveal key={item.title} delay={index * 100}>
                <div 
                  className="h-full rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-8 shadow-xl hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
                >
                  <div className={cn(
                    "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br",
                    item.color === "blue" ? "from-blue-500/5 to-transparent" :
                    item.color === "violet" ? "from-violet-500/5 to-transparent" :
                    item.color === "emerald" ? "from-emerald-500/5 to-transparent" :
                    "from-amber-500/5 to-transparent"
                  )} />
                  <div className="relative z-10">
                    <div className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl border mb-6 shadow-sm",
                      item.color === "blue" ? "bg-blue-500/10 border-blue-500/20 text-blue-500" :
                      item.color === "violet" ? "bg-violet-500/10 border-violet-500/20 text-violet-500" :
                      item.color === "emerald" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                      "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    )}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-border/50 flex items-center gap-2 text-xs font-bold text-emerald-500 relative z-10">
                    <CheckCircle2 className="h-4 w-4" /> Verified & Enforced
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* Responsible Disclosure & Reporting */}
          <ScrollReveal>
            <div className="rounded-3xl border border-border/80 bg-card/50 backdrop-blur-xl p-8 sm:p-12 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-8 shadow-xl relative overflow-hidden hover:-translate-y-0.5 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-violet-500/5 pointer-events-none" />
              <div className="max-w-xl relative z-10">
                <h2 className="text-2xl font-black text-foreground mb-2">
                  Responsible Vulnerability Disclosure
                </h2>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                  If you believe you have found a security vulnerability in StartupSync, please report it directly to our engineering team. We investigate all credible reports promptly.
                </p>
              </div>
              <Link href="/contact" className="mt-6 sm:mt-0 inline-block shrink-0 relative z-10">
                <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-7 h-11 shadow-md hover:-translate-y-0.5 transition-transform duration-300">
                  Report Security Issue
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </ScrollReveal>

        </div>
      </main>

      <Footer />
    </div>
  );
}
