import { context, realtime } from '@devvit/web/server';

type RealtimeMessage = { x: number; y: number; t2: string };

await realtime.send<RealtimeMessage>({ x: 1, y: 2, t2: context.userId });
