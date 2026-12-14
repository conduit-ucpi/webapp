import { buildsContentPages, loadLandingPages, loadSpanishLandingPages } from './landingPages';
import { PageAddress, spanishAddressOf } from './addresses';
import type { LandingPage } from './types';

/**
 * Which pages have a Spanish address, for getStaticProps (it reads the content files: never
 * import it into a component). The rules of the addresses themselves: lib/content/addresses.ts.
 */

/** The app's own pages that have a Spanish address: pages/es/index.tsx and pages/es/faq.tsx. */
const OWN_PAGES = ['/', '/faq'];

/** Every English address that has a Spanish one. A server build without the content has only its own. */
export function spanishAddresses(spanish: LandingPage[] = buildsContentPages() ? loadSpanishLandingPages(undefined, loadLandingPages()) : []): string[] {
  return [...OWN_PAGES, ...spanish.map((page) => page.path)];
}

/** What the English page at this address says of itself. */
export const englishAddress = (path: string): PageAddress => ({ locale: 'en', alternate: { en: path, es: spanishAddressOf(path) } });

/** What the Spanish page of this English address says of itself, with where its links can lead. */
export const spanishAddress = (path: string, spanish: string[] = spanishAddresses()): PageAddress => ({ locale: 'es', alternate: { en: path, es: spanishAddressOf(path) }, spanish });
