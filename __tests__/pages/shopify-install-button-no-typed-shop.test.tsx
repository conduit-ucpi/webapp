/**
 * /shopify/install-button never asks a merchant to type their shop's address.
 *
 * Shopify's rule (App Store requirement 2.3.1): an app is installed and started from Shopify,
 * and must not ask for a myshopify.com address by hand. The shop is known when Shopify opens
 * the app, and our own pages pass it along in the address (?connect=).
 */
import { render, screen } from '@testing-library/react';

const query: Record<string, string> = {};
let user: object | null = { walletAddress: '0x1' };
jest.mock('@/components/auth', () => ({ useAuth: () => ({ user, isLoading: false, isConnected: !!user }) }));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { supportedTokens: [{ symbol: 'USDC' }] } }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function WalletChoiceCards() {
  return <div data-testid="sign-in" />;
});
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
});
jest.mock('@/components/SEO', () => function SEO() {
  return null;
});
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/shopify/install-button', query, asPath: '/shopify/install-button' }) }));
jest.mock('@/lib/shopifyConnectLink', () => ({ connectShopLink: (shop: string) => 'https://api.example/api/shopify/auth?shop=' + shop }));

import InstallButton from '@/pages/shopify/install-button';

beforeEach(() => { for (const k of Object.keys(query)) delete query[k]; user = { walletAddress: '0x1' }; });

it('has no box to type a shop address into, whoever is looking', () => {
  for (const u of [{ walletAddress: '0x1' }, null]) {
    user = u;
    const { unmount } = render(<InstallButton />);
    expect(screen.queryByPlaceholderText(/myshopify/i)).toBeNull();
    expect(document.querySelector('input[type="text"]')).toBeNull();
    unmount();
  }
});

it('tells a merchant who arrives without a shop to install and open the app in Shopify', () => {
  render(<InstallButton />);
  const step = screen.getByRole('region', { name: /authorize store/i });
  expect(step.textContent).toMatch(/install/i);
  expect(step.textContent).toMatch(/open (it|the app) (from|in) your Shopify admin/i);
  expect(screen.queryByRole('link', { name: /^connect /i })).toBeNull();
});

it('offers one button to connect the shop the address names, once signed in', () => {
  query.connect = 'a-shop.myshopify.com';
  render(<InstallButton />);
  expect(screen.getByRole('link', { name: 'Connect a-shop.myshopify.com' })).toHaveAttribute('href', 'https://api.example/api/shopify/auth?shop=a-shop.myshopify.com');
});

it('asks for sign-in first, and offers no connect button until then', () => {
  query.connect = 'a-shop.myshopify.com';
  query.signin = 'required';
  user = null;
  render(<InstallButton />);
  expect(screen.getByTestId('sign-in')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /^connect /i })).toBeNull();
});

it('ignores a connect value that is not a myshopify.com name', () => {
  query.connect = 'evil.example.com/x';
  render(<InstallButton />);
  expect(screen.queryByRole('link', { name: /^connect /i })).toBeNull();
});
