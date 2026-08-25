"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";

const fieldClassName = "h-12 rounded-xl border-border/80 bg-white/80 font-semibold shadow-sm dark:bg-card/70";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your message");

      event.currentTarget.reset();
      setStatus("success");
      setMessage("Thanks — your message has been sent. We’ll get back to you soon.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to send your message");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative z-10 space-y-6" noValidate>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="contact-name" className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300">Full Name</label>
          <Input id="contact-name" name="name" autoComplete="name" required placeholder="John Doe" className={fieldClassName} />
        </div>
        <div className="space-y-2">
          <label htmlFor="contact-email" className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300">Email Address</label>
          <Input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="john@example.com" className={fieldClassName} />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="contact-subject" className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300">Subject</label>
        <Input id="contact-subject" name="subject" required placeholder="How can we help?" className={fieldClassName} />
      </div>
      <div className="space-y-2">
        <label htmlFor="contact-message" className="ml-1 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-300">Message</label>
        <textarea id="contact-message" name="message" required minLength={20} maxLength={5000} placeholder="Your message details..." className="h-40 w-full resize-none rounded-xl border border-border/80 bg-white/80 px-4 py-3 text-sm font-semibold text-foreground shadow-sm transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 dark:bg-card/70" />
      </div>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {message && (
        <p role="status" className={status === "success" ? "flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300" : "rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300"}>
          {status === "success" && <CheckCircle2 className="h-4 w-4" />}{message}
        </p>
      )}
      <button type="submit" disabled={status === "submitting"} className="btn-shine-effect flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-base font-bold text-white shadow-xl shadow-blue-500/25 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70">
        <Send className="h-4 w-4" />
        {status === "submitting" ? "Sending message…" : "Send Message"}
      </button>
    </form>
  );
}
