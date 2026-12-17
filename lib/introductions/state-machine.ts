export type IntroState = "requested" | "accepted" | "declined" | "expired" | "completed";
export type IntroEvent = "accept" | "decline" | "expire" | "complete";
export type IntroActorRole = "initiator" | "target" | "system";

export interface IntroTransitionResult {
  allowed: boolean;
  nextState: IntroState;
  reason?: string;
}

export function transitionIntro(
  state: IntroState,
  event: IntroEvent,
  actor: IntroActorRole
): IntroTransitionResult {
  if (state === "requested") {
    if (event === "accept") {
      if (actor !== "target") {
        return {
          allowed: false,
          nextState: state,
          reason: "Double opt-in requires the recipient to accept the introduction.",
        };
      }
      return { allowed: true, nextState: "accepted" };
    }
    if (event === "decline") {
      if (actor !== "target") {
        return {
          allowed: false,
          nextState: state,
          reason: "Only the recipient can decline a pending introduction request.",
        };
      }
      return { allowed: true, nextState: "declined" };
    }
    if (event === "expire") {
      if (actor !== "system") {
        return {
          allowed: false,
          nextState: state,
          reason: "Only the system may expire stale requests.",
        };
      }
      return { allowed: true, nextState: "expired" };
    }
  }

  if (state === "accepted" && event === "complete") {
    return { allowed: true, nextState: "completed" };
  }

  return {
    allowed: false,
    nextState: state,
    reason: `Invalid introduction transition: ${state} -> ${event} (${actor})`,
  };
}
