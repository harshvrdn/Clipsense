'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatTimestamp } from '@/lib/utils';
import { Copy, Check } from 'lucide-react';

interface Clip {
  title: string;
  start_time: number;
  end_time: number;
  reason: string;
  importance_score: number;
  clip_type: string;
}

interface ExportPanelProps {
  title: string;
  tldr: string;
  bullets: string[];
  fullText: string;
  clips: Clip[];
  youtubeVideoId: string;
}

export function ExportPanel({
  title,
  tldr,
  bullets,
  fullText,
  clips,
  youtubeVideoId,
}: ExportPanelProps) {
  const [copied, setCopied] = useState(false);

  const buildMarkdown = () => {
    const lines: string[] = [];
    lines.push(`# ${title}`);
    lines.push('');
    lines.push('## TL;DR');
    lines.push(tldr);
    lines.push('');
    lines.push('## Key Points');
    bullets.forEach((b) => lines.push(`- ${b}`));
    lines.push('');
    lines.push('## Summary');
    lines.push(fullText);
    lines.push('');
    lines.push('## Highlight Clips');
    clips.forEach((c, i) => {
      const start = formatTimestamp(c.start_time);
      const end = formatTimestamp(c.end_time);
      const url = `https://www.youtube.com/watch?v=${youtubeVideoId}&t=${c.start_time}s`;
      lines.push(`### ${i + 1}. ${c.title}`);
      lines.push(`**Timestamp:** [${start} → ${end}](${url})`);
      lines.push(`**Type:** ${c.clip_type.replace('_', ' ')}`);
      lines.push(`**Importance:** ${c.importance_score}/10`);
      lines.push(`> ${c.reason}`);
      lines.push('');
    });
    return lines.join('\n');
  };

  const copyMarkdown = () => {
    navigator.clipboard.writeText(buildMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="font-semibold">Export as Markdown</h3>
        <p className="text-white/50 text-sm">
          Copy the full analysis as formatted Markdown — perfect for Notion, Obsidian, or anywhere
          else.
        </p>
        <Button onClick={copyMarkdown} variant="outline" className="gap-2">
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-400" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Markdown
            </>
          )}
        </Button>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 overflow-auto max-h-80">
        <pre className="text-xs text-white/60 whitespace-pre-wrap font-mono">
          {buildMarkdown()}
        </pre>
      </div>
    </div>
  );
}
