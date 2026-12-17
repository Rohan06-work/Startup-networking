"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Channel } from "@/src/domain/entities/Channel";
import { Hash, Lock, Plus, Settings, X, Loader2, Search, Sparkles, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { createChannel } from "@/lib/actions/community.actions";

interface ChannelListProps {
  channels: Channel[];
  currentChannel?: Channel;
}

export function ChannelList({ channels, currentChannel }: ChannelListProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  // Modal states
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Filtering & Search
  const filteredChannels = channels.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.description || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = Array.from(new Set(filteredChannels.map(c => c.category)));

  // Recommended channels logic: public channels containing 'ai', 'build', 'launch', 'saas', 'founder'
  const recommendedChannels = channels
    .filter(c => !c.is_private && /ai|build|launch|saas|founder/i.test(c.name))
    .slice(0, 3);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("is_private", isPrivate ? "true" : "false");

    try {
      const result = await createChannel(formData);
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setIsOpen(false);
        setName("");
        setDescription("");
        setCategory("General");
        setIsPrivate(false);
        router.push(`/dashboard/community?channel=${result.data.slug}`);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to create channel.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar bg-card/30">
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-widest">Channels</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(true)}
            className="h-7 w-7 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Create a Channel"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Sleek Dynamic Search Bar */}
        <div className="relative mb-6 px-2">
          <Search className="absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground opacity-60" />
          <input
            type="text"
            placeholder="Search channels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-background/55 pl-9 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-blue-500/40 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
          />
        </div>

        {/* Recommended channels section */}
        {searchTerm === "" && recommendedChannels.length > 0 && (
          <div className="mb-6 px-2">
            <h3 className="text-[10px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-violet-600 dark:text-violet-400 animate-pulse" /> Recommended
            </h3>
            <div className="space-y-1">
              {recommendedChannels.map(channel => (
                <Link
                  key={`rec-${channel.id}`}
                  href={`/dashboard/community?channel=${channel.slug}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
                    currentChannel?.id === channel.id
                      ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Hash className={`h-4 w-4 ${currentChannel?.id === channel.id ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground group-hover:text-foreground"}`} />
                    {channel.name}
                  </span>
                  <span className="text-[9px] font-bold bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 rounded-full px-2 py-0.5 scale-90 group-hover:scale-95 transition-transform">
                    Match
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-8">
          {categories.length > 0 ? (
            categories.map(cat => (
              <div key={cat}>
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-3 px-2 flex items-center justify-between group">
                  {cat}
                  <Plus
                    onClick={() => {
                      setCategory(cat);
                      setIsOpen(true);
                    }}
                    className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-muted-foreground hover:text-foreground"
                  />
                </h3>
                <div className="space-y-1">
                  {filteredChannels.filter(c => c.category === cat).map(channel => (
                    <Link
                      key={channel.id}
                      href={`/dashboard/community?channel=${channel.slug}`}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
                        currentChannel?.id === channel.id
                          ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                      }`}
                    >
                      {channel.is_private ? (
                        <Lock className="h-4 w-4 opacity-70" />
                      ) : (
                        <Hash className={`h-4 w-4 ${currentChannel?.id === channel.id ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground group-hover:text-foreground"}`} />
                      )}
                      <span className="truncate flex-1 text-left">{channel.name}</span>
                      
                      {channel.slug === "general" && currentChannel?.id !== channel.id && (
                        <span className="flex h-2 w-2 rounded-full bg-blue-500 shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="mx-2 rounded-2xl border border-dashed border-border bg-background/55 p-5 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold text-foreground">
                {searchTerm ? "No channels found" : "No channels yet"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {searchTerm ? "Try a different search term." : "Create the first room for founder updates and support."}
              </p>
              {!searchTerm && (
                <Button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  className="mt-4 h-9 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Create Channel
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-auto pt-6 border-t border-border/70">
          <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted font-medium px-3">
            <Settings className="h-4 w-4" /> Community Settings
          </Button>
        </div>
      </div>

      {/* Interactive Creation Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.35 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-6 text-foreground shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold tracking-tight text-foreground">Create a Channel</h3>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground mb-6">Channels are where your ecosystem members chat, build, and share feedback.</p>

              {error && (
                <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-semibold text-red-400">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="channel-name" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Channel Name
                  </label>
                  <input
                    id="channel-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. general, announcements, hiring"
                    className="w-full rounded-2xl border border-border bg-background/65 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/65 focus:border-blue-500/45 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label htmlFor="channel-desc" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Description <span className="text-[10px] font-normal text-muted-foreground/60">(Optional)</span>
                  </label>
                  <textarea
                    id="channel-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What is this channel about?"
                    rows={3}
                    className="w-full rounded-2xl border border-border bg-background/65 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/65 focus:border-blue-500/45 focus:outline-none focus:ring-4 focus:ring-blue-500/10 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="channel-cat" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Category
                    </label>
                    <input
                      id="channel-cat"
                      type="text"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. General, Social"
                      className="w-full rounded-2xl border border-border bg-background/65 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/65 focus:border-blue-500/45 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <div className="flex flex-col justify-end pb-1.5">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isPrivate}
                        onChange={(e) => setIsPrivate(e.target.checked)}
                        className="h-4 w-4 rounded border-border bg-background text-blue-600 focus:ring-blue-500/10 focus:ring-offset-0"
                      />
                      <span className="text-sm font-medium text-foreground">Private Channel</span>
                    </label>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsOpen(false)}
                    className="rounded-2xl text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || !name.trim()}
                    className="rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/10 disabled:opacity-50 flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Creating...
                      </>
                    ) : (
                      "Create Channel"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
