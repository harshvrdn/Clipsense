'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

const STEPS = [
  { label: 'Fetching video metadata...', progress: 15 },
  { label: 'Downloading transcript...', progress: 35 },
  { label: 'Analyzing content with AI...', progress: 65 },
  { label: 'Detecting highlight clips...', progress: 85 },
  { label: 'Finalizing results...', progress: 95 },
];

interface ProcessingStatusProps {
  videoId: string;
}

export function ProcessingStatus({ videoId }: ProcessingStatusProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(5);
  const [status, setStatus] = useState('pending');
  const router = useRouter();

  useEffect(() => {
    let stepTimer: ReturnType<typeof setTimeout>;

    const cycleStep = (idx: number) => {
      if (idx >= STEPS.length) return;
      setStepIndex(idx);
      setProgress(STEPS[idx].progress);
      stepTimer = setTimeout(() => cycleStep(idx + 1), 3500);
    };

    stepTimer = setTimeout(() => cycleStep(0), 500);

    return () => clearTimeout(stepTimer);
  }, []);

  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const res = await fetch(`/api/status/${videoId}`);
        const data = await res.json();
        setStatus(data.status);

        if (data.status === 'done') {
          clearInterval(poll);
          setProgress(100);
          setTimeout(() => router.push(`/results/${videoId}`), 500);
        } else if (data.status === 'failed') {
          clearInterval(poll);
        }
      } catch {
        // ignore transient errors
      }
    }, 2000);

    return () => clearInterval(poll);
  }, [videoId, router]);

  if (status === 'failed') {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl">⚠️</div>
        <h2 className="text-2xl font-bold text-red-400">Processing failed</h2>
        <p className="text-white/60">This video may not have captions or may be private.</p>
        <a href="/" className="text-amber-500 hover:underline">Try another video</a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto text-center space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2 text-amber-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-lg font-medium">{STEPS[stepIndex]?.label ?? 'Processing...'}</span>
        </div>
        <p className="text-white/40 text-sm">This usually takes 30-60 seconds</p>
      </div>

      <Progress value={progress} className="h-2" />

      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((step, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-colors duration-500 ${
              i <= stepIndex ? 'bg-amber-500' : 'bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
