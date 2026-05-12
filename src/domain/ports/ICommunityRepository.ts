import { Channel, ChannelMessageWithSender, ChannelMember } from "../entities/Channel";

export interface ICommunityRepository {
  getChannels(): Promise<Channel[]>;
  getChannelBySlug(slug: string): Promise<Channel | null>;
  getMessages(channelId: string, limit?: number): Promise<ChannelMessageWithSender[]>;
  sendMessage(channelId: string, senderId: string, content: string, mediaUrls?: string[]): Promise<ChannelMessageWithSender>;
  joinChannel(channelId: string, profileId: string): Promise<void>;
  leaveChannel(channelId: string, profileId: string): Promise<void>;
  getChannelMembers(channelId: string): Promise<ChannelMember[]>;
}
