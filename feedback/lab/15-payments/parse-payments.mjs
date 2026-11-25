import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAppConfig, parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { validateProductsJSON } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/productsSchemaJSONValidator.js';

process.chdir(dirname(fileURLToPath(import.meta.url)));

const literalSample = `{
  "payments": {
    "productsFile": "./products.json",
    // optionally define products here: "products": [...] instead
    "endpoints": {
      "fulfillOrder": "/internal/payments/fulfill",
      "refundOrder": "/internal/payments/refund"
    }
  }
}`;

const documentedProduct = {
  sku: 'god_mode',
  displayName: 'God mode',
  description: 'God mode gives you superpowers (in theory)',
  price: 25,
  images: { icon: 'products/extra_life_icon.png' },
  metadata: { category: 'powerup' },
  accountingType: 'CONSUMABLE',
};

function wrap(payments) {
  return { name: 'breaklab-cfg', server: {}, payments };
}

function endpoints() {
  return {
    fulfillOrder: '/internal/payments/fulfill',
    refundOrder: '/internal/payments/refund',
  };
}

function product(overrides) {
  return { ...documentedProduct, ...overrides };
}

function failText(error) {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause;
  let extra = '';
  if (Array.isArray(cause)) {
    extra = cause.map((item) => item.stack ?? item.message ?? JSON.stringify(item)).join(' | ');
  } else if (cause) {
    extra = cause instanceof Error ? cause.message : String(cause);
  }
  return extra ? `${error.message} :: ${extra}` : error.message;
}

function check(name, fn) {
  try {
    const value = fn();
    const summary = value?.payments
      ? `products=${value.payments.products.length} skus=${value.payments.products.map((item) => item.sku).join(',')}`
      : Array.isArray(value)
        ? `products=${value.length}`
        : 'ok';
    console.log(`OK ${name} ${summary}`);
  } catch (error) {
    console.log(`FAIL ${name} ${failText(error).replaceAll('\n', ' ')}`);
  }
}

check('literal-devvit-json-with-comment', () => parseAppConfig(literalSample));

check('products-file-example', () => parseAppConfigJson(wrap({
  productsFile: './products.json',
  endpoints: endpoints(),
})));

check('inline-example', () => parseAppConfigJson(wrap({
  products: [documentedProduct],
  endpoints: endpoints(),
})));

check('validate-products-file-shape', () => validateProductsJSON({
  $schema: 'https://developers.reddit.com/schema/products.json',
  products: [documentedProduct],
}));

check('description-150', () => parseAppConfigJson(wrap({
  products: [product({ description: 'a'.repeat(150) })],
  endpoints: endpoints(),
})));

check('description-250', () => parseAppConfigJson(wrap({
  products: [product({ description: 'a'.repeat(250) })],
  endpoints: endpoints(),
})));

check('description-251', () => parseAppConfigJson(wrap({
  products: [product({ description: 'a'.repeat(251) })],
  endpoints: endpoints(),
})));

check('display-name-49', () => parseAppConfigJson(wrap({
  products: [product({ displayName: 'a'.repeat(49) })],
  endpoints: endpoints(),
})));

check('display-name-50', () => parseAppConfigJson(wrap({
  products: [product({ displayName: 'a'.repeat(50) })],
  endpoints: endpoints(),
})));

check('display-name-51', () => parseAppConfigJson(wrap({
  products: [product({ displayName: 'a'.repeat(51) })],
  endpoints: endpoints(),
})));

check('metadata-devvit-prefix', () => parseAppConfigJson(wrap({
  products: [product({ metadata: { 'devvit-flag': 'yes' } })],
  endpoints: endpoints(),
})));

check('metadata-key-31', () => parseAppConfigJson(wrap({
  products: [product({ metadata: { ['a'.repeat(31)]: 'ok' } })],
  endpoints: endpoints(),
})));

check('metadata-value-31', () => parseAppConfigJson(wrap({
  products: [product({ metadata: { category: 'a'.repeat(31) } })],
  endpoints: endpoints(),
})));

check('metadata-space', () => parseAppConfigJson(wrap({
  products: [product({ metadata: { 'not alphanumeric': 'ok' } })],
  endpoints: endpoints(),
})));

check('metadata-11-keys', () => {
  const metadata = {};
  for (let index = 0; index < 11; index += 1) metadata[`k${index}`] = 'v';
  return parseAppConfigJson(wrap({
    products: [product({ metadata })],
    endpoints: endpoints(),
  }));
});

check('duplicate-sku', () => parseAppConfigJson(wrap({
  products: [documentedProduct, { ...documentedProduct }],
  endpoints: endpoints(),
})));

check('missing-description', () => {
  const { description, ...withoutDescription } = documentedProduct;
  return parseAppConfigJson(wrap({
    products: [withoutDescription],
    endpoints: endpoints(),
  }));
});

check('table-image-not-images', () => {
  const { images, ...withoutImages } = documentedProduct;
  return parseAppConfigJson(wrap({
    products: [{ ...withoutImages, image: { icon: 'products/extra_life_icon.png' } }],
    endpoints: endpoints(),
  }));
});

check('jpg-icon', () => parseAppConfigJson(wrap({
  products: [product({ images: { icon: 'products/extra_life_icon.jpg' } })],
  endpoints: endpoints(),
})));

check('price-10', () => parseAppConfigJson(wrap({
  products: [product({ price: 10 })],
  endpoints: endpoints(),
})));

check('price-5', () => parseAppConfigJson(wrap({
  products: [product({ price: 5 })],
  endpoints: endpoints(),
})));

check('price-2501', () => parseAppConfigJson(wrap({
  products: [product({ price: 2501 })],
  endpoints: endpoints(),
})));
