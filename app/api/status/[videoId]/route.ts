import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  const { videoId } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('videos')
    .select('status, title, channel, video_id')
    .eq('id', videoId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Video not found' }, { status: 404 });
  }

  return NextResponse.json(data);
}
