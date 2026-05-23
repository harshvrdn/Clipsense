import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, PlayCircle } from 'lucide-react';

interface DashboardVideoCardProps {
  id: string;
  title: string | null;
  channel: string | null;
  status: string;
  youtubeVideoId: string;
  createdAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  done: { label: 'Done', variant: 'default' },
  processing: { label: 'Processing', variant: 'secondary' },
  pending: { label: 'Pending', variant: 'outline' },
  failed: { label: 'Failed', variant: 'destructive' },
};

export function DashboardVideoCard({
  id,
  title,
  channel,
  status,
  youtubeVideoId,
  createdAt,
}: DashboardVideoCardProps) {
  const statusConfig = STATUS_CONFIG[status] ?? { label: status, variant: 'outline' as const };
  const href = status === 'done' ? `/results/${id}` : `/process/${id}`;

  return (
    <Link href={href}>
      <Card className="hover:border-white/20 transition-colors cursor-pointer">
        <CardContent className="p-4 flex gap-4">
          <div className="relative shrink-0">
            <img
              src={`https://img.youtube.com/vi/${youtubeVideoId}/mqdefault.jpg`}
              alt={title ?? 'Video'}
              className="w-32 aspect-video object-cover rounded-lg"
            />
            <PlayCircle className="absolute inset-0 m-auto h-8 w-8 text-white/80" />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <p className="font-medium text-white truncate">{title ?? 'Untitled video'}</p>
            {channel && <p className="text-sm text-white/50">{channel}</p>}
            <div className="flex items-center gap-2 pt-1">
              <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
              <span className="text-xs text-white/40 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
