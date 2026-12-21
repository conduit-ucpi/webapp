/**
 * A Shopify order is marked paid only for a payment our records show: funded, to the shop's wallet,
 * for Shopify's own price of the lines, and once. Until 2026-12-18 this route believed its caller:
 * anyone naming a connected shop could have a "paid" order created at any price.
 */
import handler from '@/pages/api/shopify/create-order';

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
async function post(body: Record<string, unknown>, query: Record<string, string> = {}, method: 'POST' | 'GET' = 'POST') {
  const { req, res } = createMocks({ method, query, body: body as any, headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.1.0.' + ++address } });
  await handler(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return { status: res._getStatusCode(), body: res._getData() ? JSON.parse(res._getData()) : null };
}

const fromBrowser = (over: Record<string, unknown> = {}) => ({
  shop: SHOP, orderId: 'SHOP-1', contractId: CONTRACT, productId: '789', variantId: '111', title: 'Blue T-Shirt',
  price: '39.98', quantity: 2, buyerEmail: 'buyer@example.com', transactionHash: '0x' + 'ab'.repeat(32), ...over,
});
const orderPosts = () => shopifyCalls('orderCreate');
const sentOrder = () => JSON.parse(orderPosts()[0][1].body).variables.order;

describe('no order without a payment on record', () => {
  it('a contract our records do not have creates nothing', async () => {
    payment = null;
    const answer = await post(fromBrowser());
    expect(answer.status).toBe(409);
    expect(orderPosts()).toHaveLength(0);
    expect(claimShopifyOrder).not.toHaveBeenCalled();
  });

  it('a payment that is not funded creates nothing', async () => {
    payment = { ...payment!, activatedAt: null };
    expect((await post(fromBrowser())).status).toBe(409);
    expect(orderPosts()).toHaveLength(0);
  });

  it.each(['NEVER_FUNDED', 'REFUNDED', 'ERROR', 'FAILED'])('a payment in state %s creates nothing', async (state) => {
    payment = { ...payment!, state };
    expect((await post(fromBrowser())).status).toBe(409);
    expect(orderPosts()).toHaveLength(0);
  });

  it("a payment to somebody else's wallet creates nothing", async () => {
    payment = { ...payment!, sellerWalletId: '0x2222222222222222222222222222222222222222' };
    expect((await post(fromBrowser())).status).toBe(403);
    expect(orderPosts()).toHaveLength(0);
  });

  it('a payment for less than Shopify\'s price creates nothing, whatever price the caller states', async () => {
    payment = { ...payment!, amount: 1000000.0 };
    expect((await post(fromBrowser({ price: '1.00' }))).status).toBe(409);
    expect(orderPosts()).toHaveLength(0);
  });

  it.each([
    ['a contract id that is not one', { contractId: '../../x' }],
    ['a shop that is not a Shopify shop', { shop: 'evil.example' }],
    ['no lines', { variantId: '', quantity: 1 }],
  ])('%s is refused before anything is looked up', async (_name, over) => {
    expect((await post(fromBrowser(over))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('only POST', async () => {
    expect((await post(fromBrowser(), {}, 'GET')).status).toBe(405);
  });
});

describe('the order', () => {
  it('is created with Shopify\'s lines and the amount on our record, not the caller\'s price or title', async () => {
    const answer = await post(fromBrowser({ price: '0.01', title: 'Free stuff' }));

    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({ success: true, shopifyOrderCreated: true, shopifyOrderId: 9001, shopifyOrderNumber: 1001 });
    const order = sentOrder();
    expect(order.lineItems).toEqual([{ variantId: 'gid://shopify/ProductVariant/111', quantity: 2 }]);
    expect(order.financialStatus).toBe('PAID');
    expect(order.transactions[0].amountSet.shopMoney).toEqual({ amount: '39.98', currencyCode: 'USD' });
    expect(JSON.stringify(order)).not.toContain('Free stuff');
    expect(JSON.stringify(order)).toContain(CONTRACT);
    expect(orderPosts()[0][1].headers['X-Shopify-Access-Token']).toBe('shpat_never_leaves_the_server');
  });

  it('is created from our own funded webhook, which carries the shop and lines in its address', async () => {
    payment = { ...payment!, amount: 44980000.0 };
    const answer = await post(
      { event: 'payment_funded', record_id: CONTRACT, order_id: 'SHOP-1', amount: 9999, status: 'funded' },
      { shop: SHOP, items: '111:2,222:1' }
    );

    expect(answer.status).toBe(200);
    expect(sentOrder().lineItems).toEqual([
      { variantId: 'gid://shopify/ProductVariant/111', quantity: 2 },
      { variantId: 'gid://shopify/ProductVariant/222', quantity: 1 },
    ]);
    expect(sentOrder().transactions[0].amountSet.shopMoney.amount).toBe('44.98');
  });

  it('is created once: a second call for the same payment creates nothing more', async () => {
    claimShopifyOrder.mockResolvedValue(false);
    const answer = await post(fromBrowser());
    expect(answer.status).toBe(200);
    expect(answer.body.shopifyOrderCreated).toBe(false);
    expect(orderPosts()).toHaveLength(0);
    expect(claimShopifyOrder).toHaveBeenCalledWith(CONTRACT, SHOP);
  });

  it('that Shopify refuses is reported as a failure and can be tried again', async () => {
    orderStatus = 422;
    const answer = await post(fromBrowser());
    expect(answer.status).toBe(502);
    expect(releaseShopifyOrder).toHaveBeenCalledWith(CONTRACT);
  });

  it('that Shopify answers but does not create is a failure too, and can be tried again', async () => {
    orderUserErrors = [{ field: ['order', 'lineItems'], message: 'is invalid' }];
    const answer = await post(fromBrowser());
    expect(answer.status).toBe(502);
    expect(releaseShopifyOrder).toHaveBeenCalledWith(CONTRACT);
  });

  it('carries the buyer\'s email as the order\'s contact, and asks nothing of the shop\'s customers', async () => {
    await post(fromBrowser());
    expect(sentOrder().email).toBe('buyer@example.com');
    expect(sentOrder().customer).toBeUndefined();
  });

  it('answers 503 when the payment lookup is not configured, and creates nothing', async () => {
    delete process.env.REPORT_SERVICE_URL;
    expect((await post(fromBrowser())).status).toBe(503);
    expect(orderPosts()).toHaveLength(0);
  });
});
