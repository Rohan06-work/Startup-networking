"use client";

import { useEffect } from "react";
import { trackProfileView } from "@/lib/actions/analytics.actions";

export function ProfileViewTracker({ profileId }: { profileId: string }) {
  useEffect(() => {
    void trackProfileView(profileId);
  }, [profileId]);
  return null;
}
