export * from "../src/domain/entities/Profile";
export * from "../src/domain/entities/Startup";
export * from "../src/domain/entities/Job";
export * from "../src/domain/types";

// App-specific compound types not in the domain layer
export interface ThreadWithParticipants {
  id: string;
  created_at: string;
  updated_at: string;
  participants: {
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

export interface Notification {
  id: string;
  recipient_id: string;
  type: string;
  payload: Record<string, any>;
  read_at: string | null;
  created_at: string;
}
