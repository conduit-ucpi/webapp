/**
 * Spanish has addresses of its own, under /es (15 Dec 2026): /es/pricing beside /pricing.
 *
 * Until then Spanish was swapped in by the browser at the English address, so the HTML a search
 * engine was served was always English. A page that has both addresses is now in the language
 * of its address, each names the other (hreflang, components/SEO), and the sitemap lists both.
 * The pages that have a Spanish address are the homepage, /faq and every landing page whose
 * Spanish is fit to show (lib/content/landingPages.ts reviewSpanishLandingPages). The app's own
 * pages (/create, /pay, ...) have one address and still follow the browser.
 *
 * Nothing here reads a file: it is safe in the browser.
 */

export const SPANISH_PREFIX = '/es';

/** What a page with an address in each language tells the app about itself (pageProps.address). */
export interface PageAddress {
  /** The language of the address being shown. */
  locale: 'en' | 'es';
  /** This page's address in each language, without a trailing slash ('/' for the homepage). */
  alternate: { en: string; es: string };
  /** Every English address that has a Spanish one. Handed to Spanish pages only, to lead their links. */
  spanish?: string[];
}

/** Where the Spanish of an English address is. */
export const spanishAddressOf = (path: string): string => (path === '/' ? SPANISH_PREFIX : `${SPANISH_PREFIX}${path}`);

/**
 * Where a link on a Spanish page leads: to the Spanish page if the page it names has one,
 * otherwise where it always did. Links that leave the site, anchors and links already under
 * /es are left alone. The query and the anchor are kept.
 */
export function inSpanish(href: string, spanish: ReadonlySet<string>): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const cut = href.search(/[?#]/);
  const path = cut < 0 ? href : href.slice(0, cut);
  const rest = cut < 0 ? '' : href.slice(cut);
  const page = path.length > 1 ? path.replace(/\/$/, '') : path;
  return spanish.has(page) ? `${spanishAddressOf(page)}${rest}` : href;
}
