'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface SummaryPanelProps {
  tldr: string;
  bullets: string[];
  fullText: string;
  topics: string[];
}

export function SummaryPanel({ tldr, bullets, fullText, topics }: SummaryPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <Badge key={topic} variant="secondary">
            {topic}
          </Badge>
        ))}
      </div>

      <Tabs defaultValue="tldr">
        <TabsList>
          <TabsTrigger value="tldr">TL;DR</TabsTrigger>
          <TabsTrigger value="bullets">Key Points</TabsTrigger>
          <TabsTrigger value="full">Full Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="tldr" className="mt-6">
          <p className="text-lg text-white/90 leading-relaxed">{tldr}</p>
        </TabsContent>

        <TabsContent value="bullets" className="mt-6">
          <ul className="space-y-3">
            {bullets.map((bullet, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-amber-500 font-bold mt-0.5">→</span>
                <span className="text-white/80">{bullet}</span>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="full" className="mt-6">
          <div className="prose prose-invert max-w-none">
            {fullText.split('\n\n').map((para, i) => (
              <p key={i} className="text-white/80 leading-relaxed mb-4">
                {para}
              </p>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
