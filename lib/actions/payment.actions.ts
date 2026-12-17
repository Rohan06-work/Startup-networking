"use server";

import Stripe from "stripe";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isFeatureEnabled } from "@/lib/launch/feature-flags";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const planSchema = z.enum(["builder", "founder", "recruiter"]);
const intervalSchema = z.enum(["monthly", "annual"]).default("monthly");

function stripeClient() {
  return process.env.STRIPE_SECRET_KEY
    ? new Stripe(process.env.STRIPE_SECRET_KEY)
    : null;
}

function priceForPlan(plan: "founder" | "recruiter", interval: "monthly" | "annual" = "monthly") {
  if (plan === "founder") {
    return interval === "annual"
      ? process.env.STRIPE_PRICE_FOUNDER_ANNUAL || process.env.STRIPE_PRICE_FOUNDER
      : process.env.STRIPE_PRICE_FOUNDER;
  }
  return interval === "annual"
    ? process.env.STRIPE_PRICE_RECRUITER_ANNUAL || process.env.STRIPE_PRICE_RECRUITER
    : process.env.STRIPE_PRICE_RECRUITER;
}

export async function createStripeSession(
  planId: string,
  billingInterval: "monthly" | "annual" = "monthly",
) {
  const plan = planSchema.safeParse(planId);
  const parsedInterval = intervalSchema.safeParse(billingInterval);
  const interval = parsedInterval.success ? parsedInterval.data : "monthly";
  if (!plan.success) {
    return { url: null, success: false, error: "Invalid plan selected" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { url: null, success: false, error: "Authentication required" };
  }

  if (plan.data === "builder") {
    return { url: `${SITE_URL}/dashboard`, success: true, error: null };
  }
  const stripe = stripeClient();
  const priceId = priceForPlan(plan.data, interval);
  if (!stripe || !priceId) {
    return { url: null, success: false, error: "Billing is not configured" };
  }
  if (!(await isFeatureEnabled("billing"))) {
    return { url: null, success: false, error: "Billing is temporarily unavailable" };
  }

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    let customerId = (profile as any)?.stripe_customer_id as string | null;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { profileId: user.id },
      });
      customerId = customer.id;
      const admin = (await createAdminClient()) as any;
      const { error } = await admin
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
      if (error) throw new Error("Unable to persist billing customer");
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      client_reference_id: user.id,
      metadata: {
        profileId: user.id,
        planId: plan.data,
      },
      subscription_data: {
        metadata: {
          profileId: user.id,
          planId: plan.data,
        },
      },
      success_url: `${SITE_URL}/dashboard/settings?checkout=success`,
      cancel_url: `${SITE_URL}/checkout?plan=${plan.data}&canceled=true`,
    });

    return { url: session.url, success: true, error: null };
  } catch (error) {
    console.error("Stripe Checkout failed", {
      message: error instanceof Error ? error.message : "unknown",
      profileId: user.id,
    });
    return { url: null, success: false, error: "Unable to start checkout" };
  }
}

export async function createBillingPortalSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { url: null, error: "Authentication required" };
  if (!(await isFeatureEnabled("billing"))) {
    return { url: null, error: "Billing is temporarily unavailable" };
  }

  const stripe = stripeClient();
  if (!stripe) return { url: null, error: "Billing is not configured" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();
  const customerId = (profile as any)?.stripe_customer_id as string | null;
  if (!customerId) return { url: null, error: "No billing account found" };

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${SITE_URL}/dashboard/settings`,
    });
    return { url: session.url, error: null };
  } catch (error) {
    console.error("Stripe portal failed", {
      message: error instanceof Error ? error.message : "unknown",
      profileId: user.id,
    });
    return { url: null, error: "Unable to open billing portal" };
  }
}
