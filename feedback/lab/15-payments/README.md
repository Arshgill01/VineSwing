# 15 — Payments product schema

## Hypothesis

The payments page's `devvit.json` sample and its `products.json` example parse. A product the page calls invalid is rejected: a description of 150 characters or more, a display name of 50 characters, metadata that breaks the stated key rules, a duplicate sku, a missing description, an icon that is not a PNG, and a price that is not in the gold list.

## Steps

[`parse-payments.mjs`](parse-payments.mjs) uses CLI 0.15.6 `parseAppConfig` and `parseAppConfigJson`. [`products.json`](products.json) is the page's product example. The payments object is wrapped with `name` and `server` because those are required on a full config and the page shows only the `payments` block. Two processes. No product was created and no payment API was called.

## Expected

The published `devvit.json` sample parses. The product example parses. A description of 150 characters fails and the error names 150. A display name of 50 characters fails. A metadata key `devvit-flag`, a key or value longer than 30 characters, and a key containing a space fail. Two products with sku `god_mode` fail. A product with no description fails. The attribute table's `image.icon` parses, or the page's example field `images` is the one the table names. An icon path ending in `.jpg` fails. A price of 10 fails.

## Actual

Both processes agreed.

The published sample contains a `//` comment. `parseAppConfig` throws `cannot parse config JSON` at that comment. With the comment removed, `productsFile: "./products.json"` loads one product, sku `god_mode`. The same product inline also parses. `validateProductsJSON` accepts the example, including its `$schema` field.

The schema then accepts shapes the page says are invalid:

- A description of 150 characters and of 250 characters. The page says fewer than 150. The schema maximum is 250. 251 fails.
- A display name of 50 characters. The page says fewer than 50. 51 fails.
- Metadata key `devvit-flag`. The page says keys cannot start with `devvit-`.
- A metadata key of 31 characters, a value of 31 characters, and a key containing a space. The page says keys and values are alphanumeric or `-` and at most 30 characters.
- Two products with sku `god_mode`. The page says each sku is unique.
- A product with no `description`. The attribute table marks `image.icon` and `metadata` optional and does not mark `description` optional. The schema requires `sku`, `displayName`, `price`, and `accountingType` only.
- An icon path `products/extra_life_icon.jpg`. The page says the supported file type is `.png`. The schema only requires a string. Pixel size is not something a path can prove, so that part was not tested.

These page rules are enforced: 11 metadata keys fail, and prices 10 and 2501 fail with the gold enum. The attribute name `image` fails as an additional property. The example's `images.icon` is the name that parses.

Review of a real upload was not run. A reviewer may still reject these products.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit products schema and the payments add page. Host review was not measured.
