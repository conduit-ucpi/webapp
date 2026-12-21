/**
 * @jest-environment node
 *
 * /api/shopify/status: is this shop connected to a Stabledrop account, and has it a payout
 * wallet? The page Shopify opens inside its admin asks, so that a store installed from
 * Shopify's side is taken to connect itself, not told it is "ready" when we hold nothing for it.
 *
 * It answers two booleans and nothing else: never the wallet, the token or the owner.
 */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '@/pages/api/shopify/status';
import { ShopStoreUnavailable } from '@/lib/shopStoreUnavailable';

const getMerchantSettings = jest.fn();
jest.mock('@/lib/mongodb', () => ({ getMerchantSettings: (...a: unknown[]) => getMerchantSettings(...a) }));

async function ask(query: Record<string, string>, method = 'GET') {
  const { req, res } = createMocks({ method: method as 'GET', query });
  await handler(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return { status: res._getStatusCode(), body: res._getData() ? JSON.parse(res._getData()) : null };
}
const SHOP = 'a-shop.myshopify.com';
beforeEach(() => { getMerchantSettings.mockReset(); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

it('a shop we hold nothing for is not connected', async () => {
  getMerchantSettings.mockResolvedValue(null);
  expect(await ask({ shop: SHOP })).toEqual({ status: 200, body: { connected: false, configured: false } });
});

it('a shop with a token and an owner but no wallet is connected, not configured', async () => {
  getMerchantSettings.mockResolvedValue({ shop: SHOP, walletAddress: '', payoutDelayDays: 14, accessToken: 't', ownerUserId: 'u1' });
  expect((await ask({ shop: SHOP })).body).toEqual({ connected: true, configured: false });
});

it('a shop with a token, an owner and a wallet is connected and configured', async () => {
  getMerchantSettings.mockResolvedValue({ shop: SHOP, walletAddress: '0xabc', payoutDelayDays: 14, accessToken: 't', ownerUserId: 'u1' });
  expect((await ask({ shop: SHOP })).body).toEqual({ connected: true, configured: true });
});

it.each([
  ['no token', { walletAddress: '0xabc', ownerUserId: 'u1' }],
  ['no owner', { walletAddress: '0xabc', accessToken: 't' }],
])('a record with %s is not connected: it has to be connected again', async (_n, record) => {
  getMerchantSettings.mockResolvedValue({ shop: SHOP, payoutDelayDays: 14, ...record });
  expect((await ask({ shop: SHOP })).body).toEqual({ connected: false, configured: false });
});

it('gives away nothing but the two answers', async () => {
  getMerchantSettings.mockResolvedValue({ shop: SHOP, walletAddress: '0xabc', payoutDelayDays: 14, accessToken: 'secret-token', ownerUserId: 'owner-1' });
  const { body } = await ask({ shop: SHOP });
  expect(Object.keys(body).sort()).toEqual(['configured', 'connected']);
});

it('refuses anything that is not a myshopify.com shop, without looking it up', async () => {
  for (const shop of ['', 'example.com', 'a-shop.myshopify.com.evil.com', 'a shop']) {
    expect((await ask({ shop })).status).toBe(400);
  }
  expect(getMerchantSettings).not.toHaveBeenCalled();
});

it('answers 405 to anything but GET', async () => {
  expect((await ask({ shop: SHOP }, 'POST')).status).toBe(405);
});

it('answers 503 when the shop store is unavailable, not "not connected"', async () => {
  getMerchantSettings.mockRejectedValue(new ShopStoreUnavailable('down'));
  expect((await ask({ shop: SHOP })).status).toBe(503);
});
