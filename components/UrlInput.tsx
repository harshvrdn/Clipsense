'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { extractVideoId } from '@/lib/youtube';
import { Loader2, Sparkles } from 'lucide-react';

export function UrlInput() {
  const [url, setUrl] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUrl(val);
    setError('');
    const id = extractVideoId(val);
    setVideoId(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoId) {
      setError('Please enter a valid YouTube URL');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Processing failed');
      router.push(`/process/${data.videoId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {videoId && (
        <div className="rounded-xl overflow-hidden border border-white/10">
          <img
            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
            alt="Video thumbnail"
            className="w-full aspect-video object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={url}
          onChange={handleChange}
          placeholder="Paste a YouTube URL..."
          className="flex-1 h-12 text-base"
          disabled={loading}
        />
        <Button
          type="submit"
          size="lg"
          disabled={loading || !url}
          className="h-12 px-6 font-semibold"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Summarize &amp; Find Clips
            </>
          )}
        </Button>
      </form>

      {error && <p className="text-red-400 text-sm text-center">{error}</p>}

      <p className="text-center text-white/40 text-sm">
        No sign-up required for your first video
      </p>
    </div>
  );
}
