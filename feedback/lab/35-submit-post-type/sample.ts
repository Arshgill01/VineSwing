import { reddit, RichTextBuilder } from '@devvit/reddit';

async function main() {
  const post = await reddit.submitPost({
    subredditName: 'devvit',
    title: 'Hello World',
    richtext: new RichTextBuilder()
      .heading({ level: 1 }, (h) => {
        h.rawText('Hello world');
      })
      .codeBlock({}, (cb) => cb.rawText('This post was created via the Devvit API'))
      .build(),
  });
  void post;
}

void main();
