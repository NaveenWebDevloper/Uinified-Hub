import { RequestHandler } from "express";
import Stripe from "stripe";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { apiVersion: "2024-06-20" });
}

export const createCheckoutSession: RequestHandler = async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.status(400).json({ error: "Stripe not configured" });

  const { priceId, successUrl, cancelUrl } = req.body || {};
  if (!priceId) return res.status(400).json({ error: "priceId required" });

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl || `${process.env.PUBLIC_URL || ""}/dashboard?payment=success`,
      cancel_url: cancelUrl || `${process.env.PUBLIC_URL || ""}/dashboard?payment=cancel`,
    });
    res.json({ id: session.id, url: session.url });
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to create checkout session" });
  }
};
