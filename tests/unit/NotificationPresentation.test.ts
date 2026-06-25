import { describe, expect, it } from "vitest";
import {
  getNotificationDestination,
  getNotificationMessage,
  isPriorityNotification,
} from "@/lib/notifications/presentation";

describe("notification presentation", () => {
  it("routes supported notification types to their primary destination", () => {
    expect(
      getNotificationDestination("new_message", { thread_id: "thread-1" }),
    ).toBe("/dashboard/messages/thread-1");
    expect(
      getNotificationDestination("job_application", { job_id: "job-1" }),
    ).toBe("/dashboard/jobs/job-1");
    expect(getNotificationDestination("new_post", {})).toBe("/dashboard/feed");
    expect(getNotificationDestination("build_log_update", {})).toBe(
      "/dashboard/build-log",
    );
  });

  it("encodes usernames used in destination paths", () => {
    expect(
      getNotificationDestination("connection_request", {
        actor_username: "ada/lovelace",
      }),
    ).toBe("/dashboard/founders/ada%2Flovelace");
  });

  it("provides safe fallback copy for incomplete payloads", () => {
    expect(getNotificationMessage("job_application", {})).toEqual({
      actorName: "Someone",
      action: "applied to one of your job postings",
    });
  });

  it("classifies high-intent notifications in constant time", () => {
    expect(isPriorityNotification("connection_request")).toBe(true);
    expect(isPriorityNotification("new_message")).toBe(true);
    expect(isPriorityNotification("new_post")).toBe(false);
  });
});
