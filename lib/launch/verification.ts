import type { VerificationStatus } from "@/lib/launch/types";

interface VerificationSignalInput {
  emailVerified: boolean;
  githubConnected: boolean;
  websitePresent: boolean;
  startupComplete: boolean;
  profileComplete: boolean;
}

export interface VerificationSignalResult {
  score: number;
  eligibleForReview: boolean;
  signals: Array<
    "email" | "github" | "website" | "startup" | "profile"
  >;
}

const SIGNAL_WEIGHTS = {
  email: 25,
  github: 20,
  website: 15,
  startup: 20,
  profile: 20,
} as const;

export function calculateVerificationSignals(
  input: VerificationSignalInput,
): VerificationSignalResult {
  const signals: VerificationSignalResult["signals"] = [];
  if (input.emailVerified) signals.push("email");
  if (input.githubConnected) signals.push("github");
  if (input.websitePresent) signals.push("website");
  if (input.startupComplete) signals.push("startup");
  if (input.profileComplete) signals.push("profile");

  const score = signals.reduce(
    (total, signal) => total + SIGNAL_WEIGHTS[signal],
    0,
  );

  return {
    score,
    eligibleForReview: input.emailVerified && score >= 60,
    signals,
  };
}

export function verificationStatusFromReview(
  reviewStatus: "pending" | "approved" | "rejected",
): VerificationStatus {
  if (reviewStatus === "approved") return "trusted";
  return reviewStatus;
}
