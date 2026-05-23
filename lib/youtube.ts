export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export type TranscriptSegment = { text: string; start: number; duration: number };

export async function fetchTranscript(videoId: string): Promise<{
  text: string;
  segments: TranscriptSegment[];
}> {
  const { YoutubeTranscript } = await import('youtube-transcript');
  const raw = await YoutubeTranscript.fetchTranscript(videoId);

  const segments: TranscriptSegment[] = raw.map((s) => ({
    text: s.text,
    start: s.offset,
    duration: s.duration,
  }));

  const fullText = segments
    .map((s) => s.text)
    .join(' ')
    .replace(/\[.*?\]/g, '')
    .trim();

  return { text: fullText, segments };
}

export async function fetchVideoMetadata(videoId: string) {
  const res = await fetch(
    `https://www.youtube.com/oembed?url=https://youtube.com/watch?v=${videoId}&format=json`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error('Video not found or private');
  return res.json();
}
