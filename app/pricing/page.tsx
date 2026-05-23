export const dynamic = 'force-dynamic';

import { PricingCard } from '@/components/PricingCard';
import { createClient } from '@/lib/supabase/server';

export default async function PricingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let currentPlan = 'free';
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single();
    currentPlan = profile?.plan ?? 'free';
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">Simple, transparent pricing</h1>
        <p className="text-white/60 text-lg">
          Start free. Scale as you grow.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        <PricingCard
          name="Free"
          price={0}
          description="Try ClipSense with no commitment"
          features={[
            '3 videos per month',
            'AI-generated summary',
            'Highlight clip detection',
            'Timestamp links',
          ]}
          isCurrent={currentPlan === 'free'}
        />
        <PricingCard
          name="Starter"
          price={12}
          description="For regular learners and researchers"
          features={[
            '30 videos per month',
            'Everything in Free',
            'Dashboard history',
            'Markdown export',
            'Priority processing',
          ]}
          planId="starter"
          isCurrent={currentPlan === 'starter'}
          isPopular
        />
        <PricingCard
          name="Pro"
          price={29}
          description="For power users and teams"
          features={[
            '100 videos per month',
            'Everything in Starter',
            'Bulk processing',
            'API access (coming soon)',
            'Custom clip types',
          ]}
          planId="pro"
          isCurrent={currentPlan === 'pro'}
        />
      </div>

      <div className="text-center space-y-2">
        <p className="text-white/40 text-sm">
          All plans include: AI-powered summaries, highlight clip detection, timestamp links
        </p>
        <p className="text-white/40 text-sm">
          Credits reset on the 1st of each month. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
