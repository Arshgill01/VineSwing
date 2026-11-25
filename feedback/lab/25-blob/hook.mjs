const mocks = {
  '@devvit/server': new URL('./mock-server.mjs', import.meta.url).href,
  '@devvit/shared-types/server/get-devvit-config.js': new URL('./mock-config.mjs', import.meta.url).href,
};

export async function resolve(specifier, context, nextResolve) {
  const url = mocks[specifier];
  if (url) {
    return { url, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
