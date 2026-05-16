import { communityRepository, profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { ChannelList } from "@/components/community/ChannelList";
import { ChatWindow } from "@/components/community/ChatWindow";

export default async function CommunityPage({
  searchParams
}: {
  searchParams: Promise<{ channel?: string }>
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await profileRepository.getProfileById(user.id);
  const channels = await communityRepository.getChannels();
  
  const currentChannelSlug = resolvedSearchParams.channel || channels[0]?.slug;
  const currentChannel = channels.find(c => c.slug === currentChannelSlug) || channels[0];

  return (
    <div className="h-[calc(100vh-80px)] flex bg-background/50 overflow-hidden">
      {/* Channel Sidebar */}
      <div className="w-64 border-r border-white/5 hidden md:flex flex-col">
        <ChannelList channels={channels} currentChannel={currentChannel} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {currentChannel ? (
          <ChatWindow channel={currentChannel} user={profile} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Select a channel to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
