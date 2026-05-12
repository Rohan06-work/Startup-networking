"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Image, Video, Zap, Send, Sparkles } from "lucide-react";
import { createPost } from "@/lib/actions/social.actions";
import { motion } from "framer-motion";

export function CreatePost({ user }: { user: any }) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);
    
    const formData = new FormData();
    formData.append("content", content);
    
    await createPost(formData);
    
    setContent("");
    setIsSubmitting(false);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 mb-8 border border-brand-500/10 shadow-lg shadow-brand-500/5">
      <div className="flex gap-4">
        <Avatar className="h-10 w-10 ring-2 ring-brand-500/10">
          <AvatarImage src={user.avatar_url || ""} />
          <AvatarFallback className="bg-brand-500/10 text-brand-400">
            {user.full_name?.[0] || user.username?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What are you building today?"
            className="w-full bg-transparent border-none focus:ring-0 text-white placeholder:text-muted-foreground resize-none text-lg min-h-[100px]"
          />
          
          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-brand-400 hover:bg-brand-400/10">
                <Image className="h-5 w-5 mr-2" />
                Photo
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-purple-400 hover:bg-purple-400/10">
                <Video className="h-5 w-5 mr-2" />
                Video
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-brand-400 hover:bg-brand-400/10">
                <Zap className="h-5 w-5 mr-2" />
                Update
              </Button>
            </div>
            
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !content.trim()}
              className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 shadow-lg shadow-brand-500/20"
            >
              {isSubmitting ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Post <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      
      {/* AI Writing Assist Hint */}
      <div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
        <Sparkles className="h-3 w-3 text-brand-400" />
        AI Writing Assist Enabled
      </div>
    </div>
  );
}
