/**
 * /pay and /create are app screens, not search results: each tells search engines not to index
 * it, and the sitemap (scripts/generate-sitemap.js skips any page file that says noindex) leaves
 * them out. robots.txt must not block them, or Google could never fetch the page to see the tag.
 */
import fs from 'fs';
import path from 'path';
import { render } from '@testing-library/react';

jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
jest.mock('@conduit-ucpi/whitelabel-sdk', () => ({
  PayPage: () => <p>pay page</p>,
  CreatePage: () => <p>create page</p>,
}));

const robots = () => document.querySelector('meta[name="robots"]')?.getAttribute('content');

describe('app pages are kept out of search results', () => {
  it.each([
    ['pay', 'pay page'],
    ['create', 'create page'],
  ])('/%s says noindex and still renders its page', (route, text) => {
    const Page = require(`@/pages/${route}`).default;
    const { getByText } = render(<Page />);
    expect(robots()).toBe('noindex');
    expect(getByText(text)).toBeInTheDocument();
  });

  it('robots.txt does not block /pay or /create', () => {
    const txt = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'robots.txt'), 'utf8');
    expect(txt).not.toMatch(/^Disallow:\s*\/(pay|create)\b/m);
  });
});
