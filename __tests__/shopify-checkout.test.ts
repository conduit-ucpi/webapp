/**
 * public/shopify-checkout.js, the button a Shopify theme loads. It says what was chosen (shop,
 * variant, quantity) and nothing else: the price is Shopify's, read by our server.
 */
import * as fs from 'fs';
import * as path from 'path';

const code = fs.readFileSync(path.join(__dirname, '../public/shopify-checkout.js'), 'utf8');
/** conduit-checkout.js: the shared checkout the button opens its link with. */
const shared = fs.readFileSync(path.join(__dirname, '../public/conduit-checkout.js'), 'utf8');
const SITE = 'https://stabledrop.me';

let open: jest.Mock;
let log: jest.SpyInstance;
let error: jest.SpyInstance;

const USD_SHOP = { shop: 'a-real-shop.myshopify.com', currency: { active: 'USD' } };

/** `withShared: false` is a page where conduit-checkout.js has not loaded (yet, or at all). */
function load(shopify: unknown = USD_SHOP, withShared = true) {
  delete (window as any).ConduitCheckout;
  if (withShared) new Function('window', shared)(window);
  (window as any).Shopify = shopify;
  Object.defineProperty(document, 'currentScript', { value: { src: SITE + '/shopify-checkout.js' }, configurable: true });
  new Function(code)();
}

const productForm = (inner: string) => {
  document.body.innerHTML = '<form action="/cart/add">' + inner + '<button type="submit" name="add">Add to cart</button></form>';
};
const button = () => document.querySelector<HTMLButtonElement>('.instant-usdc-button');
const opened = () => new URL(open.mock.calls[0][0]);

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  open = jest.fn(() => ({ closed: false }));
  window.open = open as unknown as typeof window.open;
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
  error = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('is plain ASCII, so it reads the same whatever charset it is served or opened with', () => {
  expect(code).toMatch(/^[\x00-\x7F]*$/);
});

it('promises no number of days: the merchant sets that', () => {
  productForm('<input type="hidden" name="id" value="111">');
  load();
  expect(document.querySelector('.instant-usdc-badge')!.textContent).not.toMatch(/\d/);
});

it('sends the shop, the variant and the quantity, and no price, title, image or return address', () => {
  productForm('<input type="hidden" name="id" value="111"><input name="quantity" value="3">');
  load();
  button()!.click();

  const url = opened();
  expect(url.origin + url.pathname).toBe(SITE + '/shopify/quick-checkout');
  expect(Object.fromEntries(url.searchParams)).toEqual({ shop: 'a-real-shop.myshopify.com', variant_id: '111', quantity: '3' });
});

it('sends the variant the buyer picked on a theme with radio buttons, not the first one', () => {
  productForm(
    '<input type="radio" name="id" value="111"><input type="radio" name="id" value="222" checked><input type="radio" name="id" value="333">'
  );
  load();
  button()!.click();
  expect(opened().searchParams.get('variant_id')).toBe('222');
});

it('sends the variant picked in a select', () => {
  productForm('<select name="id"><option value="111">S</option><option value="222" selected>M</option></select>');
  load();
  button()!.click();
  expect(opened().searchParams.get('variant_id')).toBe('222');
});

it('uses the form the button is in when a page has several products', () => {
  document.body.innerHTML =
    '<form action="/cart/add"><input type="hidden" name="id" value="111"><button type="submit">Add</button></form>' +
    '<form action="/cart/add"><input type="hidden" name="id" value="222"><button type="submit">Add</button></form>';
  load();
  document.querySelectorAll<HTMLButtonElement>('.instant-usdc-button')[1].click();
  expect(opened().searchParams.get('variant_id')).toBe('222');
});

it('opens nothing when it cannot tell which variant was picked', () => {
  productForm('');
  load();
  button()!.click();
  expect(open).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalled();
});

it('logs nothing about the product while it works', () => {
  productForm('<input type="hidden" name="id" value="111">');
  load();
  button()!.click();
  expect(log).not.toHaveBeenCalled();
});

it('shows no button on a shop that is not selling in US dollars', () => {
  productForm('<input type="hidden" name="id" value="111">');
  load({ shop: 'a-real-shop.myshopify.com', currency: { active: 'EUR' } });
  expect(button()).toBeNull();
});

it('shows no button where the page does not say which shop it is', () => {
  productForm('<input type="hidden" name="id" value="111">');
  load(null);
  expect(button()).toBeNull();
});

it('adds one button however often the page changes', async () => {
  productForm('<input type="hidden" name="id" value="111">');
  load();
  for (let i = 0; i < 20; i++) document.body.appendChild(document.createElement('div'));
  await new Promise((r) => setTimeout(r, 400));
  expect(document.querySelectorAll('.instant-usdc-button')).toHaveLength(1);
});

describe('on the cart page', () => {
  const realFetch = global.fetch;
  beforeEach(() => {
    window.history.pushState({}, '', '/cart');
    document.body.innerHTML = '<div><button name="checkout">Check out</button></div>';
  });
  afterEach(() => {
    window.history.pushState({}, '', '/');
    global.fetch = realFetch;
  });

  it('sends each line as variant and quantity, never the cart itself', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({ total_price: 4498, note: 'a private note', items: [{ variant_id: 111, quantity: 2, title: 'T' }, { variant_id: 222, quantity: 1 }] }),
    })) as unknown as typeof fetch;
    load();
    button()!.click();
    await new Promise((r) => setTimeout(r, 0));

    const url = opened();
    expect(Object.fromEntries(url.searchParams)).toEqual({ shop: 'a-real-shop.myshopify.com', type: 'cart', items: '111:2,222:1' });
    expect(url.href).not.toContain('private');
  });

  it('says so, and opens nothing, when the cart cannot be read', async () => {
    global.fetch = jest.fn(async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    load();
    button()!.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(open).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalled();
  });
});

describe('the checkout it opens is the shared one (conduit-checkout.js)', () => {
  const SITE_ORIGIN = SITE;
  const realFetch = global.fetch;
  afterEach(() => { global.fetch = realFetch; });

  const paidMessage = () =>
    window.dispatchEvent(new MessageEvent('message', { origin: SITE_ORIGIN, data: { type: 'payment_completed', data: { contractId: 'c-1', apiOrigin: 'https://api.stabledrop.me' } } }));
  const settle = () => new Promise((r) => setTimeout(r, 20));

  it('loads conduit-checkout.js from where it was loaded itself, once, when the page does not have it', () => {
    productForm('<input type="hidden" name="id" value="111">');
    load(USD_SHOP, false);
    document.body.appendChild(document.createElement('div'));

    const tags = document.querySelectorAll<HTMLScriptElement>('script#stabledrop-checkout-sdk');
    expect(tags).toHaveLength(1);
    expect(tags[0].src).toBe(SITE + '/conduit-checkout.js');
  });

  it('does not load a second copy over one the page already has', () => {
    productForm('<input type="hidden" name="id" value="111">');
    load();
    expect(document.querySelector('script#stabledrop-checkout-sdk')).toBeNull();
  });

  it("leaves the merchant's own ConduitCheckout settings alone", () => {
    productForm('<input type="hidden" name="id" value="111">');
    new Function('window', shared)(window);
    const theirs = (window as any).ConduitCheckout;
    const theirSuccess = jest.fn();
    theirs.init({ sellerAddress: '0x4f118f99a4e8bb384061bcfe081e3bbdec28482d', baseUrl: 'https://their-site.example', onSuccess: theirSuccess });
    (window as any).Shopify = USD_SHOP;
    Object.defineProperty(document, 'currentScript', { value: { src: SITE + '/shopify-checkout.js' }, configurable: true });
    new Function(code)();
    button()!.click();

    expect((window as any).ConduitCheckout).toBe(theirs);
    expect(theirs.config).toMatchObject({ sellerAddress: '0x4f118f99a4e8bb384061bcfe081e3bbdec28482d', baseUrl: 'https://their-site.example', onSuccess: theirSuccess });
    expect(theirs.currentPayment).toBeNull();
    expect(opened().origin).toBe(SITE);
  });

  it('opens it in the popup a normal checkout uses', () => {
    productForm('<input type="hidden" name="id" value="111">');
    load();
    button()!.click();
    expect(open.mock.calls[0][1]).toBe('conduit-checkout');
  });

  it('tells the buyer once the payment is funded, from the lookup and not from the message alone', async () => {
    productForm('<input type="hidden" name="id" value="111">');
    load();
    const lookup = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ count: 1, results: [{ contractid: 'c-1', sellerWalletId: '0x9', amount: 19990000, currency: 'microUSDC', state: 'OK', activatedAt: 1796680000 }] }),
    }));
    global.fetch = lookup as unknown as typeof fetch;
    button()!.click();
    paidMessage();
    await settle();

    expect((lookup.mock.calls[0] as unknown[])[0]).toBe('https://api.stabledrop.me/api/results');
    expect(document.querySelector('.instant-usdc-badge')!.textContent).toBe('Payment received');
  });

  it('does not say paid for a payment the lookup shows was never funded', async () => {
    productForm('<input type="hidden" name="id" value="111">');
    load();
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ count: 1, results: [{ contractid: 'c-1', sellerWalletId: '0x9', amount: 19990000, currency: 'microUSDC', state: 'NEVER_FUNDED', activatedAt: null }] }),
    })) as unknown as typeof fetch;
    button()!.click();
    paidMessage();
    await settle();

    expect(document.querySelector('.instant-usdc-badge')!.textContent).not.toBe('Payment received');
    expect(error).toHaveBeenCalled();
  });

  it('opens nothing itself when the shared checkout has not loaded: the buyer goes to the link in this tab', () => {
    productForm('<input type="hidden" name="id" value="111">');
    load(USD_SHOP, false);
    button()!.click();
    expect(open).not.toHaveBeenCalled();
  });
});
