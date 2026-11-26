import { reddit } from '@devvit/reddit';

async function main() {
  const hot = await reddit.getHotPosts({
    subredditName: 'memes',
    timeframe: 'day',
    limit: 1000,
    pageSize: 100,
  }).all();
  const rising = await reddit.getRisingPosts({
    subredditName: 'memes',
    timeframe: 'day',
    limit: 1000,
    pageSize: 100,
  }).all();
  void hot;
  void rising;
}

void main();
