import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'clipsense',
  eventKey: process.env.INNGEST_EVENT_KEY,
});
