import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { getCustomPostRichTextFallback } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/helpers/textFallbackToRichtext.js';
import { RichTextBuilder } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/shared-types/richtext/RichTextBuilder.js';

function check(name, fn) {
  try {
    const value = fn();
    console.log(`OK ${name} ${typeof value === 'string' ? `chars=${value.length}` : JSON.stringify(value)}`);
  } catch (error) {
    console.log(`FAIL ${name} ${error instanceof Error ? error.message : String(error)}`);
  }
}

function wrap(permissions) {
  return { name: 'breaklab-cfg', server: {}, permissions };
}

check('reddit-true', () => {
  const parsed = parseAppConfigJson(wrap({ reddit: true }));
  return parsed.permissions.reddit;
});

check('as-user-submit-post', () => {
  const parsed = parseAppConfigJson(wrap({
    reddit: { enable: true, asUser: ['SUBMIT_POST'] },
  }));
  return parsed.permissions.reddit;
});

check('text-shape', () => getCustomPostRichTextFallback({
  text: 'You can read this text string on oldreddit because you used textFallback',
}));

check('markdown-shape', () => getCustomPostRichTextFallback({
  text: 'You can read this _text string with markdown_ on oldreddit because you used **textFallback**',
}));

check('richtext-shape', () => {
  const textFallbackRichtext = new RichTextBuilder()
    .heading({ level: 1 }, (h) => {
      h.rawText('Yay for text fallbacks!');
    })
    .codeBlock({}, (cb) => cb.rawText('You can read this rich text on old.reddit because you used textFallback'));
  const built = getCustomPostRichTextFallback({ richtext: textFallbackRichtext });
  return { chars: built.length, hasHeading: built.includes('Yay for text fallbacks!') };
});

check('text-40000', () => getCustomPostRichTextFallback({ text: 'a'.repeat(40000) }));
check('text-40001', () => getCustomPostRichTextFallback({ text: 'a'.repeat(40001) }));
