import { describe, expect, it } from "vitest";
import { hydrateProfileContacts } from "@/lib/profile/contact-methods";
import {
  getNotificationDestination,
  getNotificationMessage,
  isPriorityNotification,
} from "@/lib/notifications/presentation";
import { scoreDirection, scoreReciprocal } from "@/lib/matching/reciprocal";
import { filterOutTestRecords } from "@/lib/moderation/demo-filter";

describe("Privacy Contact Surface Enforcement", () => {
  it("hydrates only explicitly attached contact methods and omits absent private fields", () => {
    const publicOnly = hydrateProfileContacts<Record<string, any>>({
      id: "u1",
      contact_methods: [
        { method: "website", value: "https://builder.dev", visibility: "public" },
        { method: "github", value: "https://github.com/builder", visibility: "public" },
      ],
    });
    expect(publicOnly.website).toBe("https://builder.dev");
    expect(publicOnly.github_url).toBe("https://github.com/builder");
    expect(publicOnly.contact_email).toBeNull();
    expect(publicOnly.linkedin_url).toBeNull();
    expect(publicOnly.twitter_handle).toBeNull();
  });

  it("excludes seeded/demo accounts from standings and directories", () => {
    const entries = [
      { id: "1", username: "test-data", full_name: "Test Data", score: 999 },
      { id: "2", username: "real_founder", full_name: "Ada Lovelace", score: 120 },
    ];
    expect(filterOutTestRecords(entries)).toHaveLength(1);
    expect(filterOutTestRecords(entries)[0].username).toBe("real_founder");
  });
});

describe("Notification Relevance & Routing", () => {
  it("prioritizes actionable messages, connection requests, and application updates", () => {
    expect(isPriorityNotification("connection_request")).toBe(true);
    expect(isPriorityNotification("new_message")).toBe(true);
    expect(isPriorityNotification("application_update")).toBe(true);
    expect(isPriorityNotification("new_post")).toBe(false);
    expect(
      getNotificationDestination("application_update", { job_id: "job-42" })
    ).toBe("/dashboard/jobs/job-42");
    expect(
      getNotificationMessage("job_application", {
        actor_name: "Kiran",
        job_title: "Founding Engineer",
      })
    ).toEqual({
      actorName: "Kiran",
      action: "applied to your posting “Founding Engineer”",
    });
  });
});

describe("Reciprocal Co-Founder Compatibility Gate", () => {
  it("requires mutual signal coverage and openness from both founders", () => {
    const strong = scoreDirection([
      { key: "skills", weight: 60, score: 0.9, reason: "Shared AI infra stack" },
      { key: "stage", weight: 40, score: 0.8, reason: "Pre-seed commitment" },
    ]);
    const weak = scoreDirection([
      { key: "skills", weight: 60, score: null },
      { key: "stage", weight: 40, score: 0.8 },
    ]);

    expect(weak.score).toBeNull();
    expect(scoreReciprocal({ aOpen: true, bOpen: true, notBlocked: true }, strong, weak).status).toBe(
      "insufficient_data"
    );
    expect(scoreReciprocal({ aOpen: true, bOpen: true, notBlocked: true }, strong, strong).score).toBe(86);
  });
});
