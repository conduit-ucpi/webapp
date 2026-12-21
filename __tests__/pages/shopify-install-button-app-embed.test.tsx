/**
 * /shopify/install-button leads with the app embed.
 *
 * The button now ships as a theme app extension (shopify/extensions/usdc-button): a merchant
 * switches it on in the theme editor and edits no theme code. That is the way the page offers
 * first; pasting a script tag stays, further along, for stores that want it.
 */
import { render, screen } from '@testing-library/react';

const query: Record<string, string> = {};
jest.mock('@/components/auth', () => ({ useAuth: () => ({ user: null, isLoading: true, isConnected: false }) }));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { supportedTokens: [{ symbol: 'USDC' }] } }) }));
jest.mock('@/components/auth/WalletChoiceCards', () => function WalletChoiceCards() {
  return null;
});
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
});
jest.mock('@/components/SEO', () => function SEO() {
  return null;
});
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/shopify/install-button', query, asPath: '/shopify/install-button' }) }));

import InstallButton from '@/pages/shopify/install-button';

const text = () => document.body.textContent || '';
beforeEach(() => { for (const k of Object.keys(query)) delete query[k]; });

it('offers the app embed first, and it is the tab that is open', () => {
  render(<InstallButton />);
  // The shared Tabs component marks its buttons with data-tab and the open one by its colour.
  const first = document.querySelector<HTMLElement>('nav [data-tab]');
  expect(first?.dataset.tab).toBe('embed');
  expect(first?.textContent).toMatch(/app embed/i);
  expect(first?.className).toContain('border-primary-500');
});

it('gives the app embed steps by the names Shopify uses, and names our embed', () => {
  render(<InstallButton />);
  const embed = document.querySelector('#app-embed-steps');
  expect(embed).not.toBeNull();
  expect(embed!.textContent).toMatch(/Online Store/);
  expect(embed!.textContent).toMatch(/Customize/);
  expect(embed!.textContent).toMatch(/App embeds/);
  expect(embed!.textContent).toContain('Pay with USDC button');
  expect(embed!.textContent).toMatch(/Save/);
});

it('no longer sells the install as a line of theme code', () => {
  render(<InstallButton />);
  expect(text()).not.toContain('One line of theme code');
  expect(text()).toContain('No theme code to edit');
});

it('links straight to the theme editor for a store that has just connected', () => {
  query.shop = 'a-shop.myshopify.com';
  query.configured = 'true';
  render(<InstallButton />);
  expect(screen.getByRole('link', { name: /open app embeds/i })).toHaveAttribute('href', 'https://a-shop.myshopify.com/admin/themes/current/editor?context=apps');
});

it('gives no theme editor link without a shop, or for a shop that is not a myshopify.com name', () => {
  render(<InstallButton />);
  expect(screen.queryByRole('link', { name: /open app embeds/i })).toBeNull();
  query.shop = 'evil.example.com/x';
  render(<InstallButton />);
  expect(screen.queryByRole('link', { name: /open app embeds/i })).toBeNull();
});
