/**
 * @jest-environment node
 *
 * app/uninstalled: when a merchant removes the app, we forget the shop at once (its payout
 * wallet and its access token, which Shopify has already revoked). Before this route existed
 * the record stayed until Shopify's shop/redact arrived, two days later.
 */
import crypto from 'crypto';
import { Readable } from 'stream';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler, { config } from '@/pages/api/shopify/webhooks/app-uninstalled';

const deleteMerchantSettings = jest.fn();
jest.mock('@/lib/mongodb', () => ({ deleteMerchantSettings: (...a: unknown[]) => deleteMerchantSettings(...a) }));

const SECRET = 'test-secret';
const RAW = '{"id": 954889, "name": "A shop", "myshopify_domain": "a-shop.myshopify.com"}';
const sign = (raw: string) => crypto.createHmac('sha256', SECRET).update(raw, 'utf8').digest('base64');

function request(raw: string, hmac: string | undefined, headers: Record<string, string> = {}, method = 'POST') {
  const req = Readable.from([Buffer.from(raw, 'utf8')]) as unknown as NextApiRequest;
  req.method = method;
  req.headers = { 'content-type': 'application/json', 'x-shopify-topic': 'app/uninstalled', ...headers };
  if (hmac !== undefined) req.headers['x-shopify-hmac-sha256'] = hmac;
  return req;
}
function response() {
  const out: { status?: number } = {};
  const res = { status(c: number) { out.status = c; return res; }, json() { return res; } };
  return { res: res as unknown as NextApiResponse, out };
}

const env = process.env.SHOPIFY_CLIENT_SECRET;
beforeEach(() => { process.env.SHOPIFY_CLIENT_SECRET = SECRET; deleteMerchantSettings.mockReset(); jest.spyOn(console, 'log').mockImplementation(() => {}); jest.spyOn(console, 'warn').mockImplementation(() => {}); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());
afterAll(() => { process.env.SHOPIFY_CLIENT_SECRET = env; });

it('reads the raw body itself', () => {
  expect(config.api.bodyParser).toBe(false);
});

it('forgets the shop named in a genuine webhook', async () => {
  const { res, out } = response();
  await handler(request(RAW, sign(RAW), { 'x-shopify-shop-domain': 'a-shop.myshopify.com' }), res);
  expect(out.status).toBe(200);
  expect(deleteMerchantSettings).toHaveBeenCalledWith('a-shop.myshopify.com');
});

it('takes the shop from the signed body, not from a header anyone can set', async () => {
  const { res, out } = response();
  await handler(request(RAW, sign(RAW), { 'x-shopify-shop-domain': 'another-shop.myshopify.com' }), res);
  expect(out.status).toBe(200);
  expect(deleteMerchantSettings).toHaveBeenCalledTimes(1);
  expect(deleteMerchantSettings).toHaveBeenCalledWith('a-shop.myshopify.com');
});

it('refuses a wrong or missing signature and forgets nothing', async () => {
  for (const hmac of [sign('{}'), undefined]) {
    const { res, out } = response();
    await handler(request(RAW, hmac), res);
    expect(out.status).toBe(401);
  }
  expect(deleteMerchantSettings).not.toHaveBeenCalled();
});

it('forgets nothing when the signed body names no Shopify shop', async () => {
  const raw = '{"myshopify_domain": "not a shop"}';
  const { res, out } = response();
  await handler(request(raw, sign(raw)), res);
  expect(out.status).toBe(200);
  expect(deleteMerchantSettings).not.toHaveBeenCalled();
});

it('asks Shopify to send it again when the shop could not be forgotten', async () => {
  deleteMerchantSettings.mockRejectedValue(new Error('store down'));
  const { res, out } = response();
  await handler(request(RAW, sign(RAW)), res);
  expect(out.status).toBe(500);
});

it('answers 405 to anything but POST', async () => {
  const { res, out } = response();
  await handler(request(RAW, sign(RAW), {}, 'GET'), res);
  expect(out.status).toBe(405);
});
