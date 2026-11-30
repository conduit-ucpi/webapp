/**
 * A search landing page, as data. One entry is one page: the shared template
 * (components/landing-pages/LandingPageView) renders it, and a three-line file under pages/ gives
 * it its address, which is also what puts it in the sitemap (scripts/generate-sitemap.js lists
 * every page file). So a new page is a content job: write an entry, add the route file.
 *
 * Text fields marked Markdown take the FAQ's small dialect (see components/faq/FaqAnswer.tsx):
 * paragraphs split by a blank line, `- ` lists, **bold**, `code` and [text](href) links.
 *
 * ⚠️ "Escrow" is a licensed term in some places. These pages are found by people searching for it,
 *    so a title or heading may COMPARE us with escrow ("an alternative to a crypto escrow
 *    service"), but nothing here may describe our own service as escrow or as an escrow provider.
 *    We call it a protected payment. __tests__/config/landingPages.test.ts holds every page to it.
 */
export interface LandingTable {
  head: string[];
  rows: string[][];
}

export interface LandingSection {
  /** The section's anchor, so a payment link or another page can point straight at it. */
  id: string;
  heading: string;
  /** Markdown. */
  body: string;
  table?: LandingTable;
}

export interface LandingFaq {
  /** The question's anchor. */
  id: string;
  q: string;
  /** Markdown. */
  a: string;
}

export interface LandingPage {
  /** The address, without a trailing slash: '/for/ai-agents/mcp-payments'. */
  path: string;
  /** The one search this page is written to answer. No two pages share one. */
  search: string;
  seo: { title: string; description: string; keywords: string };
  /** The trail above the heading, home first, this page last. */
  breadcrumbs: { label: string; href: string }[];
  eyebrow: string;
  /** The page's h1. Carries the search in the words a person would use. */
  heading: string;
  /** Markdown. The answer to the search, in the first paragraph the visitor reads. */
  lead: string;
  sections: LandingSection[];
  faq: LandingFaq[];
  /** What the reader can do next, the first one drawn as the main button. */
  actions: { label: string; href: string }[];
  /** Other landing pages to read next, by path. */
  related: string[];
  /** ISO date the words were last revised, for the Article structured data. */
  updated: string;
}
