import type { Metadata } from "next";
import { Mail, MapPin, Phone, Globe, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { companyContact } from "@/lib/site-contact";
import { ContactForm } from "@/components/contact/ContactForm";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { cn } from "@/lib/utils/helpers";

export const metadata: Metadata = {
  title: "Contact StartupSync",
  description:
    "Get in touch with StartupSync for support, partnerships, or product questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-1/2 left-1/4 h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute top-1/3 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-500/8 blur-[120px]" />
      </div>
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          
          <ScrollReveal>
            <div className="max-w-2xl mx-auto text-center mb-16">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-primary mb-6 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>SUPPORT & PARTNERSHIPS</span>
              </span>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
                Get in <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">Touch</span>
              </h1>
              <p className="mt-4 text-lg text-muted-foreground font-medium leading-relaxed">
                Have questions or feedback about StartupSync? Our core team is here to assist you.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            
            {/* Info cards */}
            <ScrollReveal className="lg:col-span-1 space-y-6">
              <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-8 text-left shadow-xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />
                <h3 className="text-base font-black uppercase tracking-wider text-foreground mb-6 relative">Contact Channels</h3>
                <div className="space-y-6 relative">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Email</p>
                      <a href={`mailto:${companyContact.email}`} className="mt-0.5 block text-xs font-semibold text-muted-foreground transition-colors hover:text-blue-500">
                        {companyContact.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-500">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Headquarters</p>
                      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{companyContact.office}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Phone Support</p>
                      <a href={`tel:${companyContact.phoneHref}`} className="mt-0.5 block text-xs font-semibold text-muted-foreground transition-colors hover:text-emerald-500">
                        {companyContact.phoneDisplay}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Community</p>
                      <p className="text-xs text-muted-foreground font-semibold mt-0.5">@startupsync</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Form */}
            <ScrollReveal className="lg:col-span-2">
              <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-8 sm:p-10 text-left shadow-xl relative overflow-hidden hover:-translate-y-0.5 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-bl from-violet-500/5 to-transparent pointer-events-none" />
                <div className="relative">
                  <ContactForm />
                </div>
              </div>
            </ScrollReveal>

          </div>

          {/* Additional Contact Info */}
          <ScrollReveal className="mt-16 grid md:grid-cols-2 gap-8">
            {/* Response Times */}
            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-8 shadow-xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 to-transparent pointer-events-none" />
              <h3 className="text-xl font-black text-foreground mb-6 relative">Expected Response Times</h3>
              <div className="space-y-4 relative">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                  <span className="font-bold text-sm text-foreground">General Inquiries</span>
                  <span className="text-xs font-bold text-blue-500">24-48 hours</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                  <span className="font-bold text-sm text-foreground">Technical Support</span>
                  <span className="text-xs font-bold text-emerald-500">4-8 hours</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                  <span className="font-bold text-sm text-foreground">Partnership Requests</span>
                  <span className="text-xs font-bold text-violet-500">1-2 business days</span>
                </div>
              </div>
            </div>

            {/* Quick Answers */}
            <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-8 shadow-xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tl from-rose-500/5 to-transparent pointer-events-none" />
              <h3 className="text-xl font-black text-foreground mb-6 relative">Quick Answers</h3>
              <div className="space-y-5 relative">
                <div>
                  <h4 className="font-bold text-sm text-foreground mb-1">How do I reset my password?</h4>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">Use the 'Forgot password' link on the login page or email support.</p>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground mb-1">How do I delete my account?</h4>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    You can permanently delete your account or export a JSON copy anytime under Dashboard -&gt; Settings -&gt; Data &amp; Account, or email {companyContact.email} from your registered address for assistance.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground mb-1">Can I update my profile handle?</h4>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">Yes, handles can be revised anytime under Dashboard -&gt; Settings.</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </main>
      <Footer />
    </div>
  );
}
