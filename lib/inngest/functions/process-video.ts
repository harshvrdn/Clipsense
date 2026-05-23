import { inngest } from '../client';
import { fetchTranscript, fetchVideoMetadata } from '../../youtube';
import { generateSummaryAndClips } from '../../claude';
import { createServiceClient } from '../../supabase/server';

export const processVideo = inngest.createFunction(
  {
    id: 'process-video',
    retries: 2,
    triggers: [{ event: 'video/process' }],
  },
  async ({ event }: { event: { data: { videoId: string; dbVideoId: string } } }) => {
    const { videoId, dbVideoId } = event.data;
    const supabase = await createServiceClient();

    await supabase.from('videos').update({ status: 'processing' }).eq('id', dbVideoId);

    try {
      const [metadata, transcriptData] = await Promise.all([
        fetchVideoMetadata(videoId),
        fetchTranscript(videoId),
      ]);

      await supabase
        .from('videos')
        .update({ title: metadata.title, channel: metadata.author_name })
        .eq('id', dbVideoId);

      const result = await generateSummaryAndClips(
        transcriptData.text,
        transcriptData.segments,
        metadata.title
      );

      await supabase.from('summaries').insert({
        video_id: dbVideoId,
        tldr: result.tldr,
        bullets: result.bullets,
        full_text: result.full_text,
        topics: result.topics,
      });

      const clips = result.clips.map((c) => ({ video_id: dbVideoId, ...c }));
      await supabase.from('clips').insert(clips);

      await supabase.from('videos').update({ status: 'done' }).eq('id', dbVideoId);

      return { success: true, dbVideoId };
    } catch (err) {
      await supabase.from('videos').update({ status: 'failed' }).eq('id', dbVideoId);
      throw err;
    }
  }
);
