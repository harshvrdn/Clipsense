import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const { planId } = await req.json();

  if (!['starter', 'pro'].includes(planId)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('dodo_customer_id')
    .eq('id', user.id)
    .single();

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
      customer_id: profile?.dodo_customer_id,
      customer: !profile?.dodo_customer_id
        ? { email: user.email, name: user.email }
        : undefined,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/dashboard`,
      metadata: { user_id: user.id, plan: planId },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('Dodo error:', err);
    return NextResponse.json({ error: 'Payment initialization failed' }, { status: 500 });
  }

  const data = await res.json();
  return NextResponse.json({ url: data.payment_link });
}
