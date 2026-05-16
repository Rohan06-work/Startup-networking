import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  full_name: z.string().min(2, "Enter your full name"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-z0-9_-]+$/, "Only lowercase letters, numbers, _ and - allowed"),
  role: z.enum(["founder", "investor", "candidate"]),
});

export const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const startupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  tagline: z.string().max(120).optional(),
  description: z.string().max(5000).optional(),
  stage: z
    .enum(["idea", "pre-seed", "seed", "series-a", "series-b", "growth"])
    .optional(),
  industry: z.string().max(60).optional(),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  founded_at: z.string().optional(),
  team_size: z.coerce.number().int().positive().optional(),
  is_published: z.boolean().default(false),
  tag_ids: z.array(z.string().uuid()).optional(),
});

export const jobSchema = z.object({
  title: z.string().min(3, "Job title is required").max(100),
  description: z.string().min(20, "Add a job description").max(10000),
  type: z.enum(["full-time", "part-time", "contract", "internship"]),
  location: z.string().max(100).optional(),
  is_remote: z.boolean().default(false),
  salary_min: z.coerce.number().int().positive().optional(),
  salary_max: z.coerce.number().int().positive().optional(),
  equity_min: z.coerce.number().min(0).max(100).optional(),
  equity_max: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(["open", "closed", "draft"]).default("draft"),
  tag_ids: z.array(z.string().uuid()).optional(),
});

export const applicationSchema = z.object({
  cover_letter: z
    .string()
    .min(50, "Write at least 50 characters")
    .max(3000)
    .optional(),
  resume_url: z.string().url("Enter a valid URL").optional().or(z.literal("")),
});

export const profileSchema = z.object({
  full_name: z.string().min(2).max(80).optional(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_-]+$/)
    .optional(),
  bio: z.string().max(500).optional(),
  avatar_url: z.string().url().optional().or(z.literal("")),
  location: z.string().max(100).optional(),
  website: z.string().url().optional().or(z.literal("")),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  twitter_handle: z
    .string()
    .max(50)
    .regex(/^[A-Za-z0-9_]*$/)
    .optional(),
  open_to_connect: z.boolean().optional(),
  tag_ids: z.array(z.string().uuid()).optional(),
});

export const messageSchema = z.object({
  body: z.string().min(1).max(2000),
  thread_id: z.string().uuid(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type StartupInput = z.infer<typeof startupSchema>;
export type JobInput = z.infer<typeof jobSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
