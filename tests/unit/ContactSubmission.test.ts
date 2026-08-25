import { describe, expect, it } from "vitest";
import { contactSubmissionSchema } from "@/lib/contact";

describe("contact submissions", () => {
  it("accepts a complete, trimmed customer message", () => {
    const result = contactSubmissionSchema.safeParse({
      name: "  Asha Verma ",
      email: "asha@example.com",
      subject: "  Partnership question ",
      message: "  I would like to learn more about partnership options.  ",
      website: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Asha Verma");
    }
  });

  it("rejects invalid and bot-filled submissions", () => {
    expect(
      contactSubmissionSchema.safeParse({
        name: "A",
        email: "not-an-email",
        subject: "",
        message: "short",
        website: "https://spam.example",
      }).success,
    ).toBe(false);
  });
});
