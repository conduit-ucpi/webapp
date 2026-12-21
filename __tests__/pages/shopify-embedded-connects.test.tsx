/**
 * /shopify/embedded, the page Shopify opens inside its admin, connects the store.
 *
 * A merchant who installs from Shopify's side lands here and our server has never heard of
 * their shop: no token, no owner. Until 21 Dec 2026 the page said "installed and ready to use"
 * regardless and led to a settings page that spun for ever. Now it asks the server, and a shop
 * that is not connected is taken to connect: out of the admin frame, to /api/shopify/auth.
 */
import { render, screen, waitFor } from '@testing-library/react';

const router: { query: Record<string, string>; isReady: boolean } = { query: {}, isReady: true };
jest.mock('next/router', () => ({ useRouter: () => router }));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
const apiFetch = jest.fn();
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...a: unknown[]) => apiFetch(...a), apiUrl: (p: string) => 'https://api.example' + p }));

import ShopifyEmbedded from '@/pages/shopify/embedded';

const SHOP = 'a-shop.myshopify.com';
const CONNECT = 'https://api.example/api/shopify/auth?shop=a-shop.myshopify.com';
const answers = (status: number, body: object) => apiFetch.mockResolvedValue({ ok: status === 200, status, json: async () => body });
let open: jest.Mock;
beforeEach(() => {
  router.query = { shop: SHOP, host: 'x' };
  apiFetch.mockReset();
  open = jest.fn();
  window.open = open as unknown as typeof window.open;
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

it('asks the server about the shop it was opened for', async () => {
  answers(200, { connected: true, configured: true });
  render(<ShopifyEmbedded />);
  await waitFor(() => expect(apiFetch).toHaveBeenCalledWith('/api/shopify/status?shop=a-shop.myshopify.com'));
});

it('does not say the app is ready before it knows', () => {
  apiFetch.mockReturnValue(new Promise(() => {}));
  render(<ShopifyEmbedded />);
  expect(document.body.textContent).not.toMatch(/ready to use/i);
});

it('takes a shop that is not connected out of the frame to connect, and leaves a link in case that is blocked', async () => {
  answers(200, { connected: false, configured: false });
  render(<ShopifyEmbedded />);
  await waitFor(() => expect(open).toHaveBeenCalledWith(CONNECT, '_top'));
  expect(open).toHaveBeenCalledTimes(1);
  const link = screen.getByRole('link', { name: /connect this store/i });
  expect(link).toHaveAttribute('href', CONNECT);
  expect(link).toHaveAttribute('target', '_top');
  expect(document.body.textContent).not.toMatch(/ready to use/i);
});

it('asks a connected shop with no payout wallet to set one, and sends it nowhere by itself', async () => {
  answers(200, { connected: true, configured: false });
  render(<ShopifyEmbedded />);
  const link = await screen.findByRole('link', { name: /set your payout wallet/i });
  expect(link).toHaveAttribute('href', '/shopify/merchant-settings?shop=a-shop.myshopify.com');
  expect(link).toHaveAttribute('target', '_top');
  expect(open).not.toHaveBeenCalled();
  expect(document.body.textContent).not.toMatch(/ready to use/i);
});

it('tells a connected, configured shop it is ready, and sends it nowhere', async () => {
  answers(200, { connected: true, configured: true });
  render(<ShopifyEmbedded />);
  await waitFor(() => expect(document.body.textContent).toMatch(/ready to use/i));
  expect(open).not.toHaveBeenCalled();
});

it('says it could not check, and sends the shop nowhere, when the server cannot answer', async () => {
  answers(503, { error: 'This shop cannot be looked up just now. Try again in a few minutes.' });
  render(<ShopifyEmbedded />);
  await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/could not check/i));
  expect(open).not.toHaveBeenCalled();
  expect(document.body.textContent).not.toMatch(/ready to use/i);
});

it('asks nothing and goes nowhere for an address that names no Shopify shop', async () => {
  router.query = { shop: 'evil.example.com' };
  render(<ShopifyEmbedded />);
  await new Promise((r) => setTimeout(r, 20));
  expect(apiFetch).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});
