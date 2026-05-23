'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTimestamp } from '@/lib/utils';
import { Copy, ExternalLink, Check } from 'lucide-react';

type ClipType = 'key_insight' | 'quote' | 'definition' | 'example' | 'conclusion' | 'hook';

const CLIP_TYPE_CONFIG: Record<ClipType, { label: string; variant: 'blue' | 'purple' | 'green' | 'amber' | 'gray' | 'secondary' }> = {
  key_insight: { label: 'Key Insight', variant: 'blue' },
  quote: { label: 'Quote', variant: 'purple' },
  definition: { label: 'Definition', variant: 'green' },
  example: { label: 'Example', variant: 'secondary' },
  conclusion: { label: 'Conclusion', variant: 'gray' },
  hook: { label: 'Hook', variant: 'amber' },
};

interface Clip {
  id: string;
  title: string;
  start_time: number;
  end_time: number;
  reason: string;
  importance_score: number;
  clip_type: ClipType;
}

interface ClipsPanelProps {
  clips: Clip[];
  videoId: string;
}

function ClipCard({ clip, index, youtubeVideoId }: { clip: Clip; index: number; youtubeVideoId: string }) {
  const [copied, setCopied] = useState(false);
  const config = CLIP_TYPE_CONFIG[clip.clip_type] ?? { label: clip.clip_type, variant: 'secondary' as const };
  const startFmt = formatTimestamp(clip.start_time);
  const endFmt = formatTimestamp(clip.end_time);
  const ytUrl = `https://www.youtube.com/watch?v=${youtubeVideoId}&t=${clip.start_time}s`;

  const copyTimestamp = () => {
    navigator.clipboard.writeText(`${startFmt} → ${endFmt}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-sm font-mono">#{index + 1}</span>
            <Badge variant={config.variant as 'blue' | 'purple' | 'green' | 'amber' | 'gray' | 'secondary'}>{config.label}</Badge>
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={copyTimestamp} title="Copy timestamp">
              {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
            <Button size="sm" variant="ghost" asChild>
              <a href={ytUrl} target="_blank" rel="noopener noreferrer" title="Open on YouTube">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>

        <h3 className="font-semibold text-white">{clip.title}</h3>

        <div className="font-mono text-amber-500 text-sm">
          {startFmt} → {endFmt}
        </div>

        <p className="text-white/60 text-sm">
          <span className="text-white/40">Why this clip: </span>
          {clip.reason}
        </p>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-white/40">
            <span>Importance</span>
            <span>{clip.importance_score}/10</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${clip.importance_score * 10}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ClipsPanel({ clips, videoId }: ClipsPanelProps) {
  if (!clips.length) {
    return <p className="text-white/40 text-center py-8">No clips detected.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {clips.map((clip, i) => (
        <ClipCard key={clip.id} clip={clip} index={i} youtubeVideoId={videoId} />
      ))}
    </div>
  );
}
