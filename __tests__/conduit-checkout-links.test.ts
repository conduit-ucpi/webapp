/**
 * conduit-checkout.js opening a link our server priced (the Shopify button's use of it).
 *
 * A merchant's own checkout says the amount and the seller, and the browser checks the payment
 * against them. A priced link says neither: our server set the amount and creates the order only
 * for a payment it has checked itself, so here the browser checks one thing, that the payment is
 * funded, and tells the buyer.
 */
import * as fs from 'fs';
import * as path from 'path';

const code = fs.readFileSync(path.join(__dirname, '../public/conduit-checkout.js'), 'utf8');

const SITE = 'https://stabledrop.me';
const API = 'https://api.stabledrop.me';
const LINK = SITE + '/shopify/quick-checkout?shop=a-real-shop.myshopify.com&variant_id=111&quantity=2';
const PAGE = 'https://a-real-shop.myshopify.com/products/shirt';
const MERCHANT_WALLET = '0x4f118f99a4e8bb384061bcfe081e3bbdec28482d';

type Listener = (event: { origin: string; data: unknown }) => Promise<void> | void;

let win: any;
let listeners: Listener[];
let fetchMock: jest.Mock;
let alertMock: jest.Mock;
let onSuccess: jest.Mock;
let onError: jest.Mock;
let onCancel: jest.Mock;
const realFetch = global.fetch;

const record = (over: Record<string, unknown> = {}) => ({
  contractid: 'c-1', chainAddress: '0xescrow', sellerWalletId: '0x9999999999999999999999999999999999999999',
  amount: 39980000, currency: 'microUSDC', description: 'Order', state: 'OK', activatedAt: 1796680000, maturity: 1797000000, ...over,
});
const answerLookup = (result: Record<string, unknown>) =>
  fetchMock.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ count: 1, results: [result] }) }));
const post = (data: unknown, origin = SITE) => Promise.all(listeners.slice().map((l) => l({ origin, data })));
const paid = { type: 'payment_completed', data: { contractId: 'c-1', apiOrigin: API } };
const links = (over: Record<string, unknown> = {}) => win.ConduitCheckout.forLinks({ baseUrl: SITE + '/', onSuccess, onError, onCancel, ...over });

beforeEach(() => {
  listeners = [];
  win = {
    location: { href: PAGE },
    screen: { width: 1920, height: 1080 },
    popup: { closed: false, close: jest.fn() },
    open: jest.fn(() => win.popup),
    addEventListener: jest.fn((type: string, fn: Listener) => { if (type === 'message') listeners.push(fn); }),
    removeEventListener: jest.fn((type: string, fn: Listener) => {
      const at = listeners.indexOf(fn);
      if (type === 'message' && at >= 0) listeners.splice(at, 1);
    }),
  };
  new Function('window', code)(win);
  fetchMock = jest.fn();
  global.fetch = fetchMock as unknown as typeof fetch;
  alertMock = jest.fn();
  (global as any).alert = alertMock;
  onSuccess = jest.fn();
  onError = jest.fn();
  onCancel = jest.fn();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  answerLookup(record());
});
afterEach(() => {
  win.popup && (win.popup.closed = true);
  global.fetch = realFetch;
  jest.restoreAllMocks();
});

describe('forLinks()', () => {
  it('needs to know which site the links are on', () => {
    expect(() => win.ConduitCheckout.forLinks({})).toThrow('ConduitCheckout: baseUrl is required');
  });

  it("is a checkout of its own: the merchant's settings and its settings never touch", () => {
    const merchantSuccess = jest.fn();
    win.ConduitCheckout.init({ sellerAddress: MERCHANT_WALLET, baseUrl: 'https://their-deployment.example', onSuccess: merchantSuccess, mode: 'redirect' });
    const own = links();

    expect(own).not.toBe(win.ConduitCheckout);
    expect(own.config.baseUrl).toBe(SITE);
    expect(own.config.sellerAddress).toBeNull();
    expect(own.config.mode).toBe('popup');
    expect(own.config.onSuccess).toBe(onSuccess);
    expect(win.ConduitCheckout.config).toMatchObject({
      sellerAddress: MERCHANT_WALLET, baseUrl: 'https://their-deployment.example', onSuccess: merchantSuccess, mode: 'redirect',
    });
  });

  it('cannot be given a seller, and cannot open() a payment the browser prices', () => {
    const own = links({ sellerAddress: MERCHANT_WALLET });
    expect(own.config.sellerAddress).toBeNull();
    expect(() => own.open({ amount: '1', description: 'x' })).toThrow('ConduitCheckout: Please call init() first');
  });

  it('leaves a merchant who never calls it exactly as before', () => {
    expect(win.ConduitCheckout.config.sellerAddress).toBeNull();
    expect(win.ConduitCheckout.config.baseUrl).toBeNull();
    expect(win.ConduitCheckout.config.mode).toBe('popup');
    expect(win.ConduitCheckout.config.verifyPayment).toBe(true);
  });
});

describe('openLink()', () => {
  it('opens the link as it is, in the same popup a normal checkout uses, and listens', () => {
    links().openLink(LINK);

    expect(win.open).toHaveBeenCalledWith(
      LINK,
      'conduit-checkout',
      'width=500,height=700,left=710,top=190,toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes'
    );
    expect(listeners).toHaveLength(1);
  });

  it('only opens a link on its own site', () => {
    expect(() => links().openLink('https://evil.example/shopify/quick-checkout?shop=x')).toThrow('ConduitCheckout: the link is not on');
    expect(() => links().openLink('not a url')).toThrow();
    expect(win.open).not.toHaveBeenCalled();
  });

  it('on the merchant\'s own checkout, needs init() first', () => {
    expect(() => win.ConduitCheckout.openLink(LINK)).toThrow('ConduitCheckout: Please call init() first');
  });

  it('can go to the link in this tab when the popup is blocked, instead of asking for popups', () => {
    win.popup = null;
    links().openLink(LINK, { ifBlocked: 'redirect' });

    expect(alertMock).not.toHaveBeenCalled();
    expect(win.location.href).toBe(LINK);
    expect(listeners).toHaveLength(0);
  });

  it('asks for popups when blocked and not told otherwise, as a normal checkout does', () => {
    win.popup = null;
    links().openLink(LINK);
    expect(alertMock).toHaveBeenCalledWith('Please allow popups for this website to complete payment.');
    expect(win.location.href).toBe(PAGE);
  });
});

describe('when the payment page says a priced link is paid', () => {
  it('checks it is funded, whoever the seller and whatever the amount, and calls onSuccess', async () => {
    links().openLink(LINK);
    await post(paid);

    expect(fetchMock.mock.calls[0][0]).toBe(API + '/api/results');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).contractid).toBe('c-1');
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSuccess.mock.calls[0][0]).toMatchObject({ contractId: 'c-1', amount: 39.98, currencySymbol: 'USDC', verified: true });
    expect(onError).not.toHaveBeenCalled();
    expect(listeners).toHaveLength(0);
  });

  it('calls onError for a payment that was never funded', async () => {
    answerLookup(record({ state: 'NEVER_FUNDED', activatedAt: null }));
    links().openLink(LINK);
    await post(paid);
    expect(onError).toHaveBeenCalledWith('Payment verification failed: Contract was never funded or encountered an error');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('ignores a message from any other origin, and passes on a cancellation', async () => {
    links().openLink(LINK);
    await post(paid, 'https://evil.example');
    expect(fetchMock).not.toHaveBeenCalled();

    await post({ type: 'payment_cancelled' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(listeners).toHaveLength(0);
  });
});

it("a merchant's own open() still checks the seller after a priced link has been used on the page", async () => {
  const merchantSuccess = jest.fn();
  const merchantError = jest.fn();
  links().openLink(LINK);
  await post({ type: 'payment_cancelled' });

  win.ConduitCheckout.init({ sellerAddress: MERCHANT_WALLET, baseUrl: SITE, onSuccess: merchantSuccess, onError: merchantError });
  win.ConduitCheckout.open({ amount: '39.98', description: 'Order' });
  await post(paid);

  expect(merchantError).toHaveBeenCalledWith('Security violation: Seller address mismatch');
  expect(merchantSuccess).not.toHaveBeenCalled();
});
