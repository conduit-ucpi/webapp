/**
 * The search landing pages (config/landingPages) are data, so the mistakes they can make are data
 * mistakes: two pages chasing the same search, a link to a page that does not exist, a page listed
 * with no address to be served at, or a sentence that calls our own service escrow.
 */
import fs from 'fs';
import path from 'path';
import { LANDING_PAGES } from '@/config/landingPages';
import { landingStructuredData } from '@/components/landing-pages/LandingPageView';
import { faqEn } from '@/config/faq/en';

const PAGES_DIR = path.join(__dirname, '../../pages');
const LINK = /\]\(([^)\s]+)\)/g;

/** The route file that would serve a path: pages/pricing.tsx or pages/for/ai-agents/index.tsx. */
const routeFile = (route: string) =>
  [`${route}.tsx`, `${route}/index.tsx`].map((f) => path.join(PAGES_DIR, f)).find((f) => fs.existsSync(f));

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
  it('has a route file, so it is served and listed in the sitemap', () => {
    expect(routeFile(page.path)).toBeDefined();
    expect(fs.readFileSync(routeFile(page.path)!, 'utf8')).not.toMatch(/noindex/);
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
      expect({ href, found: route === '/' || Boolean(routeFile(route)) }).toEqual({ href, found: true });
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
      expect(LANDING_PAGES.map((p) => p.path)).toContain(other);
    });
  });

  it('tells search engines every question it answers, in plain text', () => {
    const faq = landingStructuredData(page).find((d) => d['@type'] === 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.map((q) => q.name)).toEqual(page.faq.map((f) => f.q));
    faq.mainEntity.forEach((q) => expect(q.acceptedAnswer.text).not.toMatch(/\]\(|\*\*/));
  });
});
