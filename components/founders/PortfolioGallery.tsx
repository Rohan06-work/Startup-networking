"use client";

import { useEffect, useState } from "react";
import { FolderGit2, Plus, Globe } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface PortfolioGalleryProps {
  userId: string;
  currentUserId: string;
}

export function PortfolioGallery({ userId, currentUserId }: PortfolioGalleryProps) {
  const [items, setItems] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const supabase = createClient();

  useEffect(() => {
    const fetchPortfolio = async () => {
      const { data } = await (supabase as any)
        .from("portfolio_items")
        .select("*")
        .eq("user_id", userId)
        .order("sort_order", { ascending: true });
      if (data) setItems(data);
    };
    fetchPortfolio();
  }, [userId, supabase]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const { data, error } = await (supabase as any)
      .from("portfolio_items")
      .insert({
        user_id: currentUserId,
        title,
        description,
        link_url: linkUrl,
      })
      .select()
      .single();

    if (!error && data) {
      setItems((prev) => [...prev, data]);
      setTitle("");
      setDescription("");
      setLinkUrl("");
      setShowAddForm(false);
    }
  };

  const isOwn = userId === currentUserId;

  return (
    <div className="rounded-[2rem] border border-border/80 bg-card p-6 text-left shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
          <FolderGit2 className="h-4.5 w-4.5 text-blue-600" />
          <span>Product Portfolio</span>
        </h3>
        {isOwn && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[10px] font-bold hover:bg-secondary transition-all"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleAdd} className="bg-secondary/15 border border-border/60 rounded-2xl p-4 space-y-3">
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs rounded-xl border border-border bg-background px-3 py-2 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs rounded-xl border border-border bg-background px-3 py-2 outline-none"
              rows={2}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Website / GitHub link</label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="w-full text-xs rounded-xl border border-border bg-background px-3 py-2 outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-border bg-background px-3 py-1.5 text-[10px] font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-3 py-1.5 text-[10px] font-bold text-white shadow-glow-blue hover:bg-blue-700 transition-colors"
            >
              Add Project
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="text-center text-xs text-muted-foreground/60 py-6">No projects showcased yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group relative rounded-2xl border border-border/80 bg-secondary/10 p-4.5 hover:bg-secondary/30 transition-all flex flex-col justify-between">
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{item.description}</p>
              </div>
              {item.link_url && (
                <a
                  href={item.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline mt-4 self-start"
                >
                  <Globe className="h-3.5 w-3.5" /> Visit site
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
