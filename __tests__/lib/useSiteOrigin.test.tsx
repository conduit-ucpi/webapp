/**
 * useSiteOrigin's first render is what the static site's HTML holds. Blank there, every snippet
 * built from it (the checkout script's src, `baseUrl`, the Shopify loader) read as a relative
 * path or an empty string to anyone who does not run the page's JavaScript.
 */
import { renderToString } from 'react-dom/server';
import { useSiteOrigin } from '@/lib/useApiOrigin';

function Show() {
  return <span>{useSiteOrigin()}</span>;
}

const saved = process.env.NEXT_PUBLIC_APP_URL;
afterEach(() => {
  process.env.NEXT_PUBLIC_APP_URL = saved;
});

it("renders the site's own address, from the build, before any script runs", () => {
  process.env.NEXT_PUBLIC_APP_URL = 'https://stabledrop.me/';
  expect(renderToString(<Show />)).toContain('>https://stabledrop.me<');
});

it('renders nothing it was not told, when the build names no site', () => {
  delete process.env.NEXT_PUBLIC_APP_URL;
  expect(renderToString(<Show />)).toBe('<span></span>');
});
