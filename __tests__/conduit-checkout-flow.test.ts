/**
 * conduit-checkout.js, end to end, as a merchant's page uses it: init, open, the checkout page's
 * messages, the lookup, the callbacks.
 *
 * These pin down what a normal checkout does. They were written against the file as it stood
 * before the Shopify button began sharing it (18 Dec 2026), passed there unchanged, and must go on
 * passing: every merchant with the script tag runs this code.
 */
import * as fs from 'fs';
import * as path from 'path';

const code = fs.readFileSync(path.join(__dirname, '../public/conduit-checkout.js'), 'utf8');

const SITE = 'https://stabledrop.me';
const API = 'https://api.stabledrop.me';
const SELLER = '0x4f118f99a4e8bb384061bcfe081e3bbdec28482d';
const PAGE = 'https://merchant.example.com/product/1';
const NOW = 1796680000;

type Listener = (event: { origin: string; data: unknown }) => Promise<void> | void;

function fakeWindow() {
  const listeners: Listener[] = [];
  const win: any = {
    location: { href: PAGE },
    screen: { width: 1920, height: 1080 },
    popup: { closed: false, close: jest.fn() } as { closed: boolean; close: jest.Mock } | null,
    open: jest.fn((..._args: unknown[]) => win.popup),
    addEventListener: jest.fn((type: string, fn: Listener) => { if (type === 'message') listeners.push(fn); }),
    removeEventListener: jest.fn((type: string, fn: Listener) => {
      const at = listeners.indexOf(fn);
      if (type === 'message' && at >= 0) listeners.splice(at, 1);
    }),
    listeners,
    crypto: undefined,
    ConduitCheckout: undefined as any,
  };
  return win;
}

let win: ReturnType<typeof fakeWindow>;
let sdk: any;
let fetchMock: jest.Mock;
let alertMock: jest.Mock;
let onSuccess: jest.Mock;
let onError: jest.Mock;
let onCancel: jest.Mock;
const realFetch = global.fetch;

const record = (over: Record<string, unknown> = {}) => ({
  contractid: 'c-1',
  chainAddress: '0xescrow',
  sellerWalletId: SELLER.toUpperCase().replace('0X', '0x'),
  amount: 50000000,
  currency: 'microUSDC',
  description: 'Premium Plan',
  state: 'OK',
  activatedAt: NOW,
  maturity: NOW + 7 * 86400,
  ...over,
});

function answerLookup(result: Record<string, unknown> | null) {
  fetchMock.mockImplementation(async (url: string) => {
    if (String(url).endsWith('/api/results')) {
      return { ok: true, status: 200, json: async () => (result ? { count: 1, results: [result] } : { count: 0, results: [] }) };
    }
    return { ok: true, status: 200, statusText: 'OK', json: async () => ({}) };
  });
}

/** A message as the checkout page posts it to its opener. */
async function post(data: unknown, origin = SITE) {
  await Promise.all(win.listeners.slice().map((listener: Listener) => listener({ origin, data })));
}

const paid = (over: Record<string, unknown> = {}) => ({ type: 'payment_completed', data: { contractId: 'c-1', apiOrigin: API, ...over } });

function init(options: Record<string, unknown> = {}) {
  sdk.init({ sellerAddress: SELLER, baseUrl: SITE + '/', onSuccess, onError, onCancel, ...options });
}

beforeEach(() => {
  win = fakeWindow();
  new Function('window', code)(win);
  sdk = win.ConduitCheckout;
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
  jest.spyOn(Date, 'now').mockReturnValue(NOW * 1000);
  answerLookup(record());
});
afterEach(() => {
  win.popup && (win.popup.closed = true);
  global.fetch = realFetch;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('open(): the address the buyer is sent to', () => {
  it('is /contract-create on the site, with these parameters in this order', () => {
    init({ webhookUrl: 'https://merchant.example.com/hook' });
    sdk.open({ amount: '50.00', description: 'Premium Plan', orderId: 'A-1', email: 'buyer@example.com' });

    const url = new URL(win.open.mock.calls[0][0] as string);
    expect(url.origin + url.pathname).toBe(SITE + '/contract-create');
    expect(Array.from(url.searchParams.entries())).toEqual([
      ['seller', SELLER],
      ['amount', '50.00'],
      ['description', 'Premium Plan'],
      ['tokenSymbol', 'USDC'],
      ['order_id', 'A-1'],
      ['email', 'buyer@example.com'],
      ['webhook_url', 'https://merchant.example.com/hook'],
      ['epoch_expiry', String(NOW + 7 * 86400)],
      ['return', PAGE],
    ]);
  });

  it('carries the brand, a given payout date and metadata when the merchant sets them', () => {
    init({ brand: 'escrow-me', tokenSymbol: 'USDT' });
    sdk.open({ amount: 12, description: 'Thing', expiryTimestamp: NOW + 100, metadata: { sku: 'x' } });

    const params = new URL(win.open.mock.calls[0][0] as string).searchParams;
    expect(Array.from(params.keys())).toEqual(['seller', 'amount', 'description', 'tokenSymbol', 'b', 'epoch_expiry', 'return', 'metadata']);
    expect(params.get('amount')).toBe('12');
    expect(params.get('tokenSymbol')).toBe('USDT');
    expect(params.get('b')).toBe('escrow-me');
    expect(params.get('epoch_expiry')).toBe(String(NOW + 100));
    expect(params.get('metadata')).toBe('{"sku":"x"}');
  });

  it('opens in a centred popup named conduit-checkout, and listens for the page', () => {
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });

    expect(win.open).toHaveBeenCalledTimes(1);
    expect(win.open.mock.calls[0][1]).toBe('conduit-checkout');
    expect(win.open.mock.calls[0][2]).toBe(
      'width=500,height=700,left=710,top=190,toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes'
    );
    expect(win.listeners).toHaveLength(1);
    expect(win.location.href).toBe(PAGE);
  });

  it('asks for popups to be allowed when the popup is blocked, and goes nowhere', () => {
    win.popup = null;
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });

    expect(alertMock).toHaveBeenCalledWith('Please allow popups for this website to complete payment.');
    expect(win.listeners).toHaveLength(0);
    expect(win.location.href).toBe(PAGE);
  });

  it('in redirect mode sends this page there, and opens no popup', () => {
    init({ mode: 'redirect' });
    sdk.open({ amount: '50.00', description: 'Premium Plan' });

    expect(win.open).not.toHaveBeenCalled();
    expect(win.location.href).toContain(SITE + '/contract-create?seller=' + SELLER);
    expect(win.listeners).toHaveLength(0);
  });

  it('refuses an unknown mode, a call before init, and a payment with no amount or description', () => {
    expect(() => sdk.open({ amount: '1', description: 'x' })).toThrow('ConduitCheckout: Please call init() first');
    init();
    expect(() => sdk.open({ description: 'x' })).toThrow('ConduitCheckout: amount is required');
    expect(() => sdk.open({ amount: '1' })).toThrow('ConduitCheckout: description is required');
    sdk.config.mode = 'iframe';
    expect(() => sdk.open({ amount: '1', description: 'x' })).toThrow('ConduitCheckout: Invalid mode. Use "popup" or "redirect"');
    expect(win.open).not.toHaveBeenCalled();
  });
});

describe('when the checkout page says the payment is done', () => {
  beforeEach(() => {
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan', orderId: 'A-1' });
  });

  it('looks the payment up at the API the page names, then calls onSuccess with what the lookup says', async () => {
    await post(paid());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(API + '/api/results');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ contractid: 'c-1', sellerWalletId: SELLER });

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSuccess.mock.calls[0][0]).toMatchObject({
      contractId: 'c-1',
      chainAddress: '0xescrow',
      amount: 50,
      amountRaw: 50000000,
      currencySymbol: 'USDC',
      currencyRaw: 'microUSDC',
      description: 'Premium Plan',
      state: 'OK',
      expiryTimestamp: NOW + 7 * 86400,
      verified: true,
    });
    expect(onError).not.toHaveBeenCalled();
    expect(win.listeners).toHaveLength(0);
    expect(sdk.currentPayment).toBeNull();
  });

  it('looks it up on the site when the page names no API, or names something that is not an https origin', async () => {
    await post(paid({ apiOrigin: 'javascript:alert(1)' }));
    expect(fetchMock.mock.calls[0][0]).toBe(SITE + '/api/results');
  });

  it('ignores a message from any other origin', async () => {
    await post(paid(), 'https://evil.example');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(win.listeners).toHaveLength(1);
  });

  it('calls onError, not onSuccess, when the amount on record is not the amount asked for', async () => {
    answerLookup(record({ amount: 1000000 }));
    await post(paid());
    expect(onError).toHaveBeenCalledWith('Security violation: Amount mismatch');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(win.listeners).toHaveLength(1);
  });

  it('calls onError when the payment on record went to another wallet', async () => {
    answerLookup(record({ sellerWalletId: '0x2222222222222222222222222222222222222222' }));
    await post(paid());
    expect(onError).toHaveBeenCalledWith('Security violation: Seller address mismatch');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('calls onError when the token on record is not the token asked for', async () => {
    answerLookup(record({ currency: 'microUSDT' }));
    await post(paid());
    expect(onError).toHaveBeenCalledWith('Security violation: Token mismatch');
  });

  it('calls onError for a payment that was never funded', async () => {
    answerLookup(record({ state: 'NEVER_FUNDED', activatedAt: null }));
    await post(paid());
    expect(onError).toHaveBeenCalledWith('Payment verification failed: Contract was never funded or encountered an error');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('passes a payment error and a cancellation on to the merchant', async () => {
    await post({ type: 'payment_error', error: 'Wallet refused' });
    expect(onError).toHaveBeenCalledWith('Wallet refused');
    expect(win.listeners).toHaveLength(1);

    await post({ type: 'payment_cancelled' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(win.listeners).toHaveLength(0);
    expect(sdk.currentPayment).toBeNull();
  });

  it('does nothing for contract_created or a message type it does not know', async () => {
    await post({ type: 'contract_created', data: { contract_id: 'c-1' } });
    await post({ type: 'close_modal' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
    expect(win.listeners).toHaveLength(1);
  });
});

describe('merchant settings that change the flow', () => {
  it('with verifyPayment off, hands the page\'s own message to onSuccess and looks nothing up', async () => {
    init({ verifyPayment: false });
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    await post(paid({ amount: '50.00' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalledWith({ contractId: 'c-1', apiOrigin: API, amount: '50.00' });
    expect(win.listeners).toHaveLength(0);
  });

  it('sends the merchant\'s browser webhook after the lookup and before onSuccess, with the order id', async () => {
    const order: string[] = [];
    init({ webhookUrl: 'https://merchant.example.com/hook' });
    onSuccess.mockImplementation(() => order.push('onSuccess'));
    answerLookup(record());
    const lookup = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation(async (url: string, init?: unknown) => {
      order.push(String(url));
      return lookup(url, init);
    });
    sdk.open({ amount: '50.00', description: 'Premium Plan', orderId: 'A-1' });
    await post(paid());

    expect(order).toEqual([API + '/api/results', 'https://merchant.example.com/hook', 'onSuccess']);
    const sent = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(sent).toMatchObject({ contractId: 'c-1', amount: 50, verified: true, orderId: 'A-1', timestamp: NOW });
  });

  it('uses apiUrl over what the page names', async () => {
    init({ apiUrl: 'https://my-api.example/' });
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    await post(paid());
    expect(fetchMock.mock.calls[0][0]).toBe('https://my-api.example/api/results');
  });

  it('checks the payout date the merchant asked for', async () => {
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    sdk.currentPayment.expiryTimestamp = NOW + 86400;
    await post(paid());
    expect(onError).toHaveBeenCalledWith('Security violation: Payout date mismatch');
  });
});

describe('the popup', () => {
  it('stops listening once the buyer closes it', () => {
    jest.useFakeTimers();
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    expect(win.listeners).toHaveLength(1);

    win.popup!.closed = true;
    jest.advanceTimersByTime(600);

    expect(win.listeners).toHaveLength(0);
    expect(sdk.currentPayment).toBeNull();
  });

  it('is closed by close(), which also stops listening', () => {
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    sdk.close();
    expect(win.popup!.close).toHaveBeenCalledTimes(1);
    expect(win.listeners).toHaveLength(0);
  });

  it('a second open() leaves one listener, not two', () => {
    init();
    sdk.open({ amount: '50.00', description: 'Premium Plan' });
    sdk.open({ amount: '60.00', description: 'Other' });
    expect(win.listeners).toHaveLength(1);
    expect(sdk.currentPayment.amount).toBe(60);
  });
});
