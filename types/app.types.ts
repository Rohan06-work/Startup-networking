export * from "../src/domain/entities/Profile";
export * from "../src/domain/entities/Startup";
export * from "../src/domain/entities/Job";
export * from "../src/domain/types";
export * from "./notification.types";

// App-specific compound types not in the domain layer
export interface ThreadWithParticipants {
  id: string;
  created_at: string;
  updated_at: string;
  participants: {
    inbox_category?: "primary" | "general" | "requests";
    deleted_at?: string | null;
    profile: {
      id: string;
      username: string;
      full_name: string | null;
      avatar_url: string | null;
    };
  }[];
  messages: {
    id: string;
    body: string;
    created_at: string;
    sender_id: string;
    read_at?: string | null;
  }[];
}

export interface Message {
  id: string;
  thread_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}
