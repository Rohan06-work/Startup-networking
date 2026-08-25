import { create } from "zustand";
import type { Profile } from "../types/app.types";

interface UserState {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
  notificationCount: number;
  setNotificationCount: (count: number) => void;
  incrementNotifications: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  notificationCount: 0,
  setNotificationCount: (count) => set({ notificationCount: count }),
  incrementNotifications: () =>
    set((s) => ({ notificationCount: s.notificationCount + 1 })),
}));
