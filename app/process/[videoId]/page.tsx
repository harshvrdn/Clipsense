import { ProcessingStatus } from '@/components/ProcessingStatus';

interface PageProps {
  params: Promise<{ videoId: string }>;
}

export default async function ProcessPage({ params }: PageProps) {
  const { videoId } = await params;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="w-full max-w-lg space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Analyzing your video</h1>
          <p className="text-white/50">
            Claude is reading through the transcript and finding the best moments
          </p>
        </div>

        <ProcessingStatus videoId={videoId} />
      </div>
    </div>
  );
}
