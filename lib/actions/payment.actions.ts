"use server";

import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-01-16" as any,
    })
  : null;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const PLAN_PRICES: Record<string, string> = {
  founder: process.env.STRIPE_PRICE_FOUNDER || "price_mock_founder",
  recruiter: process.env.STRIPE_PRICE_RECRUITER || "price_mock_recruiter",
};

export async function createStripeSession(planId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { url: null, error: "Authentication required" };
  }

  if (planId === "builder") {
    return { url: `${SITE_URL}/dashboard`, success: true };
  }

  // Graceful fallback for development / demo mode
  if (!stripe) {
    console.warn("⚠️ STRIPE_SECRET_KEY is missing. Falling back to development demo redirect.");
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      url: `${SITE_URL}/checkout?success=true&plan=${planId}&session_id=cs_mock_${Math.random().toString(36).substring(2, 9)}`,
      success: true,
      demoMode: true,
    };
  }

  try {
    const priceId = PLAN_PRICES[planId];
    if (!priceId) {
      return { url: null, error: "Invalid plan selected" };
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId.startsWith("price_") ? priceId : undefined,
          price_data: priceId.startsWith("price_") ? undefined : {
            currency: "usd",
            product_data: {
              name: `StartupSync ${planId.charAt(0).toUpperCase() + planId.slice(1)} Subscription`,
              description: `Upgrade your account to ${planId}`,
            },
            unit_amount: planId === "founder" ? 4900 : 19900,
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      customer_email: user.email,
      metadata: {
        profileId: user.id,
        planId: planId,
      },
      success_url: `${SITE_URL}/dashboard?checkout_success=true&plan=${planId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout?plan=${planId}&canceled=true`,
    });

    return { url: session.url, success: true };
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return { url: null, error: error.message };
  }
}

export async function upgradeBillingTier(planId: string): Promise<{ data: string | null; error: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Authentication required" };
  }

  if (planId !== "builder" && planId !== "founder" && planId !== "recruiter") {
    return { data: null, error: "Invalid plan ID" };
  }

  try {
    const { error } = await (supabase as any)
      .from("profiles")
      .update({ billing_tier: planId, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (error) throw error;

    return { data: planId, error: null };
  } catch (error: any) {
    console.error("Failed to upgrade billing tier:", error);
    return { data: null, error: error.message };
  }
}
