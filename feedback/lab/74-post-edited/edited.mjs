import { Comment } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Comment.js';
import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

let edited = false;

function child() {
  return {
    data: {
      id: 'abc',
      title: 'title',
      createdUtc: 1,
      author: 'tester',
      subreddit: 'testsub',
      subredditId: 't5_abc',
      url: 'https://www.reddit.com/r/testsub/',
      permalink: '/r/testsub/comments/abc/',
      edited,
    },
  };
}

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
        async Hot() {
          return { data: { children: [child()], after: '' } };
        },
      };
    },
  },
};

async function read(value) {
  edited = value;
  const posts = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => reddit.getHotPosts({ subredditName: 'testsub', pageSize: 1 }).get(1),
  );
  const post = posts[0];
  console.log(
    `OK editedIn=${JSON.stringify(value)} edited=${JSON.stringify(post.edited)} typeof=${typeof post.edited} isEdited=${JSON.stringify(post.isEdited())}`,
  );
}

await read(1700000000);
await read(false);

const comment = new Comment({
  id: 'c1',
  body: 'hi',
  createdUtc: 1,
  author: 'tester',
  parentId: 't3_abc',
  linkId: 't3_abc',
  permalink: '/r/testsub/comments/abc/c1/',
  subreddit: 'testsub',
  subredditId: 't5_abc',
  edited: 1700000000,
});
console.log(
  `OK comment edited=${JSON.stringify(comment.edited)} typeof=${typeof comment.edited} isEdited=${JSON.stringify(comment.isEdited())}`,
);
