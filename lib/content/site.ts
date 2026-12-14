import faqEn from './site-data/faq.en.json';
import faqEs from './site-data/faq.es.json';
import footer from './site-data/footer.json';
import footerLandingEs from './site-data/footer.landing.es.json';
import homeEs from './site-data/home.es.json';
import home from './site-data/home.json';
import menuEs from './site-data/menu.es.json';
import menu from './site-data/menu.json';
import { parseSiteContent, wordsIn, SiteWords } from './siteContent';

/**
 * The site's own words as the app draws them: the homepage, the FAQ, the menu and the footers.
 *
 * They are not in this repository. They live in conduit-ucpi/site-content under site/, and
 * scripts/sync-site-content.js copies them into ./site-data/ (git-ignored) before every build,
 * dev server, type-check and test run. So a wording change is a content change: no app release.
 *
 * Unlike a landing page, which is handed to its own page as props, these are bundled: the menu
 * and footers are on every page and the FAQ picks its language in the browser.
 *
 * ⚠️ CHECKED HERE AS WELL AS IN THE TESTS. Every build prerenders pages that import this, so a
 *    file that is not exactly its shape (./siteContent.ts) stops the build, naming the file and
 *    the field. It is never repaired, skipped or shown as far as it parsed.
 */
export const site = parseSiteContent({
  'faq.en.json': faqEn,
  'faq.es.json': faqEs,
  'footer.json': footer,
  'footer.landing.es.json': footerLandingEs,
  'home.es.json': homeEs,
  'home.json': home,
  'menu.es.json': menuEs,
  'menu.json': menu,
});

/** The menu, the homepage and its footer in the language the page is in (usePageLocale). */
export const siteIn = (locale: string): SiteWords => wordsIn(site, locale);
