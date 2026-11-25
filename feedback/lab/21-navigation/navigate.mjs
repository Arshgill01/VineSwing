const messages = [];
globalThis.parent = {
  postMessage(message) {
    messages.push(message);
  },
};

const { navigateTo } = await import('/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/client/effects/navigate-to.js');

function sentUrl() {
  const message = messages.at(-1);
  return message?.navigateToUrl?.url ?? message?.effect?.navigateToUrl?.url ?? 'none';
}

function check(name, url) {
  const before = messages.length;
  try {
    navigateTo(url);
    console.log(`OK ${name} sent=${sentUrl()} newMessage=${messages.length > before}`);
  } catch (error) {
    console.log(`FAIL ${name} ${error instanceof Error ? error.name : 'unknown'}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

check('youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
check('reddit-post', 'https://www.reddit.com/r/movies/comments/tzxev3/');
check('reddit-sub', 'https://www.reddit.com/r/webdev');
check('ftp', 'ftp://example.com/file');
check('javascript', 'javascript:alert(1)');
check('http-no-host', 'http://');
check('not-a-url', 'not a url');
