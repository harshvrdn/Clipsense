export const PLANS = {
  free: { name: 'Free', credits_limit: 3, price: 0 },
  starter: { name: 'Starter', credits_limit: 30, price: 12 },
  pro: { name: 'Pro', credits_limit: 100, price: 29 },
} as const;

export type PlanId = keyof typeof PLANS;

export async function createCheckoutSession(
  planId: 'starter' | 'pro',
  customerId: string | null,
  returnUrl: string
): Promise<{ url: string }> {
  const productId =
    planId === 'pro'
      ? process.env.DODO_PRODUCT_PRO_ID
      : process.env.DODO_PRODUCT_STARTER_ID;

  const res = await fetch('https://api.dodopayments.com/subscriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.DODO_PAYMENTS_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      product_id: productId,
      customer_id: customerId,
      return_url: returnUrl,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Dodo error: ${err}`);
  }

  return res.json();
}

export function verifyWebhookSignature(payload: string, signature: string): boolean {
  const secret = process.env.DODO_WEBHOOK_SECRET!;
  // Dodo uses HMAC-SHA256
  const crypto = require('crypto');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
