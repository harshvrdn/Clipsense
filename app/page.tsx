import { UrlInput } from '@/components/UrlInput';
import { FileText, Scissors, Zap } from 'lucide-react';

const HOW_IT_WORKS = [
  {
    icon: <Zap className="h-6 w-6 text-amber-500" />,
    title: 'Paste a YouTube URL',
    description: 'Any public video with captions works. No account needed.',
  },
  {
    icon: <FileText className="h-6 w-6 text-amber-500" />,
    title: 'AI reads the transcript',
    description: 'Claude analyzes the full video transcript to understand the content.',
  },
  {
    icon: <Scissors className="h-6 w-6 text-amber-500" />,
    title: 'Get summaries & clips',
    description: 'Receive a TL;DR, key points, and timestamped highlight clips.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-4 py-24 text-center space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm text-amber-400">
            Powered by Claude AI
          </div>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
            Every long video,{' '}
            <span className="text-amber-500">instantly understood</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-white/60">
            Paste any YouTube URL. ClipSense summarizes the video and finds the best moments
            — in under a minute.
          </p>
        </div>

        <UrlInput />
      </section>

      {/* How it works */}
      <section className="border-t border-white/10 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-3xl font-bold mb-12">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
                  {step.icon}
                </div>
                <div>
                  <p className="text-white/40 text-xs font-mono mb-1">Step {i + 1}</p>
                  <h3 className="font-semibold mb-1">{step.title}</h3>
                  <p className="text-white/60 text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample output */}
      <section className="border-t border-white/10 py-20 px-4 bg-white/[0.02]">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-center text-3xl font-bold">What you get</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-3">
              <div className="text-amber-500 font-semibold text-sm uppercase tracking-wider">
                TL;DR Summary
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                A 2-3 sentence overview of the entire video, plus bullet-point key takeaways
                and a full 3-4 paragraph summary.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-3">
              <div className="text-amber-500 font-semibold text-sm uppercase tracking-wider">
                Highlight Clips
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                5-10 timestamped clips with titles, reasons, and importance scores.
                One click to jump directly to each moment on YouTube.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/10 py-20 px-4 text-center space-y-6">
        <h2 className="text-3xl font-bold">Ready to save time?</h2>
        <p className="text-white/60">
          3 free videos per month. No credit card required.
        </p>
        <a
          href="/pricing"
          className="inline-flex items-center gap-2 text-amber-500 hover:underline font-medium"
        >
          View pricing →
        </a>
      </section>
    </div>
  );
}
