import { createDevvitTest } from '@devvit/test/server/vitest';
import { expect } from 'vitest';

const test = createDevvitTest();

test('allowed and unlisted hosts throw the same harness error', async () => {
  const allowed = await fetch('https://example.com/api/data').then(
    () => 'resolved',
    (error) => error.message,
  );
  const unlisted = await fetch('https://not-on-the-list.example/x').then(
    () => 'resolved',
    (error) => error.message,
  );
  expect(allowed).toContain('HTTP requests are not allowed in tests');
  expect(unlisted).toBe(allowed);
});
