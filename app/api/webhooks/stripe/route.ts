import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { normalizeSubscriptionTier } from "@/lib/billing/entitlements";
import type { BillingTier } from "@/lib/launch/types";
import { createNotification } from "@/lib/actions/notification.actions";
import { recordProductEvent } from "@/lib/actions/analytics.actions";

export const runtime = "nodejs";

function tierForPrice(priceId?: string | null): BillingTier {
  if (
    priceId &&
    (priceId === process.env.STRIPE_PRICE_RECRUITER ||
      priceId === process.env.STRIPE_PRICE_RECRUITER_ANNUAL)
  ) {
    return "recruiter";
  }
  if (
    priceId &&
    (priceId === process.env.STRIPE_PRICE_FOUNDER ||
      priceId === process.env.STRIPE_PRICE_FOUNDER_ANNUAL)
  ) {
    return "founder";
  }
  return "builder";
}

async function updateSubscription(
  customerId: string,
  subscription: Stripe.Subscription,
) {
  const admin = (await createAdminClient()) as any;
  const priceId = subscription.items.data[0]?.price?.id;
  const requestedTier = tierForPrice(priceId);
  const tier = normalizeSubscriptionTier(requestedTier, subscription.status);
  const currentPeriodEnd = (subscription as any).current_period_end;
  const { data: profile, error } = await admin
    .from("profiles")
    .update({
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      subscription_status: subscription.status,
      subscription_current_period_end: currentPeriodEnd
        ? new Date(currentPeriodEnd * 1000).toISOString()
        : null,
      billing_tier: tier,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_customer_id", customerId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return { profileId: profile?.id as string | undefined, tier };
}

async function processStripeEvent(event: Stripe.Event) {
  const admin = (await createAdminClient()) as any;

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const profileId = session.metadata?.profileId || session.client_reference_id;
    if (profileId && session.customer && session.subscription) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
      const subscription = await stripe.subscriptions.retrieve(
        String(session.subscription),
      );
      await admin
        .from("profiles")
        .update({ stripe_customer_id: String(session.customer) })
        .eq("id", profileId);
      const updated = await updateSubscription(String(session.customer), subscription);
      await recordProductEvent(updated.profileId || profileId, "subscription_started", {
        tier: updated.tier,
      });
    }
    return;
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId = String(subscription.customer);
    const updated = await updateSubscription(customerId, subscription);
    if (event.type === "customer.subscription.deleted" && updated.profileId) {
      await recordProductEvent(updated.profileId, "subscription_cancelled");
    }
    return;
  }

  if (event.type === "invoice.payment_failed" || event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId = String(invoice.customer);
    const status = event.type === "invoice.paid" ? "active" : "past_due";
    const tier =
      event.type === "invoice.paid"
        ? undefined
        : "builder";
    const update: Record<string, unknown> = {
      subscription_status: status,
      updated_at: new Date().toISOString(),
    };
    if (tier) update.billing_tier = tier;
    const { data: profile } = await admin
      .from("profiles")
      .update(update)
      .eq("stripe_customer_id", customerId)
      .select("id")
      .maybeSingle();
    if (profile?.id) {
      await createNotification({
        recipient_id: profile.id,
        type: "billing_notice",
        payload: {
          title:
            event.type === "invoice.paid"
              ? "Subscription payment received"
              : "Subscription payment needs attention",
        },
      });
    }
  }
}

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: { code: "billing_not_configured", message: "Billing is not configured" } },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: { code: "missing_signature", message: "Missing Stripe signature" } },
      { status: 400 },
    );
  }

  const stripe = new Stripe(secretKey);
  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_signature", message: "Invalid Stripe signature" } },
      { status: 400 },
    );
  }

  const admin = (await createAdminClient()) as any;
  const { data: existing } = await admin
    .from("billing_events")
    .select("status")
    .eq("stripe_event_id", event.id)
    .maybeSingle();
  if (existing?.status === "processed") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  await admin.from("billing_events").upsert({
    stripe_event_id: event.id,
    event_type: event.type,
    payload: event as unknown as Record<string, unknown>,
    status: "processing",
    error_message: null,
  });

  try {
    await processStripeEvent(event);
    await admin
      .from("billing_events")
      .update({
        status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("stripe_event_id", event.id);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing failed", {
      eventId: event.id,
      eventType: event.type,
      message: error instanceof Error ? error.message : "unknown",
    });
    await admin
      .from("billing_events")
      .update({
        status: "failed",
        error_message:
          error instanceof Error ? error.message.slice(0, 1000) : "unknown",
      })
      .eq("stripe_event_id", event.id);
    return NextResponse.json(
      { error: { code: "webhook_processing_failed", message: "Webhook processing failed" } },
      { status: 500 },
    );
  }
}
