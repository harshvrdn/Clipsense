import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest/client';
import { processVideo } from '@/lib/inngest/functions/process-video';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processVideo],
});
