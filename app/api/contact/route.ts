import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { contactSubmissionSchema } from "@/lib/contact";
import { createAdminClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";

function getRequestFingerprint(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Expected a JSON request" }, { status: 415 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check the form fields" },
      { status: 400 },
    );
  }

  const fingerprint = getRequestFingerprint(request);
  const limit = await checkRateLimit(`contact:${fingerprint}`, 5, 3_600);
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429, headers: limit.retryAfter ? { "Retry-After": String(limit.retryAfter) } : undefined },
    );
  }

  const admin = (await createAdminClient()) as any;
  const { error } = await admin.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    subject: parsed.data.subject,
    message: parsed.data.message,
    ip_hash: fingerprint,
  });

  if (error) {
    console.error("Contact message creation failed", { code: error.code });
    return NextResponse.json(
      { error: "We could not send your message. Please try again shortly." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
