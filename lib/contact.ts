import { z } from "zod";

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(254),
  subject: z.string().trim().min(3, "Enter a subject").max(160),
  message: z.string().trim().min(20, "Please add at least 20 characters").max(5_000),
  // Honeypot field: real visitors never see or populate it.
  website: z.string().max(0).optional().default(""),
});

export const contactMessageStatusSchema = z.enum(["new", "read", "closed"]);

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;
export type ContactMessageStatus = z.infer<typeof contactMessageStatusSchema>;
