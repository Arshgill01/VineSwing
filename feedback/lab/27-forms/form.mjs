const messages = [];
const listeners = new Set();

globalThis.addEventListener = (type, handler) => {
  if (type === 'message') listeners.add(handler);
};
globalThis.removeEventListener = (type, handler) => {
  if (type === 'message') listeners.delete(handler);
};
globalThis.parent = {
  postMessage(message) {
    messages.push(structuredClone(message));
    const id = message.id;
    for (const handler of listeners) {
      handler({ data: { type: 'devvit-message', data: { id } } });
    }
  },
};

const { showForm } = await import('/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/client/effects/show-form.js');

function effectFields() {
  const message = messages.at(-1);
  const form = message?.showForm?.form ?? message?.effect?.showForm?.form;
  const fields = form?.fields ?? [];
  return fields.map((field) => ({
    fieldId: field.fieldId,
    fieldType: field.fieldType,
    label: field.label,
    hasRequired: Object.prototype.hasOwnProperty.call(field, 'required'),
    required: field.required ?? null,
  }));
}

async function check(name, input) {
  const before = messages.length;
  try {
    const result = await showForm(input);
    console.log(`OK ${name} result=${JSON.stringify(result)} newMessage=${messages.length > before} fields=${JSON.stringify(effectFields())}`);
  } catch (error) {
    const label = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.log(`FAIL ${name} newMessage=${messages.length > before} ${label}`);
  }
}

await check('documented', {
  form: {
    fields: [
      {
        type: 'string',
        name: 'name',
        label: 'Name',
      },
    ],
  },
  data: { name: 'Default value' },
});

await check('flat-string', {
  fields: [
    {
      type: 'string',
      name: 'name',
      label: 'Name',
    },
  ],
});

await check('required-string', {
  fields: [
    {
      type: 'string',
      name: 'name',
      label: "What's your name?",
      required: true,
    },
  ],
});

await check('required-image', {
  fields: [
    {
      type: 'image',
      name: 'myImage',
      label: 'Image goes here',
      required: true,
    },
  ],
});
