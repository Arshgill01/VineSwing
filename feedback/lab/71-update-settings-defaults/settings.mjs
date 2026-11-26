import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

let siteAdmin = null;

globalThis.devvit = {
  config: {
    getPermissions() {
      return [{ asUserScopes: [] }];
    },
    uses() {
      return true;
    },
    use() {
      return {
        async SubredditAbout() {
          return {
            data: {
              id: 'abc',
              displayName: 'testsub',
              createdUtc: 1,
              subredditType: 'public',
              title: 'Old Title',
              description: 'sidebar text',
              submissionType: 'any',
              allowImages: true,
              url: '/r/testsub/',
            },
          };
        },
        async SiteAdmin(request) {
          siteAdmin = request;
          return {};
        },
      };
    },
  },
};

const subreddit = await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => reddit.getSubredditByName('testsub'),
);
await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => subreddit.updateSettings({ title: 'New Title', communityIcon: 'https://example.com/icon.png' }),
);

const picked = {
  title: siteAdmin?.title ?? null,
  description: siteAdmin?.description ?? null,
  publicDescription: siteAdmin?.publicDescription ?? null,
  allowImages: siteAdmin?.allowImages ?? null,
  allowTop: siteAdmin?.allowTop ?? null,
  crowdControlLevel: siteAdmin?.crowdControlLevel ?? null,
  showMedia: siteAdmin?.showMedia ?? null,
  welcomeMessageEnabled: siteAdmin?.welcomeMessageEnabled ?? null,
  wikiEditKarma: siteAdmin?.wikiEditKarma ?? null,
  wikimode: siteAdmin?.wikimode ?? null,
  requestHasCommunityIcon: Object.prototype.hasOwnProperty.call(siteAdmin ?? {}, 'communityIcon'),
  localCommunityIcon: subreddit.settings.communityIcon ?? null,
};
console.log(`OK ${JSON.stringify(picked)}`);
