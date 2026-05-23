import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ClipResult {
  title: string;
  start_time: number;
  end_time: number;
  reason: string;
  importance_score: number;
  clip_type: 'key_insight' | 'quote' | 'definition' | 'example' | 'conclusion' | 'hook';
}

export interface SummaryResult {
  tldr: string;
  bullets: string[];
  full_text: string;
  topics: string[];
  clips: ClipResult[];
}

export async function generateSummaryAndClips(
  transcript: string,
  segments: Array<{ text: string; start: number; duration: number }>,
  videoTitle: string
): Promise<SummaryResult> {
  const timestampedTranscript = segments
    .map((s) => `[${Math.floor(s.start)}s] ${s.text}`)
    .join('\n');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    messages: [
      {
        role: 'user',
        content: `You are analyzing a YouTube video transcript.
Video title: "${videoTitle}"

TIMESTAMPED TRANSCRIPT:
${timestampedTranscript}

Return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "tldr": "2-3 sentence summary of the entire video",
  "bullets": ["Key point 1", "Key point 2"],
  "full_text": "Comprehensive 3-4 paragraph summary",
  "topics": ["topic1", "topic2"],
  "clips": [
    {
      "title": "Short clip title",
      "start_time": 45,
      "end_time": 112,
      "reason": "Why this clip matters in one sentence",
      "importance_score": 9,
      "clip_type": "key_insight"
    }
  ]
}

For clips: find 5-10 genuinely valuable moments. Types: key_insight, quote, definition, example, conclusion, hook.
Only pick moments with clear start/end from the transcript timestamps.
Importance score: 1-10 based on standalone value.`,
      },
    ],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(text) as SummaryResult;
}
