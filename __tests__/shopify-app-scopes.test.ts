/**
 * @jest-environment node
 *
 * The Shopify app asks for the access it uses and no more.
 *
 * What the code does with a shop's token: read the shop's currency (no scope), read variant
 * prices (read_products) and record a paid order (write_orders). Until 21 Dec 2026 the app also
 * asked for write_products, write_draft_orders and read_customers, none of which it used.
 *
 * The same list is in three places, and they have to agree: the app's settings that Shopify
 * reads (shopify/shopify.app.instantescrow.toml), and the fallback in the two OAuth routes.
 */
import * as fs from 'fs';
import * as path from 'path';

const NEEDED = ['read_products', 'write_orders'];
const read = (p: string) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const sorted = (list: string) => list.split(',').map((s) => s.trim()).sort();

it('the public app asks Shopify for exactly the scopes the code uses', () => {
  const toml = read('shopify/shopify.app.instantescrow.toml');
  const scopes = /^scopes = "([^"]*)"/m.exec(toml);
  expect(scopes).not.toBeNull();
  expect(sorted(scopes![1])).toEqual(NEEDED);
});

it.each(['pages/api/shopify/auth.ts', 'pages/api/shopify/callback.ts'])('%s falls back to the same scopes', (file) => {
  const fallback = /process\.env\.SHOPIFY_SCOPES \|\| '([^']*)'/.exec(read(file));
  expect(fallback).not.toBeNull();
  expect(sorted(fallback![1])).toEqual(NEEDED);
});

it('the install page names the permissions it really asks for', () => {
  const page = read('pages/shopify/install-button.tsx');
  expect(page).not.toMatch(/write_draft_orders|write_products|read_customers/);
  expect(page).toMatch(/write_orders/);
  expect(page).toMatch(/read_products/);
});
