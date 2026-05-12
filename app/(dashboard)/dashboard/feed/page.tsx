import { createClient } from "@/lib/supabase/server";
import { postRepository, profileRepository } from "@/src/config/dependencies";
import { PostCard } from "@/components/social/PostCard";
import { CreatePost } from "@/components/social/CreatePost";
import { TrendingUp, Users, Rocket, Zap, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default async function FeedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;
  
  const profile = await profileRepository.getProfileById(user.id);
  const { data: posts } = await postRepository.getPosts({ limit: 20 }, user.id);

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar - Profile & Nav */}
        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <div className="text-center mb-6">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 p-0.5 mx-auto mb-4">
                <div className="h-full w-full rounded-[14px] bg-background flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-brand-500/10 flex items-center justify-center text-brand-400 font-bold text-xl">
                      {profile?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-bold text-white">{profile?.full_name || profile?.username}</h3>
              <p className="text-xs text-muted-foreground mt-1">@{profile?.username}</p>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Followers</span>
                <span className="text-white font-bold">1.2k</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Following</span>
                <span className="text-white font-bold">450</span>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-4 border border-white/5 space-y-1">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-brand-500/10 text-brand-400 font-bold text-sm">
              <TrendingUp className="h-4 w-4" /> Global Feed
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5 font-medium text-sm transition-all">
              <Users className="h-4 w-4" /> My Network
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5 font-medium text-sm transition-all">
              <Rocket className="h-4 w-4" /> New Launches
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5 font-medium text-sm transition-all">
              <Zap className="h-4 w-4" /> Build Updates
            </button>
          </div>
        </div>

        {/* Main Feed */}
        <div className="lg:col-span-6 space-y-6">
          <div className="relative group mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
            <Input 
              placeholder="Search builders, startups, and repos..." 
              className="h-14 rounded-2xl glass-panel border-white/5 pl-12 bg-white/5 text-lg"
            />
          </div>

          <CreatePost user={profile} />

          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>

        {/* Right Sidebar - Trending & Suggestions */}
        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-brand-400" /> Trending Topics
            </h3>
            <div className="space-y-4">
              {['#AIAgents', '#NextJS15', '#SaaS', '#VibeCoding', '#IndieHackers'].map((tag) => (
                <div key={tag} className="group cursor-pointer">
                  <p className="text-sm font-bold text-zinc-300 group-hover:text-brand-400 transition-colors">{tag}</p>
                  <p className="text-[10px] text-muted-foreground">1.2k posts today</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <h3 className="font-bold text-white mb-4">Who to follow</h3>
            <div className="space-y-6">
              {[
                { name: "Sarah Chen", role: "AI Builder", avatar: "SC" },
                { name: "Alex Rivera", role: "Founder @ Velo", avatar: "AR" },
                { name: "David Kim", role: "Vibe Coder", avatar: "DK" }
              ].map((person) => (
                <div key={person.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-xs font-bold text-brand-400 border border-white/5">
                      {person.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{person.name}</p>
                      <p className="text-[10px] text-muted-foreground">{person.role}</p>
                    </div>
                  </div>
                  <button className="text-[10px] font-bold text-brand-400 hover:text-brand-300 uppercase tracking-wider">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
