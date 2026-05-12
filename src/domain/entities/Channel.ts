import { Profile } from "./Profile";

export interface Channel {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  is_private: boolean;
  created_at: string;
}

export interface ChannelMessage {
  id: string;
  channel_id: string;
  sender_id: string;
  content: string;
  media_urls: string[];
  created_at: string;
}

export interface ChannelMessageWithSender extends ChannelMessage {
  sender: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
}

export interface ChannelMember {
  channel_id: string;
  profile_id: string;
  role: "member" | "moderator" | "admin";
  created_at: string;
}
