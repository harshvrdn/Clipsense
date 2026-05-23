import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { extractVideoId } from '@/lib/youtube';
import { inngest } from '@/lib/inngest/client';

export async function POST(req: NextRequest) {
  const { url } = await req.json();

  if (!url || typeof url !== 'string') {
    return NextResponse.json({ error: 'URL is required' }, { status: 400 });
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits_used, credits_limit, plan')
      .eq('id', user.id)
      .single();

    if (
      profile &&
      profile.plan === 'free' &&
      profile.credits_used >= profile.credits_limit
    ) {
      return NextResponse.json(
        { error: 'Monthly limit reached. Upgrade to continue.' },
        { status: 403 }
      );
    }
  }

  const { data: video, error: insertError } = await supabase
    .from('videos')
    .insert({
      youtube_url: url,
      video_id: videoId,
      user_id: user?.id ?? null,
      status: 'pending',
    })
    .select()
    .single();

  if (insertError || !video) {
    return NextResponse.json({ error: 'Failed to create video record' }, { status: 500 });
  }

  if (user) {
    await supabase.rpc('increment_credits', { user_id: user.id });
  }

  await inngest.send({
    name: 'video/process',
    data: { videoId, dbVideoId: video.id },
  });

  return NextResponse.json({ videoId: video.id });
}
