import { createDevvitTest } from '@devvit/test/server/vitest';
import { scheduler } from '@devvit/scheduler';
import { expect } from 'vitest';

const test = createDevvitTest();

async function schedule(cron) {
  const id = await scheduler.runJob({ name: 'tick', cron });
  const jobs = await scheduler.listJobs();
  return {
    id,
    jobs: jobs.map((job) => ({ name: job.name, cron: 'cron' in job ? job.cron : null })),
  };
}

test('garbage cron is stored, run 1', async () => {
  const result = await schedule('not a cron');
  expect(result.id).toEqual(expect.any(String));
  expect(result.jobs).toEqual([{ name: 'tick', cron: 'not a cron' }]);
});

test('garbage cron is stored, run 2', async () => {
  const result = await schedule('not a cron');
  expect(result.id).toEqual(expect.any(String));
  expect(result.jobs).toEqual([{ name: 'tick', cron: 'not a cron' }]);
});

test('empty cron is stored', async () => {
  const result = await schedule('');
  expect(result.jobs).toEqual([{ name: 'tick', cron: '' }]);
});

test('valid cron is listed and not invoked', async () => {
  const result = await schedule('0 * * * *');
  expect(result.jobs).toEqual([{ name: 'tick', cron: '0 * * * *' }]);
});
