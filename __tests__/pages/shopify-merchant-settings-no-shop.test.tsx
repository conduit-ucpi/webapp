/**
 * /shopify/merchant-settings opened without a shop, and the page inside Shopify's admin that
 * sent people there.
 *
 * On 21 Dec 2026 the "Merchant Settings" button on /shopify/embedded led to a page that said
 * "Loading..." for ever: the link carried no shop, and the page only stops loading once it has
 * fetched a shop's settings.
 */
import { render, screen } from '@testing-library/react';

const router: { query: Record<string, string>; isReady: boolean; push: jest.Mock; pathname: string } = { query: {}, isReady: true, push: jest.fn(), pathname: '/shopify/merchant-settings' };
jest.mock('next/router', () => ({ useRouter: () => router }));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('@/components/auth', () => ({ useAuth: () => ({ user: { walletAddress: '0x1' }, isLoading: false }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function WalletChoiceCards() {
  return null;
});
const apiFetch = jest.fn();
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...a: unknown[]) => apiFetch(...a), apiUrl: (p: string) => 'https://api.example' + p }));

import MerchantSettings from '@/pages/shopify/merchant-settings';
import ShopifyEmbedded from '@/pages/shopify/embedded';

beforeEach(() => {
  router.query = {};
  router.isReady = true;
  apiFetch.mockReset();
  // The embedded page asks the server about its shop; here it is connected and has a wallet.
  apiFetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ connected: true, configured: true }) });
  window.open = jest.fn() as unknown as typeof window.open;
});

describe('/shopify/merchant-settings with no shop in the address', () => {
  it('says so and points to where a store is connected, and does not sit loading', () => {
    render(<MerchantSettings />);
    expect(document.body.textContent).not.toContain('Loading...');
    expect(screen.getByRole('heading').textContent).toMatch(/which shop/i);
    expect(screen.getByRole('link', { name: /connect your store/i })).toHaveAttribute('href', '/shopify/install-button');
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('still waits while the address is not yet known', () => {
    router.isReady = false;
    render(<MerchantSettings />);
    expect(document.body.textContent).toContain('Loading...');
  });
});

describe('/shopify/embedded', () => {
  it('sends the merchant to the settings of the shop it was opened for', () => {
    router.query = { shop: 'a-shop.myshopify.com', host: 'x' };
    render(<ShopifyEmbedded />);
    expect(screen.getByRole('link', { name: 'Merchant Settings' })).toHaveAttribute('href', '/shopify/merchant-settings?shop=a-shop.myshopify.com');
    expect(screen.getByRole('link', { name: 'Setup Guide' })).toHaveAttribute('href', '/shopify/install-button?connect=a-shop.myshopify.com');
  });

  it('puts nothing but a myshopify.com name into its links', () => {
    router.query = { shop: 'evil.example.com/?x=' };
    render(<ShopifyEmbedded />);
    expect(screen.getByRole('link', { name: 'Merchant Settings' })).toHaveAttribute('href', '/shopify/merchant-settings');
    expect(screen.getByRole('link', { name: 'Setup Guide' })).toHaveAttribute('href', '/shopify/install-button');
  });

  it('describes the install as switching on the app embed, not pasting a script tag', () => {
    render(<ShopifyEmbedded />);
    expect(document.body.textContent).not.toMatch(/script tag/i);
    expect(document.body.textContent).toMatch(/app embed/i);
  });
});
