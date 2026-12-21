/**
 * public/shopify-checkout.js loaded twice on one page.
 *
 * A shop that switches on the app embed (shopify/extensions/usdc-button) while the script tag
 * pasted into theme.liquid is still there gets the script twice. The second copy must stand
 * down, or every payment is looked up, and announced, twice.
 */
import * as fs from 'fs';
import * as path from 'path';

const code = fs.readFileSync(path.join(__dirname, '../public/shopify-checkout.js'), 'utf8');
const shared = fs.readFileSync(path.join(__dirname, '../public/conduit-checkout.js'), 'utf8');
const SITE = 'https://stabledrop.me';

function load() {
  Object.defineProperty(document, 'currentScript', { value: { src: SITE + '/shopify-checkout.js' }, configurable: true });
  new Function(code)();
}
const settle = () => new Promise((r) => setTimeout(r, 20));
const realFetch = global.fetch;

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '<form action="/cart/add"><input type="hidden" name="id" value="111"><button type="submit" name="add">Add to cart</button></form>';
  delete (window as any).ConduitCheckout;
  new Function('window', shared)(window);
  (window as any).Shopify = { shop: 'a-real-shop.myshopify.com', currency: { active: 'USD' } };
  window.open = jest.fn(() => ({ closed: false })) as unknown as typeof window.open;
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { global.fetch = realFetch; jest.restoreAllMocks(); });

it('adds one button and looks a payment up once when the script is on the page twice', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ count: 1, results: [{ contractid: 'c-1', sellerWalletId: '0x9', amount: 19990000, currency: 'microUSDC', state: 'OK', activatedAt: 1796680000 }] }) })) as unknown as typeof fetch;
  load();
  load();
  expect(document.querySelectorAll('.instant-usdc-button')).toHaveLength(1);
  document.querySelector<HTMLButtonElement>('.instant-usdc-button')!.click();
  expect(window.open).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new MessageEvent('message', { origin: SITE, data: { type: 'payment_completed', data: { contractId: 'c-1', apiOrigin: 'https://api.stabledrop.me' } } }));
  await settle();
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(document.querySelectorAll('.instant-usdc-notice')).toHaveLength(1);
});

it('a fresh page (new document head) starts the script again', () => {
  load();
  document.head.innerHTML = '';
  document.body.innerHTML = '<form action="/cart/add"><input type="hidden" name="id" value="222"><button type="submit" name="add">Add to cart</button></form>';
  load();
  expect(document.querySelectorAll('.instant-usdc-button')).toHaveLength(1);
});
