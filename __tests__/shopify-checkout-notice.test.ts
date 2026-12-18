/**
 * public/shopify-checkout.js: what the buyer is TOLD on the shop's page after paying, and where
 * the button goes.
 *
 * On 18 Dec 2026 a real payment at a real shop ended in silence. The order was made, but the page
 * could not read the payment lookup (the gateway answered our own origins only), and the script's
 * only words for that were a line in the browser console. When the lookup did work, the only
 * sign was the small badge under the button changing its text.
 */
import * as fs from 'fs';
import * as path from 'path';

const code = fs.readFileSync(path.join(__dirname, '../public/shopify-checkout.js'), 'utf8');
const shared = fs.readFileSync(path.join(__dirname, '../public/conduit-checkout.js'), 'utf8');
const SITE = 'https://stabledrop.me';
const USD_SHOP = { shop: 'a-real-shop.myshopify.com', currency: { active: 'USD' } };

function load() {
  delete (window as any).ConduitCheckout;
  new Function('window', shared)(window);
  (window as any).Shopify = USD_SHOP;
  Object.defineProperty(document, 'currentScript', { value: { src: SITE + '/shopify-checkout.js' }, configurable: true });
  new Function(code)();
}

const realFetch = global.fetch;
const paidMessage = () =>
  window.dispatchEvent(new MessageEvent('message', { origin: SITE, data: { type: 'payment_completed', data: { contractId: 'c-1', apiOrigin: 'https://api.stabledrop.me' } } }));
const settle = () => new Promise((r) => setTimeout(r, 20));
const record = (over: object) => ({ contractid: 'c-1', sellerWalletId: '0x9', amount: 19990000, currency: 'microUSDC', state: 'OK', activatedAt: 1796680000, ...over });
const lookupAnswers = (result: object) =>
  (global.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ count: 1, results: [result] }) })) as unknown as typeof fetch);
const notice = () => document.querySelector<HTMLElement>('.instant-usdc-notice');
const buttons = () => document.querySelectorAll<HTMLButtonElement>('.instant-usdc-button');

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  window.open = jest.fn(() => ({ closed: false })) as unknown as typeof window.open;
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  global.fetch = realFetch;
  jest.restoreAllMocks();
});

const oneProduct = '<form action="/cart/add"><input type="hidden" name="id" value="111"><button type="submit" name="add">Add to cart</button></form>';

describe('what the buyer is told on the shop page', () => {
  it('says nothing before a payment', () => {
    document.body.innerHTML = oneProduct;
    load();
    expect(notice()).toBeNull();
  });

  it('says in plain sight that the payment was received', async () => {
    document.body.innerHTML = oneProduct;
    load();
    lookupAnswers(record({}));
    buttons()[0].click();
    paidMessage();
    await settle();

    expect(notice()).not.toBeNull();
    expect(notice()!.textContent).toMatch(/payment received/i);
    expect(notice()!.getAttribute('role')).toBe('status');
    expect(notice()!.className).toContain('instant-usdc-notice--paid');
  });

  it('says so on the page, not only in the console, when the payment cannot be confirmed', async () => {
    document.body.innerHTML = oneProduct;
    load();
    lookupAnswers(record({ state: 'NEVER_FUNDED', activatedAt: null }));
    buttons()[0].click();
    paidMessage();
    await settle();

    expect(notice()).not.toBeNull();
    expect(notice()!.textContent).toMatch(/could not confirm/i);
    expect(notice()!.textContent).toMatch(/do not pay again/i);
    expect(notice()!.getAttribute('role')).toBe('alert');
    expect(notice()!.className).toContain('instant-usdc-notice--unconfirmed');
    expect(notice()!.textContent).not.toMatch(/payment received/i);
  });

  it('shows one notice, the latest, however many times it has something to say', async () => {
    document.body.innerHTML = oneProduct;
    load();
    lookupAnswers(record({ state: 'NEVER_FUNDED', activatedAt: null }));
    buttons()[0].click();
    paidMessage();
    await settle();
    lookupAnswers(record({}));
    buttons()[0].click();
    paidMessage();
    await settle();

    expect(document.querySelectorAll('.instant-usdc-notice')).toHaveLength(1);
    expect(notice()!.textContent).toMatch(/payment received/i);
  });

  it('can be closed by the buyer', async () => {
    document.body.innerHTML = oneProduct;
    load();
    lookupAnswers(record({}));
    buttons()[0].click();
    paidMessage();
    await settle();

    notice()!.querySelector('button')!.click();
    expect(notice()).toBeNull();
  });

  it('is plain text: nothing from the payment record is put on the page as markup', async () => {
    document.body.innerHTML = oneProduct;
    load();
    lookupAnswers(record({ description: '<img src=x onerror=alert(1)>' }));
    buttons()[0].click();
    paidMessage();
    await settle();

    expect(notice()!.querySelector('img')).toBeNull();
  });
});

describe('where the button goes', () => {
  // Shopify's own themes (Dawn and its family) put TWO /cart/add forms on a product page: the
  // real one, and an "installment" form of hidden inputs for the pay-in-instalments banner.
  const dawn =
    '<form action="/cart/add" class="installment"><input type="hidden" name="id" value="111"></form>' +
    '<form action="/cart/add" class="form"><input type="hidden" name="id" value="111"><button type="submit" name="add">Add to cart</button></form>';

  it('adds one button on a theme with a second, buttonless product form', () => {
    document.body.innerHTML = dawn;
    load();
    expect(buttons()).toHaveLength(1);
    expect(document.querySelector('form.form .instant-usdc-button')).not.toBeNull();
    expect(document.querySelector('form.installment .instant-usdc-button')).toBeNull();
  });

  it('still adds a button where the only product form has no button of its own', () => {
    document.body.innerHTML = '<form action="/cart/add"><input type="hidden" name="id" value="111"></form>';
    load();
    expect(buttons()).toHaveLength(1);
  });

  it('still adds a button to each product on a page of several', () => {
    document.body.innerHTML = oneProduct + oneProduct.replace('111', '222');
    load();
    expect(buttons()).toHaveLength(2);
  });
});
