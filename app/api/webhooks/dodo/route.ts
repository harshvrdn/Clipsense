import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { verifyWebhookSignature, PLANS, type PlanId } from '@/lib/dodo';

export async function POST(req: NextRequest) {
  const payload = await req.text();
  const signature = req.headers.get('dodo-signature') ?? '';

  if (!verifyWebhookSignature(payload, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(payload);
  const supabase = await createServiceClient();

  if (event.type === 'subscription.activated' || event.type === 'subscription.updated') {
    const sub = event.data;
    const planId = sub.metadata?.plan as PlanId;
    const plan = PLANS[planId];

    if (!plan || !sub.customer_id) {
      return NextResponse.json({ received: true });
    }

    await supabase
      .from('profiles')
      .update({
        plan: planId,
        credits_limit: plan.credits_limit,
        dodo_customer_id: sub.customer_id,
        dodo_subscription_id: sub.id,
      })
      .eq('dodo_customer_id', sub.customer_id);
  }

  if (event.type === 'subscription.cancelled') {
    const sub = event.data;
    await supabase
      .from('profiles')
      .update({
        plan: 'free',
        credits_limit: PLANS.free.credits_limit,
        dodo_subscription_id: null,
      })
      .eq('dodo_subscription_id', sub.id);
  }

  return NextResponse.json({ received: true });
}
