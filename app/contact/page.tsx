import type { Metadata } from "next";
import { Mail, MessageSquare, MapPin, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export const metadata: Metadata = {
  title: "Contact StartupSync",
  description:
    "Get in touch with StartupSync for support, partnerships, or product questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl mx-auto text-center mb-20">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-6">
              Get in <span className="brand-gradient">touch</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Have questions about StartupSync? We're here to help you navigate the ecosystem.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
            <div className="lg:col-span-1 space-y-8">
              <div className="p-8 rounded-3xl border bg-card glass-dark">
                <h3 className="text-lg font-bold mb-6">Contact Information</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <Mail className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-bold">Email</p>
                      <p className="text-sm text-muted-foreground">hello@startupsync.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-bold">Office</p>
                      <p className="text-sm text-muted-foreground">San Francisco, CA</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Globe className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-bold">Social</p>
                      <p className="text-sm text-muted-foreground">@startupsync</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="p-8 rounded-3xl border bg-card glass-dark">
                <form className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">Full Name</label>
                      <Input placeholder="John Doe" className="h-12 rounded-xl bg-white/5 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">Email Address</label>
                      <Input placeholder="john@example.com" className="h-12 rounded-xl bg-white/5 border-white/10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Subject</label>
                    <Input placeholder="How can we help?" className="h-12 rounded-xl bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Message</label>
                    <textarea 
                      placeholder="Your message..." 
                      className="w-full h-40 rounded-xl bg-white/5 border border-white/10 p-4 text-white placeholder:text-muted-foreground focus:ring-1 focus:ring-primary outline-none"
                    />
                  </div>
                  <Button className="w-full h-14 rounded-xl text-lg font-bold">Send Message</Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
