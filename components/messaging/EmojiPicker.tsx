"use client";

import { useState, useRef, useEffect } from "react";
import { Smile, Search } from "lucide-react";

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
}

const EMOJI_CATEGORIES = [
  {
    name: "Smileys",
    emojis: [
      { emoji: "😀", tags: "grin happy smile" },
      { emoji: "😃", tags: "smile happy joy" },
      { emoji: "😄", tags: "laugh happy smile" },
      { emoji: "😁", tags: "grin teeth happy" },
      { emoji: "😆", tags: "laugh lol haha" },
      { emoji: "😅", tags: "sweat relief laugh" },
      { emoji: "😂", tags: "laugh cry lol joy" },
      { emoji: "🤣", tags: "rofl laugh lol" },
      { emoji: "😊", tags: "blush smile warm" },
      { emoji: "😇", tags: "angel innocent" },
      { emoji: "🙂", tags: "slight smile ok" },
      { emoji: "😉", tags: "wink" },
      { emoji: "😌", tags: "relieved calm" },
      { emoji: "😍", tags: "love heart eyes" },
      { emoji: "🥰", tags: "love adore hearts" },
      { emoji: "😘", tags: "kiss love" },
      { emoji: "😋", tags: "yum delicious" },
      { emoji: "😜", tags: "wink tongue playful" },
      { emoji: "🤪", tags: "crazy silly" },
      { emoji: "🤨", tags: "skeptical raised brow" },
      { emoji: "🧐", tags: "monocle inspect think" },
      { emoji: "🤓", tags: "nerd glasses geek" },
      { emoji: "😎", tags: "cool sunglasses" },
      { emoji: "🤩", tags: "star struck amazed" },
      { emoji: "🥳", tags: "party celebrate birthday" },
      { emoji: "😏", tags: "smirk" },
      { emoji: "🥺", tags: "plead puppy eyes" },
      { emoji: "😢", tags: "sad cry tear" },
      { emoji: "😭", tags: "sob cry" },
      { emoji: "😤", tags: "huff determined" },
      { emoji: "🤯", tags: "mind blown shocked" },
      { emoji: "😳", tags: "flushed surprised" },
      { emoji: "🤔", tags: "think hmm wonder" },
      { emoji: "🤭", tags: "giggle oops" },
      { emoji: "🤫", tags: "shh quiet secret" },
      { emoji: "😬", tags: "grimace awkward" },
      { emoji: "🙄", tags: "eye roll" },
      { emoji: "😴", tags: "sleep tired zzz" },
    ],
  },
  {
    name: "Hands & People",
    emojis: [
      { emoji: "👋", tags: "wave hi hello bye" },
      { emoji: "👌", tags: "ok perfect nice" },
      { emoji: "🤌", tags: "pinch chef kiss" },
      { emoji: "✌️", tags: "peace victory two" },
      { emoji: "🤞", tags: "fingers crossed luck" },
      { emoji: "🤘", tags: "rock metal" },
      { emoji: "🤙", tags: "call shaka" },
      { emoji: "👍", tags: "thumbs up yes like approve" },
      { emoji: "👎", tags: "thumbs down no dislike" },
      { emoji: "✊", tags: "fist power" },
      { emoji: "👊", tags: "fist bump punch" },
      { emoji: "👏", tags: "clap applause bravo" },
      { emoji: "🙌", tags: "raise hands hooray praise" },
      { emoji: "🤝", tags: "handshake deal partner agree" },
      { emoji: "🙏", tags: "pray thanks please" },
      { emoji: "✍️", tags: "write sign note" },
      { emoji: "💪", tags: "muscle strong flex" },
      { emoji: "🧠", tags: "brain smart idea" },
      { emoji: "👀", tags: "eyes look watch see" },
    ],
  },
  {
    name: "Tech & Work",
    emojis: [
      { emoji: "💻", tags: "laptop computer code dev" },
      { emoji: "🖥️", tags: "desktop monitor screen" },
      { emoji: "⌨️", tags: "keyboard type" },
      { emoji: "📱", tags: "phone mobile app" },
      { emoji: "💡", tags: "bulb idea light" },
      { emoji: "🪙", tags: "coin token crypto" },
      { emoji: "💵", tags: "money cash dollar funding" },
      { emoji: "💸", tags: "money burn spend" },
      { emoji: "📈", tags: "chart up growth metrics" },
      { emoji: "📊", tags: "bar chart analytics data" },
      { emoji: "📁", tags: "folder files" },
      { emoji: "📅", tags: "calendar schedule date" },
      { emoji: "📋", tags: "clipboard plan checklist" },
      { emoji: "📌", tags: "pin important" },
      { emoji: "📎", tags: "paperclip attach" },
      { emoji: "🔒", tags: "lock secure private" },
      { emoji: "🔑", tags: "key access secret" },
      { emoji: "⚙️", tags: "gear settings config" },
      { emoji: "🛡️", tags: "shield security protect" },
      { emoji: "🎯", tags: "target goal bullseye" },
      { emoji: "🏆", tags: "trophy win award" },
      { emoji: "🥇", tags: "gold medal first" },
      { emoji: "🚀", tags: "rocket launch ship startup" },
      { emoji: "🛰️", tags: "satellite signal" },
    ],
  },
  {
    name: "Hearts & Symbols",
    emojis: [
      { emoji: "❤️", tags: "heart love red" },
      { emoji: "🧡", tags: "orange heart" },
      { emoji: "💛", tags: "yellow heart" },
      { emoji: "💚", tags: "green heart" },
      { emoji: "💙", tags: "blue heart" },
      { emoji: "💜", tags: "purple heart" },
      { emoji: "❤️‍🔥", tags: "heart fire passion" },
      { emoji: "✨", tags: "sparkles magic new ai" },
      { emoji: "🌟", tags: "glow star" },
      { emoji: "⭐", tags: "star favorite" },
      { emoji: "🔥", tags: "fire hot lit flame" },
      { emoji: "💥", tags: "boom bang impact" },
      { emoji: "💬", tags: "chat speech bubble" },
      { emoji: "⚠️", tags: "warning alert caution" },
      { emoji: "⚡", tags: "lightning fast zap speed" },
      { emoji: "💯", tags: "100 percent perfect" },
      { emoji: "✅", tags: "check done yes verified" },
      { emoji: "❌", tags: "cross x no cancel" },
      { emoji: "❓", tags: "question ask" },
      { emoji: "🌐", tags: "globe web world" },
    ],
  },
];

export function EmojiPicker({ onSelectEmoji, onClose }: EmojiPickerProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Smileys");
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const query = search.trim().toLowerCase();
  const searchMatches = query
    ? EMOJI_CATEGORIES.flatMap((c) => c.emojis).filter(
        (item) => item.tags.includes(query) || item.emoji === query
      )
    : [];

  return (
    <div
      ref={pickerRef}
      className="absolute bottom-full left-0 mb-3 w-80 h-80 rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-background/80 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Header & Search */}
      <div className="p-3 border-b border-slate-100 dark:border-zinc-900 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-zinc-200">
            Insert Emoji
          </span>
          <button 
            type="button"
            onClick={onClose} 
            className="text-[10px] font-bold text-muted-foreground hover:text-slate-600 dark:hover:text-zinc-200 px-2 py-0.5 rounded-lg hover:bg-slate-100 dark:hover:bg-card/80 dark:bg-zinc-900 transition-all"
          >
            Close
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search emoji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/50 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Categories Tabs */}
      {!search && (
        <div className="flex px-3 py-1 border-b border-slate-100 dark:border-zinc-900 overflow-x-auto gap-1 hide-scrollbar bg-slate-50/40 dark:bg-background/80">
          {EMOJI_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setActiveCategory(cat.name)}
              className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeCategory === cat.name
                  ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-black"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Emojis Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-thin">
        {query ? (
          searchMatches.length > 0 ? (
            <div className="grid grid-cols-6 gap-2">
              {searchMatches.map((item, idx) => (
                <button
                  key={`${item.emoji}-${idx}`}
                  type="button"
                  title={item.tags}
                  onClick={() => onSelectEmoji(item.emoji)}
                  className="h-10 w-10 flex items-center justify-center text-xl rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:scale-110 active:scale-95 transition-all"
                >
                  {item.emoji}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No emojis match &ldquo;{search}&rdquo;
            </div>
          )
        ) : (
          EMOJI_CATEGORIES.filter((cat) => cat.name === activeCategory).map((cat) => (
            <div key={cat.name} className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-500">
                {cat.name}
              </span>
              <div className="grid grid-cols-6 gap-2">
                {cat.emojis.map((item, idx) => (
                  <button
                    key={`${item.emoji}-${idx}`}
                    type="button"
                    title={item.tags}
                    onClick={() => onSelectEmoji(item.emoji)}
                    className="h-10 w-10 flex items-center justify-center text-xl rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:scale-110 active:scale-95 transition-all"
                  >
                    {item.emoji}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
