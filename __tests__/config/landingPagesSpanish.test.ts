/**
 * @jest-environment node
 */
/**
 * The Spanish of the landing pages: what the build SAYS about it (14 Dec 2026).
 *
 * ⚠️ NOTHING HERE FAILS FOR WHAT A SPANISH FILE SAYS OR LACKS (owner's decision, 14 Dec 2026): an
 *    editor can release the English page and bring the Spanish up afterwards. Until then that
 *    page is shown in English, and every build prints a warning per file: on GitHub as warning
 *    annotations on the run, elsewhere as plain lines. The rules themselves are
 *    reviewSpanishLandingPages (lib/content/landingPages.ts), tested with made-up pages in
 *    __tests__/lib/content-landingPagesSpanish.test.ts.
 *
 * Run by `npm run check-content`: on every pull request to conduit-ucpi/site-content, and by
 * every build that publishes. What nothing here can tell is whether the Spanish reads well.
 */
import { loadLandingPages, reviewSpanishLandingPages } from '@/lib/content/landingPages';
import { loadSiteContent } from '@/lib/content/siteFiles';
import { menuLinks } from '@/lib/content/siteContent';

const ENGLISH = loadLandingPages();
const review = reviewSpanishLandingPages(undefined, ENGLISH);

// The Spanish menu names a page as that page names itself.
const nameOf = new Map(review.pages.map((p) => [p.path, p.breadcrumbs[p.breadcrumbs.length - 1].label]));
const menu = menuLinks(loadSiteContent().es.menu)
  .filter((link) => nameOf.has(link.href) && nameOf.get(link.href) !== link.label)
  .map((link) => `site/menu.es.json: calls ${link.href} "${link.label}" where the page calls itself "${nameOf.get(link.href)}".`);
const warnings = [...review.warnings.map((line) => `pages/${line}`), ...menu];

it('reads every Spanish page without stopping the build, whatever is in it', () => {
  expect(review.pages.length).toBeLessThanOrEqual(ENGLISH.length);
  const english = new Set(ENGLISH.map((p) => p.path));
  expect(review.pages.filter((p) => !english.has(p.path))).toEqual([]);
});

it('says what is missing or wrong in the Spanish, as warnings', () => {
  // Straight to stdout: Jest indents console.warn, and GitHub reads "::warning" only at the
  // start of a line.
  const onGitHub = process.env.GITHUB_ACTIONS === 'true';
  const lines = warnings.map((line) => {
    const file = line.split(': ')[0];
    return onGitHub ? `::warning file=${file},title=Spanish::${line}` : `warning: ${line}`;
  });
  const shown = ENGLISH.length - review.pages.length;
  process.stdout.write([
    '',
    ...lines,
    warnings.length
      ? `Spanish: ${warnings.length} warning${warnings.length === 1 ? '' : 's'}; ${shown} of ${ENGLISH.length} pages will be shown in English to Spanish readers.`
      : `Spanish: all ${ENGLISH.length} pages are translated and current.`,
    '',
  ].join('\n'));
  expect(Array.isArray(warnings)).toBe(true);
});
