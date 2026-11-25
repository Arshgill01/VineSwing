import { createDevvitTest } from '@devvit/test/server/vitest';
import { context, reddit } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest();

async function capture(fn) {
  try {
    const page = await fn();
    return {
      threw: false,
      content: page.content,
      revisionAuthorId: page.revisionAuthorId,
    };
  } catch (error) {
    return { threw: true, message: error instanceof Error ? error.message : String(error) };
  }
}

test('documented wiki read hits the harness', async () => {
  const subredditName = context.subredditName;
  const enrollment = await capture(() => reddit.isWikiV2Enabled(subredditName));
  const v2 = await capture(() => reddit.getWikiPage(subredditName, 'community-guide', {
    wikiVersion: 'v2',
  }));
  const v1 = await capture(() => reddit.getWikiPage(subredditName, 'community-guide'));

  console.log(JSON.stringify({ subredditName, enrollment, v2, v1 }));

  expect(subredditName).toBe('testsub');
  for (const result of [enrollment, v2, v1]) {
    expect(result.threw).toBe(true);
    expect(result.message).toContain('Wiki is not implemented');
  }
});
