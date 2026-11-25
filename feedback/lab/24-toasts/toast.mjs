const messages = [];
globalThis.parent = {
  postMessage(message) {
    messages.push(message);
  },
};

const { showToast } = await import('/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/client/effects/show-toast.js');

function lastToast() {
  const message = messages.at(-1);
  return message?.showToast?.toast ?? message?.effect?.showToast?.toast ?? null;
}

function check(name, input) {
  const before = messages.length;
  try {
    showToast(input);
    console.log(`OK ${name} ${JSON.stringify(lastToast())} newMessage=${messages.length > before}`);
  } catch (error) {
    console.log(`FAIL ${name} ${error instanceof Error ? error.name : 'unknown'}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

check('string', 'Operation completed successfully!');
check('success-object', { text: 'Data saved successfully!', appearance: 'success' });
check('processed', { text: 'Your data has been processed!', appearance: 'success' });
check('error-string', 'Something went wrong. Please try again.');
check('neutral', { text: 'Saved', appearance: 'neutral' });
check('error-appearance', { text: 'Saved', appearance: 'error' });
check('warning-appearance', { text: 'Saved', appearance: 'warning' });
