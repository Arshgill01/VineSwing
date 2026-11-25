import { createDevvitTest } from '@devvit/test/server/vitest';
import { reddit } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest();

async function firstError(listing) {
  try {
    for await (const post of listing) {
      return { threw: false, id: post.id, title: post.title };
    }
    return { threw: false, empty: true };
  } catch (error) {
    return { threw: true, message: error instanceof Error ? error.message : String(error) };
  }
}

test('documented search sample hits the listings harness', async () => {
  const subreddit = await reddit.getCurrentSubreddit();
  const bySubreddit = subreddit.searchPosts({
    query: 'announcement',
    sort: 'new',
    timeframe: 'month',
    limit: 20,
  });
  const byClient = reddit.searchPosts({
    query: 'announcement',
    subredditName: subreddit.name,
    sort: 'new',
    timeframe: 'month',
    limit: 20,
  });

  const subredditResult = await firstError(bySubreddit);
  const clientResult = await firstError(byClient);

  console.log(JSON.stringify({
    returnedBeforeConsume: bySubreddit?.constructor?.name ?? typeof bySubreddit,
    clientReturnedBeforeConsume: byClient?.constructor?.name ?? typeof byClient,
    subredditResult,
    clientResult,
  }));

  expect(bySubreddit.constructor.name).toBe('Listing');
  expect(byClient.constructor.name).toBe('Listing');
  expect(subredditResult.threw).toBe(true);
  expect(clientResult.threw).toBe(true);
  expect(subredditResult.message).toContain('Listings is not implemented');
  expect(clientResult.message).toContain('Listings is not implemented');
});
