/**
 * @jest-environment node
 *
 * Shopify signs the exact bytes it sends. Checking the signature against a parsed and
 * re-serialised body refuses genuine webhooks whenever the two differ (spacing, escapes, key
 * order of numbers), so the compliance routes must read and check the raw body.
 */
import crypto from 'crypto';
import { Readable } from 'stream';
import type { NextApiRequest, NextApiResponse } from 'next';
import { readShopifyWebhook } from '@/lib/server/shopifyWebhook';
import indexHandler, { config as indexConfig } from '@/pages/api/shopify/webhooks/index';
import dataRequestHandler, { config as dataRequestConfig } from '@/pages/api/shopify/webhooks/customers-data-request';
import customersRedactHandler, { config as customersRedactConfig } from '@/pages/api/shopify/webhooks/customers-redact';
import shopRedactHandler, { config as shopRedactConfig } from '@/pages/api/shopify/webhooks/shop-redact';

const deleteMerchantSettings = jest.fn();
jest.mock('@/lib/mongodb', () => ({ deleteMerchantSettings: (...a: unknown[]) => deleteMerchantSettings(...a) }));

const SECRET = 'test-secret';
// Spacing and an escaped ampersand, as Shopify sends them: JSON.stringify(JSON.parse(RAW)) !== RAW.
const RAW = '{"shop_id": 954889, "shop_domain": "a-shop.myshopify.com", "note": "this \u0026 that"}';
const sign = (raw: string) => crypto.createHmac('sha256', SECRET).update(raw, 'utf8').digest('base64');

function request(raw: string, hmac?: string, topic?: string, method = 'POST') {
  const req = Readable.from([Buffer.from(raw, 'utf8')]) as unknown as NextApiRequest;
  req.method = method;
  req.headers = { 'content-type': 'application/json' };
  if (hmac !== undefined) req.headers['x-shopify-hmac-sha256'] = hmac;
  if (topic) req.headers['x-shopify-topic'] = topic;
  return req;
}
function response() {
  const out: { status?: number; body?: unknown } = {};
  const res = { status(c: number) { out.status = c; return res; }, json(b: unknown) { out.body = b; return res; } };
  return { res: res as unknown as NextApiResponse, out };
}

describe('Shopify webhooks are checked against the raw body', () => {
  const env = process.env.SHOPIFY_CLIENT_SECRET;
  beforeEach(() => { process.env.SHOPIFY_CLIENT_SECRET = SECRET; deleteMerchantSettings.mockReset(); jest.spyOn(console, 'log').mockImplementation(() => {}); jest.spyOn(console, 'warn').mockImplementation(() => {}); });
  afterEach(() => jest.restoreAllMocks());
  afterAll(() => { process.env.SHOPIFY_CLIENT_SECRET = env; });

  it('the sample differs from its re-serialised form, so it tells the two checks apart', () => {
    expect(JSON.stringify(JSON.parse(RAW))).not.toBe(RAW);
  });

  it('accepts a signature over the bytes as sent, and hands back the parsed body', async () => {
    const got = await readShopifyWebhook(request(RAW, sign(RAW)));
    expect(got.verified).toBe(true);
    expect(got.body.shop_domain).toBe('a-shop.myshopify.com');
  });

  it('refuses a signature over the re-serialised body, a wrong one, a missing one, and no secret', async () => {
    expect((await readShopifyWebhook(request(RAW, sign(JSON.stringify(JSON.parse(RAW)))))).verified).toBe(false);
    expect((await readShopifyWebhook(request(RAW, sign('{}')))).verified).toBe(false);
    expect((await readShopifyWebhook(request(RAW))).verified).toBe(false);
    delete process.env.SHOPIFY_CLIENT_SECRET;
    expect((await readShopifyWebhook(request(RAW, sign(RAW)))).verified).toBe(false);
  });

  it('refuses a rightly signed body that is not JSON without throwing', async () => {
    const got = await readShopifyWebhook(request('not json', sign('not json')));
    expect(got.verified).toBe(false);
  });

  it('refuses a body over the size limit', async () => {
    const big = '{"x":"' + 'a'.repeat(1024 * 1024 + 10) + '"}';
    expect((await readShopifyWebhook(request(big, sign(big)))).verified).toBe(false);
  });

  const routes = [
    ['index', indexHandler, indexConfig, 'customers/data_request'],
    ['customers-data-request', dataRequestHandler, dataRequestConfig, 'customers/data_request'],
    ['customers-redact', customersRedactHandler, customersRedactConfig, 'customers/redact'],
    ['shop-redact', shopRedactHandler, shopRedactConfig, 'shop/redact'],
  ] as const;

  it.each(routes)('%s leaves the body unparsed for the handler to read', (_n, _h, config) => {
    expect(config.api.bodyParser).toBe(false);
  });

  it.each(routes)('%s answers 200 to a genuine webhook', async (_n, handler, _c, topic) => {
    const { res, out } = response();
    await handler(request(RAW, sign(RAW), topic), res);
    expect(out.status).toBe(200);
  });

  it.each(routes)('%s answers 401 to a wrong signature', async (_n, handler, _c, topic) => {
    const { res, out } = response();
    await handler(request(RAW, sign('{}'), topic), res);
    expect(out.status).toBe(401);
    expect(deleteMerchantSettings).not.toHaveBeenCalled();
  });

  it('shop-redact removes the shop named in the verified body', async () => {
    const { res, out } = response();
    await shopRedactHandler(request(RAW, sign(RAW), 'shop/redact'), res);
    expect(out.status).toBe(200);
    expect(deleteMerchantSettings).toHaveBeenCalledWith('a-shop.myshopify.com');
  });

  it('the single compliance address removes the shop on shop/redact', async () => {
    const { res, out } = response();
    await indexHandler(request(RAW, sign(RAW), 'shop/redact'), res);
    expect(out.status).toBe(200);
    expect(deleteMerchantSettings).toHaveBeenCalledWith('a-shop.myshopify.com');
  });
});
