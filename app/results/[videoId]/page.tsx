export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SummaryPanel } from '@/components/SummaryPanel';
import { ClipsPanel } from '@/components/ClipsPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ExportPanel } from '@/components/ExportPanel';

interface PageProps {
  params: Promise<{ videoId: string }>;
}

export default async function ResultsPage({ params }: PageProps) {
  const { videoId } = await params;
  const supabase = await createClient();

  const { data: video } = await supabase
    .from('videos')
    .select('*, summaries(*), clips(*)')
    .eq('id', videoId)
    .single();

  if (!video || video.status !== 'done') {
    notFound();
  }

  const summary = video.summaries?.[0];
  const clips = video.clips ?? [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 space-y-3">
        <div className="flex items-start gap-3">
          <img
            src={`https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`}
            alt={video.title ?? 'Video'}
            className="w-20 rounded-lg shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold leading-tight">{video.title ?? 'Video'}</h1>
            {video.channel && (
              <p className="text-white/50 text-sm">{video.channel}</p>
            )}
            <div className="flex items-center gap-2 pt-1">
              <Badge variant="secondary">{clips.length} clips</Badge>
              <a
                href={`https://www.youtube.com/watch?v=${video.video_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-amber-500 hover:underline"
              >
                Watch on YouTube →
              </a>
            </div>
          </div>
        </div>
      </div>

      <Separator className="mb-8" />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="summary">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="clips">Clips ({clips.length})</TabsTrigger>
              <TabsTrigger value="export">Export</TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="mt-6">
              {summary ? (
                <SummaryPanel
                  tldr={summary.tldr}
                  bullets={summary.bullets as string[]}
                  fullText={summary.full_text}
                  topics={summary.topics as string[]}
                />
              ) : (
                <p className="text-white/40">No summary available.</p>
              )}
            </TabsContent>

            <TabsContent value="clips" className="mt-6">
              <ClipsPanel clips={clips} videoId={video.video_id} />
            </TabsContent>

            <TabsContent value="export" className="mt-6">
              {summary && (
                <ExportPanel
                  title={video.title ?? 'Video'}
                  tldr={summary.tldr}
                  bullets={summary.bullets as string[]}
                  fullText={summary.full_text}
                  clips={clips}
                  youtubeVideoId={video.video_id}
                />
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar: YouTube embed */}
        <div className="space-y-4">
          <h2 className="font-semibold text-white/80">Watch Video</h2>
          <div className="aspect-video rounded-xl overflow-hidden border border-white/10">
            <iframe
              src={`https://www.youtube.com/embed/${video.video_id}`}
              className="w-full h-full"
              allowFullScreen
              title={video.title ?? 'Video'}
            />
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
            <p className="text-sm font-semibold text-amber-400">Save to your history</p>
            <p className="text-xs text-white/50">
              Create a free account to access this video and all future analyses from your dashboard.
            </p>
            <a
              href="/auth/signin"
              className="inline-flex items-center text-xs text-amber-500 hover:underline"
            >
              Create free account →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
