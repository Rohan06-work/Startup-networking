import { createClient } from "@/lib/supabase/server";
import { createCachedQuery, handleQueryError } from "@/lib/supabase/query-utils";

export interface ConnectionInfo {
  connectionId: string;
  status: "pending" | "accepted" | "blocked";
  createdAt: string;
  isOutgoing: boolean;
  profile: {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    role: "founder" | "investor" | "candidate";
    bio: string | null;
    location: string | null;
  };
}

export const getUserConnections = createCachedQuery(async (userId: string): Promise<ConnectionInfo[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("connections")
    .select(`
      id,
      status,
      created_at,
      requester:profiles!requester_id(id, username, full_name, avatar_url, role, bio, location),
      addressee:profiles!addressee_id(id, username, full_name, avatar_url, role, bio, location)
    `)
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[Query Error] fetch connections:", error);
    return [];
  }

  return (data ?? [])
    .filter((conn: any) => conn.requester && conn.addressee)
    .map((conn: any) => {
      const isRequester = conn.requester.id === userId;
      const otherUser = isRequester ? conn.addressee : conn.requester;
      return {
        connectionId: conn.id,
        status: conn.status as any,
        createdAt: conn.created_at,
        isOutgoing: isRequester,
        profile: otherUser,
      };
    });
});
