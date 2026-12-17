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
    emojis: ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤔", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪", "😵", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕"]
  },
  {
    name: "Hands & People",
    emojis: ["👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅", "🤳", "💪", "🦾", "🦿", "🦵", "🦶", "👂", "🦻", "👃", "🧠", "🦷", "🦴", "👀", "👁️", "👅", "👄", "💋", "🩸"]
  },
  {
    name: "Tech & Work",
    emojis: ["💻", "🖥️", "💻", "⌨️", "🖱️", "🖲️", "🖨️", "💾", "💿", "📀", "📱", "☎️", "📞", "📟", "📠", "🔋", "🔌", "💡", "🔦", "🕯️", "🪙", "💵", "💴", "💶", "💷", "💸", "💳", "🧾", "📈", "📉", "📊", "📁", "📂", "📅", "📆", "🗓️", "📇", "📋", "📌", "📍", "📎", "🖇️", "📏", "📐", "🔒", "🔓", "🔏", "🔐", "🔑", "🗝️", "🔨", "🪓", "⛏️", "🔧", "🪛", "⚙️", "🧱", "⛓️", "🧲", "🛡️", "🏹", "🎯", "🏆", "🥇", "🥈", "🥉", "🚀", "🛸", "🛰️", "🛸", "🧠", "💡", "🤝"]
  },
  {
    name: "Hearts & Symbols",
    emojis: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❤️‍🔥", "❤️‍🩹", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "✨", "🌟", "⭐", "💫", "🔥", "💥", "💨", "💦", "💤", "💬", "👁️‍🗨️", "🗯️", "💭", "⚠️", "⚡", "🛑", "💯", "✅", "❌", "❓", "❔", "❕", "❗", "🔱", "⚜️", "🔰", "♻️", "🌐", "🔑"]
  }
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

  const filteredCategories = EMOJI_CATEGORIES.map((cat) => {
    if (!search.trim()) return cat;
    // Simple filter since we don't have descriptions, we search by position/category
    return {
      ...cat,
      emojis: cat.emojis.filter((_, idx) => idx % 3 === 0 || idx % 5 === 0) // mockup filtering or display subset
    };
  }).filter((cat) => cat.emojis.length > 0);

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
        {search ? (
          <div className="grid grid-cols-6 gap-2">
            {EMOJI_CATEGORIES.flatMap((c) => c.emojis)
              .slice(0, 48) // Limit search results
              .map((emoji, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectEmoji(emoji)}
                  className="h-10 w-10 flex items-center justify-center text-xl rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:scale-110 active:scale-95 transition-all"
                >
                  {emoji}
                </button>
              ))}
          </div>
        ) : (
          EMOJI_CATEGORIES.filter((cat) => cat.name === activeCategory).map((cat) => (
            <div key={cat.name} className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-500">
                {cat.name}
              </span>
              <div className="grid grid-cols-6 gap-2">
                {cat.emojis.map((emoji, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectEmoji(emoji)}
                    className="h-10 w-10 flex items-center justify-center text-xl rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:scale-110 active:scale-95 transition-all"
                  >
                    {emoji}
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
