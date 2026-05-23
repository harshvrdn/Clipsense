import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'ClipSense — AI Video Summaries & Highlight Clips',
  description:
    'Paste any YouTube URL and get an AI-generated summary plus auto-detected highlight clips with timestamps.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-white">
        <nav className="border-b border-white/10 sticky top-0 z-50 backdrop-blur bg-[#0a0a0a]/80">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <Sparkles className="h-5 w-5 text-amber-500" />
              ClipSense
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/pricing" className="text-white/60 hover:text-white transition-colors">
                Pricing
              </Link>
              <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
                Dashboard
              </Link>
            </div>
          </div>
        </nav>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-white/10 py-6 text-center text-sm text-white/40">
          © {new Date().getFullYear()} ClipSense. Built with Claude AI.
        </footer>
      </body>
    </html>
  );
}
