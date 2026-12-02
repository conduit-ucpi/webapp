/**
 * The search landing pages are data, so the mistakes they can make are data mistakes: two pages
 * chasing the same search, a link to a page that does not exist, a file at an address the app
 * already owns, or a sentence that calls our own service escrow.
 *
 * The pages are kept in conduit-ucpi/site-content and fetched into content/ (npm run content).
 * This file is run in three places (npm run check-content): here, on every pull request to that
 * repository, and by the release's static build before it builds.
 *
 * The shape of a file, and what a link may be, is the loader's job (lib/content/landingPages.ts,
 * tested in __tests__/lib/content-landingPages.test.ts): a file that fails there never gets here.
 */
import fs from 'fs';
import path from 'path';
import { assertNoRouteCollisions, loadLandingPages } from '@/lib/content/landingPages';
import { landingStructuredData } from '@/components/landing-pages/LandingPageView';
import { faqEn } from '@/config/faq/en';

const PAGES_DIR = path.join(__dirname, '../../pages');
const LANDING_PAGES = loadLandingPages();
const LANDING_PATHS = new Set(LANDING_PAGES.map((p) => p.path));
const LINK = /\]\(([^)\s]+)\)/g;

/** The app's own page file at a path, if it has one: pages/create.tsx or pages/shopify/index.tsx. */
const routeFile = (route: string) =>
  [`${route}.tsx`, `${route}/index.tsx`].map((f) => path.join(PAGES_DIR, f)).find((f) => fs.existsSync(f));

/** Somewhere a link can lead: a landing page, or a page of the app. */
const exists = (route: string) => route === '/' || LANDING_PATHS.has(route) || Boolean(routeFile(route));

const allText = (page: (typeof LANDING_PAGES)[number]) => [
  page.seo.title, page.seo.description, page.eyebrow, page.heading, page.lead,
  ...page.sections.flatMap((s) => [s.heading, s.body, ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : [])]),
  ...page.faq.flatMap((f) => [f.q, f.a]),
  ...page.actions.map((a) => a.label),
];

const internalLinks = (page: (typeof LANDING_PAGES)[number]) => [
  ...allText(page).flatMap((text) => Array.from(text.matchAll(LINK), (m) => m[1])),
  ...page.actions.map((a) => a.href),
  ...page.breadcrumbs.map((b) => b.href),
  ...page.related,
].filter((href) => href.startsWith('/'));

it('there are pages, and none at an address the app already owns', () => {
  expect(LANDING_PAGES.length).toBeGreaterThan(0);
  expect(() => assertNoRouteCollisions(LANDING_PAGES, PAGES_DIR)).not.toThrow();
});

it('no two pages share an address, a search, a title or a description', () => {
  for (const key of ['path', 'search'] as const) {
    const values = LANDING_PAGES.map((p) => p[key]);
    expect(new Set(values).size).toBe(values.length);
  }
  for (const key of ['title', 'description'] as const) {
    const values = LANDING_PAGES.map((p) => p.seo[key]);
    expect(new Set(values).size).toBe(values.length);
  }
});

describe.each(LANDING_PAGES.map((p) => [p.path, p] as const))('%s', (_path, page) => {
  it('sits at an address the app has no page of its own at, so it is the page served there', () => {
    expect(routeFile(page.path)).toBeUndefined();
  });

  it('fits a search result: a title under 65 characters and a description under 165', () => {
    expect(page.seo.title.length).toBeLessThanOrEqual(65);
    expect(page.seo.description.length).toBeLessThanOrEqual(165);
  });

  it('never calls our own service escrow', () => {
    // Comparing with escrow is how these pages are found; claiming to be it is what we must not do.
    const claims = /\b(our|stabledrop(?:'s)?|we (?:are|offer|provide)(?: an?)?) (?:crypto |usdc |usdt |stablecoin )?escrow\b/i;
    allText(page).forEach((text) => expect(text).not.toMatch(claims));
  });

  it('says Third Voter, never arbiter or tiebreaker', () => {
    allText(page).forEach((text) => expect(text).not.toMatch(/\b(arbiter|arbitrator|tiebreaker|tie-breaker|3rd voter)\b/i));
  });

  it('makes no promise of anonymity', () => {
    allText(page).forEach((text) => expect(text).not.toMatch(/\bno kyc\b|\banonymous(ly)?\b|\btrustless\b/i));
  });

  it('links only to pages that exist, and to FAQ answers that exist', () => {
    const faqIds = new Set(faqEn.sections.flatMap((s) => s.items.map((i) => i.id)));
    internalLinks(page).forEach((href) => {
      const [route, anchor] = href.split('#');
      expect({ href, found: exists(route) }).toEqual({ href, found: true });
      if (route === '/faq' && anchor) expect({ href, found: faqIds.has(anchor) }).toEqual({ href, found: true });
    });
  });

  it('has unique anchors, a trail that ends on itself, and related pages that are landing pages', () => {
    const anchors = [...page.sections.map((s) => s.id), ...page.faq.map((f) => f.id), 'questions'];
    expect(new Set(anchors).size).toBe(anchors.length);
    expect(page.breadcrumbs[0].href).toBe('/');
    expect(page.breadcrumbs[page.breadcrumbs.length - 1].href).toBe(page.path);
    page.related.forEach((other) => {
      expect(other).not.toBe(page.path);
      expect({ other, landingPage: LANDING_PATHS.has(other) }).toEqual({ other, landingPage: true });
    });
  });

  it('tells search engines every question it answers, in plain text', () => {
    const faq = landingStructuredData(page).find((d) => d['@type'] === 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.map((q) => q.name)).toEqual(page.faq.map((f) => f.q));
    faq.mainEntity.forEach((q) => expect(q.acceptedAnswer.text).not.toMatch(/\]\(|\*\*/));
  });
});

/**
 * ⚠️ NO TWO PAGES MAY SAY THE SAME THING IN THE SAME WORDS. A set of pages that differ only in a
 *    product name is what a search engine calls doorway pages, and it can sink the whole site, not
 *    just the copies. So every pair of pages is compared: the share of one page's six-word runs
 *    that also appear in the other must stay under MAX_SHARED. A page added by copying another
 *    and swapping a noun fails here by a wide margin; a shared sentence or two about the fee does
 *    not. Raise the limit only with a reason written beside it.
 */
const MAX_SHARED = 0.12;
const RUN = 6;

function runs(page: (typeof LANDING_PAGES)[number]): Set<string> {
  const words = [
    page.lead,
    ...page.sections.flatMap((s) => [s.body, ...(s.table ? s.table.rows.flat() : [])]),
    ...page.faq.map((f) => f.a),
  ].join(' ').toLowerCase().replace(/\]\([^)]*\)/g, ' ').replace(/[^a-z0-9$%.\s]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + RUN <= words.length; i++) out.add(words.slice(i, i + RUN).join(' '));
  return out;
}

it('no two pages share more than a few sentences', () => {
  const sets = LANDING_PAGES.map((p) => [p.path, runs(p)] as const);
  const offenders: string[] = [];
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      const [a, sa] = sets[i];
      const [b, sb] = sets[j];
      let shared = 0;
      sa.forEach((run) => { if (sb.has(run)) shared++; });
      const share = shared / Math.min(sa.size, sb.size);
      if (share > MAX_SHARED) offenders.push(`${a} and ${b}: ${(share * 100).toFixed(0)}% shared`);
    }
  }
  expect(offenders).toEqual([]);
});

it('every page has enough of its own to say', () => {
  LANDING_PAGES.forEach((page) => {
    const words = [page.lead, ...page.sections.map((s) => s.body), ...page.faq.map((f) => f.a)].join(' ').split(/\s+/).length;
    expect({ page: page.path, enough: words >= 250 }).toEqual({ page: page.path, enough: true });
  });
});

/**
 * A page has one name. The menu (components/landing-test/content.ts) calls a landing page what the
 * page's own breadcrumb trail calls it, and heads a column with the name of the page the column
 * leads to, so nobody meets "Online stores" in the menu and "For merchants" on the page.
 */
describe('the site menu and the pages agree on names', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { NAV_GROUPS } = require('@/components/landing-test/content');
  const nameOf = new Map(LANDING_PAGES.map((p) => [p.path, p.breadcrumbs[p.breadcrumbs.length - 1].label]));
  const links: { label: string; href: string }[] = NAV_GROUPS.flatMap((g: { items: { label: string; href: string }[] }) => g.items);

  it('names every landing page in the menu as its breadcrumb does', () => {
    links.filter((l) => nameOf.has(l.href)).forEach((l) => {
      expect({ href: l.href, label: l.label }).toEqual({ href: l.href, label: nameOf.get(l.href) });
    });
  });

  it('gives every step of every breadcrumb trail the name of the page it leads to', () => {
    LANDING_PAGES.forEach((page) => {
      page.breadcrumbs.filter((b) => nameOf.has(b.href)).forEach((b) => {
        expect({ on: page.path, href: b.href, label: b.label }).toEqual({ on: page.path, href: b.href, label: nameOf.get(b.href) });
      });
    });
  });

  it('names no page twice in one menu', () => {
    NAV_GROUPS.forEach((g: { label: string; items: { href: string }[] }) => {
      const hrefs = g.items.map((i) => i.href);
      expect({ group: g.label, repeats: hrefs.filter((h, i) => hrefs.indexOf(h) !== i) }).toEqual({ group: g.label, repeats: [] });
    });
  });
});
