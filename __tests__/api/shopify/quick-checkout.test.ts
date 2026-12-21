/**
 * The amount a Shopify buyer is asked to pay is Shopify's price for what they chose, read by our
 * server with the merchant's token. Until 2026-12-18 it was whatever the URL said: a buyer could
 * edit price= and pay 0.
 */
import handler from '@/pages/api/shopify/quick-checkout';

// sitePage lives beside the shop-owner check, which loads the Coinbase SDK (ES modules Jest cannot parse).
jest.mock('@/lib/server/coinbaseCdp', () => ({ fetchIdentity: jest.fn() }));

import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';

const getMerchantSettings = jest.fn();
const claimShopifyOrder = jest.fn();
const releaseShopifyOrder = jest.fn();
jest.mock('@/lib/mongodb', () => ({
  getMerchantSettings: (...args: unknown[]) => getMerchantSettings(...args),
  claimShopifyOrder: (...args: unknown[]) => claimShopifyOrder(...args),
  releaseShopifyOrder: (...args: unknown[]) => releaseShopifyOrder(...args),
}));

const SHOP = 'a-real-shop.myshopify.com';
const WALLET = '0x1111111111111111111111111111111111111111';
const RESULTS = 'https://results.example';
const CONTRACT = '507f1f77bcf86cd799439011';

const merchant = (over: Record<string, unknown> = {}) => ({
  shop: SHOP,
  walletAddress: WALLET,
  payoutDelayDays: 10,
  isActive: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  accessToken: 'shpat_never_leaves_the_server',
  ownerUserId: 'owner-1',
  ...over,
});

/** What Shopify and resultservice answer. Each test changes only what it is about. */
let shopCurrency: string;
let variantPrices: Record<string, string>;
let payment: Record<string, unknown> | null;
let orderStatus: number;
/** What Shopify says is wrong with the order, when it answers 200 but creates nothing. */
let orderUserErrors: { field: string[]; message: string }[];
const fetchMock = jest.fn();
const json = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// Shopify is asked over the GraphQL Admin API: one address, the operation in the body.
function answer(url: string, init?: { method?: string; body?: string }) {
  if (url === RESULTS + '/api/results') return json(200, payment ? { count: 1, results: [payment] } : { count: 0, results: [] });
  const admin = url.match(/^https:\/\/a-real-shop\.myshopify\.com\/admin\/api\/[^/]+\/(.+)$/);
  if (!admin) throw new Error('unexpected fetch: ' + url);
  if (admin[1] !== 'graphql.json' || init?.method !== 'POST') throw new Error('unexpected Shopify call: ' + admin[1]);
  const { query, variables } = JSON.parse(init.body || '{}');
  if (/\bPriceLines\b/.test(query)) {
    const nodes = (variables.ids as string[]).map((id) => {
      const variant = id.replace('gid://shopify/ProductVariant/', '');
      return variant in variantPrices ? { id, price: variantPrices[variant] } : null;
    });
    return json(200, { data: { shop: { currencyCode: shopCurrency }, nodes } });
  }
  if (/\borderCreate\b/.test(query)) {
    if (orderStatus !== 201) return json(orderStatus, { errors: 'no' });
    return json(200, { data: { orderCreate: { userErrors: orderUserErrors, order: orderUserErrors.length ? null : { id: 'gid://shopify/Order/9001', legacyResourceId: '9001', number: 1001, name: '#1001' } } } });
  }
  throw new Error('unexpected Shopify operation');
}

/** The Shopify requests whose GraphQL document mentions `operation`. */
const shopifyCalls = (operation: string) =>
  fetchMock.mock.calls.filter(([url, init]) => String(url).endsWith('/graphql.json') && String(init?.body).includes(operation));


beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  process.env.REPORT_SERVICE_URL = RESULTS;
  process.env.SERVICE_LINK = 'https://site.example';
  shopCurrency = 'USD';
  variantPrices = { '111': '19.99', '222': '5.00' };
  payment = { contractid: CONTRACT, sellerWalletId: WALLET.toUpperCase().replace('0X', '0x'), amount: 39980000.0, currency: 'microUSDC', state: 'OK', activatedAt: 1796680000 };
  orderStatus = 201;
  orderUserErrors = [];
  getMerchantSettings.mockResolvedValue(merchant());
  claimShopifyOrder.mockResolvedValue(true);
  releaseShopifyOrder.mockResolvedValue(undefined);
  fetchMock.mockImplementation(async (url: string, init?: { method?: string; body?: string }) => answer(String(url), init));
  global.fetch = fetchMock as unknown as typeof fetch;
});
afterEach(() => jest.restoreAllMocks());

let address = 0;
async function open(query: Record<string, string>, headers: Record<string, string> = {}) {
  const { req, res } = createMocks({
    method: 'GET',
    query,
    headers: { host: 'api.site.example', 'x-forwarded-proto': 'https', 'x-forwarded-for': '10.0.0.' + ++address, ...headers },
  });
  await handler(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  const to = (res as unknown as { _getRedirectUrl(): string })._getRedirectUrl();
  return { status: res._getStatusCode(), to: to ? new URL(to) : null };
}

describe('what the buyer is asked to pay', () => {
  it('is the price Shopify gives for the variant, times the quantity, whatever the URL says', async () => {
    const { status, to } = await open({ shop: SHOP, variant_id: '111', quantity: '2', price: '0', title: 'Anything' });

    expect(status).toBe(302);
    expect(to!.origin + to!.pathname).toBe('https://site.example/contract-create');
    expect(to!.searchParams.get('amount')).toBe('39.98');
    expect(to!.searchParams.get('seller')).toBe(WALLET);
    expect(to!.searchParams.get('variant_id')).toBe('111');
    expect(to!.searchParams.get('quantity')).toBe('2');
  });

  it('asks Shopify with the token of the shop on record', async () => {
    await open({ shop: SHOP, variant_id: '111' });
    const [, init] = shopifyCalls('PriceLines')[0];
    expect(JSON.parse(init.body).variables.ids).toEqual(['gid://shopify/ProductVariant/111']);
    expect(init.headers['X-Shopify-Access-Token']).toBe('shpat_never_leaves_the_server');
  });

  it('prices a cart line by line, and ignores a total the browser sends', async () => {
    const byItems = await open({ shop: SHOP, type: 'cart', items: '111:2,222:1' });
    expect(byItems.to!.searchParams.get('amount')).toBe('44.98');

    const oldScript = await open({
      shop: SHOP,
      type: 'cart',
      cart: JSON.stringify({ total_price: 1, item_count: 3, items: [{ variant_id: 111, quantity: 2, price: 1 }, { variant_id: 222, quantity: 1 }] }),
    });
    expect(oldScript.to!.searchParams.get('amount')).toBe('44.98');
  });

  it('takes no payment for a variant Shopify does not know', async () => {
    const { status, to } = await open({ shop: SHOP, variant_id: '999', price: '5' });
    expect(status).toBe(422);
    expect(to).toBeNull();
  });

  it('takes no payment from a shop whose prices are not in US dollars', async () => {
    shopCurrency = 'EUR';
    const { status, to } = await open({ shop: SHOP, variant_id: '111' });
    expect(status).toBe(422);
    expect(to).toBeNull();
  });

  it.each(['0', '-1', 'abc', '1.5', '100000'])('refuses quantity %s', async (quantity) => {
    const { status, to } = await open({ shop: SHOP, variant_id: '111', quantity });
    expect(status).toBe(400);
    expect(to).toBeNull();
  });

  it('refuses a request that names nothing to buy', async () => {
    expect((await open({ shop: SHOP, price: '10' })).status).toBe(400);
  });
});

describe('where the buyer is sent', () => {
  it('a host that is not a Shopify shop is not looked up at all', async () => {
    const { status } = await open({ shop: 'evil.example/x?', variant_id: '111' });
    expect(status).toBe(404);
    expect(getMerchantSettings).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a shop with no payout wallet goes to the setup page on the site, not on the API host', async () => {
    getMerchantSettings.mockResolvedValue(merchant({ walletAddress: '' }));
    const { to } = await open({ shop: SHOP, variant_id: '111' });
    expect(to!.href).toBe('https://site.example/shopify/setup-required?shop=' + SHOP);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns to the shop itself, never to an address from the URL', async () => {
    const { to } = await open({ shop: SHOP, variant_id: '111', return_url: 'https://evil.example/' });
    expect(to!.searchParams.get('return')).toBe('https://' + SHOP);
    expect(to!.href).not.toContain('evil.example');
  });

  it('puts our own order route on the payment as its webhook, with the shop and the lines', async () => {
    const { to } = await open({ shop: SHOP, type: 'cart', items: '111:2,222:1' });
    const webhook = new URL(to!.searchParams.get('webhook_url')!);
    expect(webhook.origin + webhook.pathname).toBe('https://api.site.example/api/shopify/create-order');
    expect(webhook.searchParams.get('shop')).toBe(SHOP);
    expect(webhook.searchParams.get('items')).toBe('111:2,222:1');
    expect(to!.searchParams.get('order_id')).toMatch(/^SHOP-[A-Za-z0-9-]{1,59}$/);
  });

  it('holds the payment for the days the merchant set', async () => {
    const before = Math.floor(Date.now() / 1000);
    const { to } = await open({ shop: SHOP, variant_id: '111' });
    const expiry = Number(to!.searchParams.get('epoch_expiry'));
    expect(expiry).toBeGreaterThanOrEqual(before + 10 * 86400);
    expect(expiry).toBeLessThanOrEqual(before + 10 * 86400 + 5);
  });
});
