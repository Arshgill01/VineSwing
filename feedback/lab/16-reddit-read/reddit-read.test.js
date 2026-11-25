import { createDevvitTest } from '@devvit/test/server/vitest';
import { reddit } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest();

test('documented current subreddit and get-by-id reads', async ({ mocks }) => {
  const subreddit = await reddit.getCurrentSubreddit();

  let unseededPost = 'no-throw';
  try {
    await reddit.getPostById('t3_abc123');
  } catch (error) {
    unseededPost = error instanceof Error ? error.message : String(error);
  }

  mocks.reddit.linksAndComments.addPost({
    id: 't3_abc123',
    title: 'Hello',
  });
  const post = await reddit.getPostById('t3_abc123');

  let comment = 'no-throw';
  try {
    const loaded = await reddit.getCommentById('t1_xyz789');
    comment = `parentId=${loaded.parentId}`;
  } catch (error) {
    comment = error instanceof Error ? error.message : String(error);
  }

  console.log(JSON.stringify({
    subreddit: { id: subreddit.id, name: subreddit.name, title: subreddit.title },
    unseededPost,
    post: { id: post.id, title: post.title },
    comment,
  }));

  expect(subreddit.id).toBe('t5_testsub');
  expect(subreddit.name).toBe('testsub');
  expect(typeof subreddit.title).toBe('string');
  expect(post.id).toBe('t3_abc123');
  expect(post.title).toBe('Hello');
});
