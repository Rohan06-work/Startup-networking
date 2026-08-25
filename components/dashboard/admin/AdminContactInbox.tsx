"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Inbox, Mail, XCircle } from "lucide-react";
import { updateContactMessageStatus } from "@/lib/actions/contact.actions";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "closed";
  created_at: string;
}

const statusClass: Record<ContactMessage["status"], string> = {
  new: "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  read: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  closed: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

export function AdminContactInbox({ messages }: { messages: ContactMessage[] }) {
  const [activeMessageId, setActiveMessageId] = useState(messages[0]?.id ?? null);
  const [isPending, startTransition] = useTransition();
  const activeMessage = messages.find((message) => message.id === activeMessageId);

  function updateStatus(status: ContactMessage["status"]) {
    if (!activeMessage) return;
    startTransition(async () => {
      const result = await updateContactMessageStatus(activeMessage.id, status);
      if (result.error) window.alert(result.error);
    });
  }

  if (messages.length === 0) {
    return <div className="empty-state-surface"><Inbox className="mx-auto h-8 w-8 text-primary" /><h2 className="mt-4 text-lg font-black">No contact messages yet</h2><p className="mt-1 text-sm text-muted-foreground">New website enquiries will appear here.</p></div>;
  }

  return (
    <section className="grid min-h-[32rem] overflow-hidden rounded-[1.5rem] border border-border/80 bg-card/70 lg:grid-cols-[20rem_1fr]">
      <aside className="max-h-[22rem] overflow-y-auto border-b border-border/70 p-3 lg:max-h-none lg:border-b-0 lg:border-r">
        <div className="mb-3 flex items-center justify-between px-2"><h2 className="text-sm font-black">Inbox</h2><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{messages.filter((item) => item.status === "new").length} new</span></div>
        <div className="space-y-2">
          {messages.map((item) => <button key={item.id} type="button" onClick={() => setActiveMessageId(item.id)} className={`w-full rounded-xl border p-3 text-left transition-colors ${activeMessageId === item.id ? "border-primary/35 bg-primary/[0.07]" : "border-transparent hover:bg-muted/60"}`}>
            <div className="flex items-start justify-between gap-2"><p className="truncate text-sm font-bold">{item.name}</p><span className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold capitalize ${statusClass[item.status]}`}>{item.status}</span></div>
            <p className="mt-1 truncate text-xs text-muted-foreground">{item.subject}</p><p className="mt-1 text-[11px] text-muted-foreground">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(item.created_at))}</p>
          </button>)}
        </div>
      </aside>
      {activeMessage && <article className="flex min-w-0 flex-col p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-5"><div><p className="page-eyebrow">Contact enquiry</p><h2 className="text-xl font-black tracking-tight">{activeMessage.subject}</h2><a href={`mailto:${activeMessage.email}`} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><Mail className="h-4 w-4" />{activeMessage.name} · {activeMessage.email}</a></div><span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusClass[activeMessage.status]}`}>{activeMessage.status}</span></div>
        <p className="whitespace-pre-wrap py-6 text-sm leading-7 text-muted-foreground">{activeMessage.message}</p>
        <div className="mt-auto flex flex-wrap gap-2 border-t border-border/70 pt-5"><button type="button" disabled={isPending} onClick={() => updateStatus("read")} className="inline-flex items-center gap-2 rounded-xl border border-amber-500/25 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-300"><Mail className="h-3.5 w-3.5" />Mark read</button><button type="button" disabled={isPending} onClick={() => updateStatus("closed")} className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" />Close</button><button type="button" disabled={isPending} onClick={() => updateStatus("new")} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-muted disabled:opacity-50"><XCircle className="h-3.5 w-3.5" />Reopen</button></div>
      </article>}
    </section>
  );
}
