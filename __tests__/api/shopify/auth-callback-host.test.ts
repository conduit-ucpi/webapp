/**
 * Shopify is told to send the merchant back to THIS API, not to the site.
 *
 * The callback is an API route. Since the site became static (September 2026) it exists only on
 * the API's host, but the address given to Shopify was built from NEXT_PUBLIC_APP_URL, the site:
 * https://stabledrop.me/api/shopify/callback, a 404. No shop could be connected.
 */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';

const mockBegin = jest.fn();
type Config = { hostName: string; hostScheme?: string };
// On the global object: the route used to build its client at import, before a const here exists.
const seen = (): Config[] => ((globalThis as any).__shopifyConfigs ||= []);
jest.mock('@shopify/shopify-api', () => ({
  shopifyApi: (config: { hostName: string; hostScheme?: string }) => {
    ((globalThis as any).__shopifyConfigs ||= []).push(config);
    return { auth: { begin: (...args: unknown[]) => mockBegin(...args) } };
  },
  ApiVersion: { October22: '2022-10' },
}));
jest.mock('@shopify/shopify-api/adapters/node', () => ({}));
jest.mock('@/lib/server/coinbaseCdp', () => ({ fetchIdentity: async () => ({ userId: 'merchant-1' }) }));

import startConnecting from '@/pages/api/shopify/auth';

const realEnv = { ...process.env };

async function start(headers: Record<string, string>) {
  seen().length = 0;
  const { req, res } = createMocks({
    method: 'GET',
    query: { shop: 'a-real-shop.myshopify.com' },
    headers: { cookie: 'AUTH-TOKEN=a-token', ...headers },
  });
  await startConnecting(req as unknown as NextApiRequest, res as unknown as NextApiResponse);
  expect(mockBegin).toHaveBeenCalledTimes(1);
  expect(mockBegin.mock.calls[0][0]).toEqual(expect.objectContaining({ callbackPath: '/api/shopify/callback' }));
  return seen()[seen().length - 1];
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  mockBegin.mockResolvedValue('https://shopify.example/oauth');
  process.env.NEXT_PUBLIC_APP_URL = 'https://site.example';
});
afterEach(() => {
  process.env = { ...realEnv };
  jest.restoreAllMocks();
});

it('the callback is on the host this request reached, where the API is', async () => {
  const config = await start({ 'x-forwarded-host': 'api.example', 'x-forwarded-proto': 'https', host: 'webapp-prod:3000' });

  expect(config.hostName).toBe('api.example');
  expect(config.hostScheme).toBe('https');
});

it('a host that is not a plain host name is not passed on: the configured site is used', async () => {
  const config = await start({ 'x-forwarded-host': 'api.example/evil?x=', 'x-forwarded-proto': 'https' });

  expect(config.hostName).toBe('site.example');
});

it('without https in front (local development) the configured address is used as before', async () => {
  process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';

  const config = await start({ host: 'localhost:3000' });

  expect(config.hostName).toBe('localhost:3000');
});
