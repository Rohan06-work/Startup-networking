import { createClient } from "@/lib/supabase/server";
import { ICommunityRepository } from "../../domain/ports/ICommunityRepository";
import { Channel, ChannelMessageWithSender, ChannelMember } from "../../domain/entities/Channel";

export class SupabaseCommunityRepository implements ICommunityRepository {
  async getChannels(): Promise<Channel[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return data as Channel[];
  }

  async getChannelBySlug(slug: string): Promise<Channel | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !data) return null;
    return data as Channel;
  }

  async getMessages(channelId: string, limit: number = 50): Promise<ChannelMessageWithSender[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("channel_messages")
      .select(`
        *,
        sender:profiles!channel_messages_sender_id_fkey(id, username, full_name, avatar_url)
      `)
      .eq("channel_id", channelId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return (data ?? []).reverse() as unknown as ChannelMessageWithSender[];
  }

  async sendMessage(channelId: string, senderId: string, content: string, mediaUrls: string[] = []): Promise<ChannelMessageWithSender> {
    const supabase = await createClient();
    const { data: message, error } = await supabase
      .from("channel_messages")
      .insert({
        channel_id: channelId,
        sender_id: senderId,
        content: content,
        media_urls: mediaUrls
      } as any)
      .select(`
        *,
        sender:profiles!channel_messages_sender_id_fkey(id, username, full_name, avatar_url)
      `)
      .single();

    if (error) throw new Error(error.message);
    return message as unknown as ChannelMessageWithSender;
  }

  async joinChannel(channelId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await supabase.from("channel_members").insert({ channel_id: channelId, profile_id: profileId } as any);
  }

  async leaveChannel(channelId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await supabase.from("channel_members").delete().eq("channel_id", channelId).eq("profile_id", profileId);
  }

  async getChannelMembers(channelId: string): Promise<ChannelMember[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("channel_members")
      .select("*")
      .eq("channel_id", channelId);

    if (error) throw new Error(error.message);
    return data as ChannelMember[];
  }
}
