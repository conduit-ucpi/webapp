/**
 * @jest-environment node
 */
import { isHomePath } from '@/config/homeVariants';
import { spanishAddressOf } from '@/lib/content/addresses';

// The Spanish homepage (/es) is the same page as /, with its own top bar and footer. Layout asks
// isHomePath whether to leave the site header and footer off; answering no for /es showed both
// twice (17 Dec 2026).
describe('isHomePath: the Spanish homepage', () => {
  it('counts the Spanish homepage as the homepage', () => {
    expect(isHomePath(spanishAddressOf('/'))).toBe(true);
  });

  it('does not count other Spanish pages', () => {
    for (const p of ['/es/faq', '/es/[...slug]', '/es/pricing']) expect(isHomePath(p)).toBe(false);
  });
});
