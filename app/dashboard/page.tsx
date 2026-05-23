export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardVideoCard } from '@/components/DashboardVideoCard';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PLANS } from '@/lib/dodo';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/signin');
  }

  const [{ data: profile }, { data: videos }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('videos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  const plan = profile?.plan ?? 'free';
  const planInfo = PLANS[plan as keyof typeof PLANS];
  const creditsUsed = profile?.credits_used ?? 0;
  const creditsLimit = profile?.credits_limit ?? 3;
  const usagePercent = Math.min((creditsUsed / creditsLimit) * 100, 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <a href="/" className="text-sm text-amber-500 hover:underline">
          + Analyze new video
        </a>
      </div>

      {/* Plan info */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-medium">Plan:</span>
          <Badge>{planInfo.name}</Badge>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm text-white/60">
            <span>Videos this month</span>
            <span>
              {creditsUsed} / {creditsLimit}
            </span>
          </div>
          <Progress value={usagePercent} />
        </div>
        {plan === 'free' && (
          <a href="/pricing" className="text-sm text-amber-500 hover:underline">
            Upgrade for more videos →
          </a>
        )}
      </div>

      {/* Video history */}
      <div className="space-y-4">
        <h2 className="font-semibold text-white/70">Your Videos</h2>
        {!videos?.length ? (
          <div className="text-center py-16 text-white/40">
            <p>No videos yet.</p>
            <a href="/" className="text-amber-500 hover:underline text-sm mt-2 inline-block">
              Analyze your first video →
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {videos.map((video) => (
              <DashboardVideoCard
                key={video.id}
                id={video.id}
                title={video.title}
                channel={video.channel}
                status={video.status}
                youtubeVideoId={video.video_id}
                createdAt={video.created_at}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
