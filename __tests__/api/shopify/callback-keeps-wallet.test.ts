/**
 * Connecting a shop again does not wipe its payout wallet.
 *
 * Until 21 Dec 2026 the OAuth callback saved a blank wallet every time, so a merchant who
 * reconnected (a rotated secret, a reinstall, a new token) had to set the wallet again, and
 * until they did the shop took no payments.
 *
 * The wallet is kept only for the SAME Stabledrop account. A shop connected by a different
 * account starts blank: the wallet on record is the previous owner's, and money for the new
 * owner's sales must never go there by default.
 */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';

const callback = jest.fn();
jest.mock('@shopify/shopify-api', () => ({
  shopifyApi: () => ({ auth: { callback: (...args: unknown[]) => callback(...args) } }),
  ApiVersion: { October22: '2022-10' },
}));
jest.mock('@shopify/shopify-api/adapters/node', () => ({}));

const getMerchantSettings = jest.fn();
const saveMerchantSettings = jest.fn();
jest.mock('@/lib/mongodb', () => ({
  getMerchantSettings: (...args: unknown[]) => getMerchantSettings(...args),
  saveMerchantSettings: (...args: unknown[]) => saveMerchantSettings(...args),
}));
const fetchIdentity = jest.fn();
jest.mock('@/lib/server/coinbaseCdp', () => ({ fetchIdentity: (...args: unknown[]) => fetchIdentity(...args) }));

import finishConnecting from '@/pages/api/shopify/callback';

const SHOP = 'a-real-shop.myshopify.com';
const WALLET = '0x1111111111111111111111111111111111111111';
const FIRST = new Date('2026-01-02T03:04:05Z');
const onRecord = (over: Record<string, unknown> = {}) => ({
  shop: SHOP, walletAddress: WALLET, payoutDelayDays: 7, isActive: true, createdAt: FIRST, updatedAt: FIRST, accessToken: 'shpat_old', ownerUserId: 'merchant-1', ...over,
});

async function connect() {
  const { req, res } = createMocks({ method: 'GET', query: { shop: SHOP }, headers: { cookie: 'AUTH-TOKEN=a-token' } });
  await finishConnecting(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  return { status: res._getStatusCode(), saved: saveMerchantSettings.mock.calls[0]?.[0] };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  callback.mockResolvedValue({ session: { shop: SHOP, accessToken: 'shpat_new' } });
  saveMerchantSettings.mockResolvedValue(undefined);
  fetchIdentity.mockResolvedValue({ userId: 'merchant-1' });
});
afterEach(() => jest.restoreAllMocks());

it('the same account reconnecting keeps its wallet and payout delay, and takes the new token', async () => {
  getMerchantSettings.mockResolvedValue(onRecord());
  const { saved } = await connect();
  expect(saved).toMatchObject({ shop: SHOP, ownerUserId: 'merchant-1', walletAddress: WALLET, payoutDelayDays: 7, accessToken: 'shpat_new' });
  expect(saved.createdAt).toEqual(FIRST);
});

it('a shop connected for the first time starts with no wallet', async () => {
  getMerchantSettings.mockResolvedValue(null);
  const { saved } = await connect();
  expect(saved).toMatchObject({ ownerUserId: 'merchant-1', walletAddress: '', payoutDelayDays: 14, accessToken: 'shpat_new' });
});

it('a different account connecting the shop does not inherit the previous owner\'s wallet', async () => {
  getMerchantSettings.mockResolvedValue(onRecord({ ownerUserId: 'somebody-else' }));
  const { saved } = await connect();
  expect(saved).toMatchObject({ ownerUserId: 'merchant-1', walletAddress: '', payoutDelayDays: 14 });
});

it('a record with no owner is nobody\'s: its wallet is not kept either', async () => {
  getMerchantSettings.mockResolvedValue(onRecord({ ownerUserId: undefined }));
  const { saved } = await connect();
  expect(saved.walletAddress).toBe('');
});

it('saves nothing when the record cannot be read, so a wallet is never blanked by a failed lookup', async () => {
  getMerchantSettings.mockRejectedValue(new Error('store down'));
  const { status } = await connect();
  expect(saveMerchantSettings).not.toHaveBeenCalled();
  expect(status).toBe(500);
});
