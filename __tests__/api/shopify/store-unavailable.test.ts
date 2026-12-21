/**
 * What the Shopify routes answer when the shop store (MongoDB) cannot be reached in production.
 * Before 18 Dec 2026 they could not tell: the store answered from memory. Now it throws, and the
 * routes must say something a person or a retrying webhook can act on, not a bare 500.
 */
jest.mock('@/lib/server/coinbaseCdp', () => ({ fetchIdentity: jest.fn() }));

import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import { ShopStoreUnavailable } from '@/lib/shopStoreUnavailable';
import quickCheckout from '@/pages/api/shopify/quick-checkout';
import createOrder from '@/pages/api/shopify/create-order';

const getMerchantSettings = jest.fn();
jest.mock('@/lib/mongodb', () => ({
  getMerchantSettings: (...args: unknown[]) => getMerchantSettings(...args),
  claimShopifyOrder: jest.fn(),
  releaseShopifyOrder: jest.fn(),
}));

const SHOP = 'a-real-shop.myshopify.com';

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  getMerchantSettings.mockRejectedValue(new ShopStoreUnavailable('the database could not be reached'));
});
afterEach(() => jest.restoreAllMocks());

it('the checkout link says the shop cannot be looked up just now, and does not call it unconfigured', async () => {
  const { req, res } = createMocks({ method: 'GET', query: { shop: SHOP, variant_id: '111', quantity: '1' } });
  await quickCheckout(req as unknown as NextApiRequest, res as unknown as NextApiResponse);

  expect(res._getStatusCode()).toBe(503);
  expect((res as unknown as { _getRedirectUrl(): string })._getRedirectUrl()).toBe('');
  expect(JSON.parse(res._getData()).error).toMatch(/try again/i);
});

it('the order route answers 503 so the payment webhook tries again, and makes no order', async () => {
  const { req, res } = createMocks({
    method: 'POST',
    query: { shop: SHOP, items: '111:1' },
    body: { shop: SHOP, contractId: '507f1f77bcf86cd799439011', items: '111:1' },
  });
  await createOrder(req as unknown as NextApiRequest, res as unknown as NextApiResponse);

  expect(res._getStatusCode()).toBe(503);
  expect(JSON.parse(res._getData()).error).toMatch(/try again/i);
});
