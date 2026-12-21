/**
 * /shopify/install-button as a merchant (or an agent reading the HTML) meets it: how to add the
 * button is in the page, the steps run in the order they are done, and it says what
 * connecting the store does and what the order looks like.
 */
import { render, screen } from '@testing-library/react';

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
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/shopify/install-button', query: {}, asPath: '/shopify/install-button' }) }));

import InstallButton from '@/pages/shopify/install-button';

const text = () => document.body.textContent || '';

// Until 21 Dec 2026 this page offered three ways to paste code into a theme, and this test held
// that all three were in the document. Shopify does not allow an app to ask merchants to edit
// theme code (App Store requirement 5.1.1): the button is an app embed, switched on in the
// theme editor, and that is the one way the page gives.
it('gives the app embed as the way to add the button, and no code to paste into a theme', () => {
  render(<InstallButton />);
  expect(document.querySelector('#app-embed-steps')).not.toBeNull();
  expect(document.querySelector('code')).toBeNull();
  expect(text()).not.toMatch(/<script|theme\.liquid|product-template\.liquid|Edit code/);
});

it('numbers the steps in the order a merchant does them: wallet, then store, then theme', () => {
  render(<InstallButton />);
  const order = ['Step 1', 'Step 2', 'Step 3'].map((s) => text().indexOf(s));
  order.forEach((i) => expect(i).toBeGreaterThanOrEqual(0));
  expect(order[0]).toBeLessThan(order[1]);
  expect(order[1]).toBeLessThan(order[2]);
  const wallet = screen.getByRole('region', { name: /wallet/i });
  expect(wallet.textContent).toContain('Step 1');
});

it('says what connecting the store does, and no longer claims no app install', () => {
  render(<InstallButton />);
  expect(text()).not.toContain('No app install required');
  expect(text()).toMatch(/permission to create orders/i);
});

it('says how the order appears and what status it ends in', () => {
  render(<InstallButton />);
  expect(text()).toMatch(/marked paid/i);
  expect(text()).toContain('usdc-payment');
});
