/**
 * Connecting a shop starts on the API, not the site.
 *
 * /api/shopify/auth is an API route. The form on /shopify/install-button and the link on
 * /shopify/setup-required sent the browser to it on the site's own host, where the static site
 * has no such route and shows its home page instead (18 Dec 2026).
 */
import React from 'react';
import { render, screen } from '@testing-library/react';

const SHOP = 'usdc-payment-test-store.myshopify.com';
const realEnv = { ...process.env };
afterEach(() => {
  process.env = { ...realEnv };
  jest.resetModules();
});

function withApiAt(base: string) {
  process.env.NEXT_PUBLIC_API_BASE_URL = base;
  let loaded: typeof import('@/lib/shopifyConnectLink');
  jest.isolateModules(() => {
    loaded = require('@/lib/shopifyConnectLink');
  });
  return loaded!;
}

it('on the static site the link is on the API host', () => {
  expect(withApiAt('https://api.example').connectShopLink(SHOP)).toBe(
    'https://api.example/api/shopify/auth?shop=usdc-payment-test-store.myshopify.com'
  );
});

it('where one server is both site and API the link stays on it', () => {
  expect(withApiAt('').connectShopLink(SHOP)).toBe('/api/shopify/auth?shop=usdc-payment-test-store.myshopify.com');
});

it('the shop is escaped', () => {
  expect(withApiAt('').connectShopLink('a b&c')).toBe('/api/shopify/auth?shop=a%20b%26c');
});

it('the setup-required page links to it', () => {
  process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.example';
  jest.doMock('next/router', () => ({ useRouter: () => ({ query: { shop: SHOP }, isReady: true }) }));
  let Page: React.ComponentType | undefined;
  jest.isolateModules(() => {
    Page = require('@/pages/shopify/setup-required').default;
  });

  const Shown = Page as React.ComponentType;
  render(<Shown />);

  const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
  expect(hrefs).toContain('https://api.example/api/shopify/auth?shop=usdc-payment-test-store.myshopify.com');
});
