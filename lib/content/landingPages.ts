import fs from 'fs';
import path from 'path';
import type { LandingPage } from './types';
import { Checker, SEGMENT, isSafeHref } from './checker';

export { isSafeHref };

/**
 * Reads the landing pages and refuses any file that is not exactly a page.
 *
 * One file is one page, in English; name.es.json beside it is that page in Spanish.
 *
 * The files are not in this repository. They live in conduit-ucpi/site-content, which people
 * outside engineering can edit, and are fetched into content/ (npm run content; the release's
 * static build does its own checkout). CONTENT_DIR points at a checkout kept somewhere else.
 *
 * BUILD TIME ONLY: this uses the filesystem, so it is called from getStaticPaths/getStaticProps,
 * scripts and tests, never from a component. A page component is handed its own page as props,
 * which also keeps the other pages' words out of the browser bundle.
 *
 * ⚠️ THIS IS THE GATE BETWEEN CONTENT AND THE SITE (see lib/content/types.ts). A file that is
 *    wrong fails the build with its name and the field; it is never repaired, skipped or shown
 *    as far as it parsed. Loosening a check here is a decision about what an editor outside
 *    engineering can put on stabledrop.me.
 */

/** Where the page files are: pages/ of the content checkout (content/, or CONTENT_DIR if set). */
export const contentPagesDir = (env: NodeJS.ProcessEnv = process.env): string =>
  path.join(env.CONTENT_DIR ? path.resolve(env.CONTENT_DIR) : path.join(process.cwd(), 'content'), 'pages');

/**
 * Whether this build makes the content pages. Only a server build can be told not to
 * (CONTENT_PAGES=off): see pages/[...slug].tsx for why every released server image is.
 */
export const buildsContentPages = (env: NodeJS.ProcessEnv = process.env): boolean =>
  env.STATIC_EXPORT === 'true' || env.CONTENT_PAGES !== 'off';

/** One file's contents as a page, or an error naming the file and the field that is wrong. */
export function parseLandingPage(raw: string, pagePath: string, file: string): LandingPage {
  const c = new Checker(file);
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    c.fail('the file', `is not valid JSON (${(e as Error).message})`);
  }

  const o = c.object(json, 'page', ['search', 'seo', 'breadcrumbs', 'eyebrow', 'heading', 'lead', 'sections', 'faq', 'actions', 'related', 'updated']);
  const seo = c.object(o.seo, 'seo', ['title', 'description', 'keywords']);

  const updated = c.text(o.updated, 'updated');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated) || Number.isNaN(Date.parse(updated))) c.fail('updated', `is "${updated}": a date is written 2026-12-02`);

  return {
    path: pagePath,
    search: c.text(o.search, 'search'),
    seo: {
      title: c.text(seo.title, 'seo.title'),
      description: c.text(seo.description, 'seo.description'),
      keywords: c.text(seo.keywords, 'seo.keywords'),
    },
    breadcrumbs: c.list(o.breadcrumbs, 'breadcrumbs', 1).map((item, i) => {
      const crumb = c.object(item, `breadcrumbs[${i}]`, ['label', 'href']);
      return { label: c.text(crumb.label, `breadcrumbs[${i}].label`), href: c.href(crumb.href, `breadcrumbs[${i}].href`) };
    }),
    eyebrow: c.text(o.eyebrow, 'eyebrow'),
    heading: c.text(o.heading, 'heading'),
    lead: c.markdown(o.lead, 'lead'),
    sections: c.list(o.sections, 'sections').map((item, i) => {
      const at = `sections[${i}]`;
      const section = c.object(item, at, ['id', 'heading', 'body'], ['table']);
      const out = { id: c.anchor(section.id, `${at}.id`), heading: c.text(section.heading, `${at}.heading`), body: c.markdown(section.body, `${at}.body`) };
      if (!('table' in section)) return out;
      const table = c.object(section.table, `${at}.table`, ['head', 'rows']);
      const head = c.list(table.head, `${at}.table.head`, 1).map((cell, j) => c.cell(cell, `${at}.table.head[${j}]`));
      const rows = c.list(table.rows, `${at}.table.rows`, 1).map((row, r) => {
        const cells = c.list(row, `${at}.table.rows[${r}]`).map((cell, j) => c.cell(cell, `${at}.table.rows[${r}][${j}]`));
        if (cells.length !== head.length) c.fail(`${at}.table.rows[${r}]`, `has ${cells.length} cells under ${head.length} headings`);
        return cells;
      });
      return { ...out, table: { head, rows } };
    }),
    faq: c.list(o.faq, 'faq').map((item, i) => {
      const faq = c.object(item, `faq[${i}]`, ['id', 'q', 'a']);
      return { id: c.anchor(faq.id, `faq[${i}].id`), q: c.text(faq.q, `faq[${i}].q`), a: c.markdown(faq.a, `faq[${i}].a`) };
    }),
    actions: c.list(o.actions, 'actions', 1).map((item, i) => {
      const action = c.object(item, `actions[${i}]`, ['label', 'href']);
      return { label: c.text(action.label, `actions[${i}].label`), href: c.href(action.href, `actions[${i}].href`) };
    }),
    related: c.list(o.related, 'related').map((item, i) => {
      const other = c.href(item, `related[${i}]`);
      if (!other.startsWith('/')) c.fail(`related[${i}]`, `is "${other}": a related page is another landing page, by its /path`);
      return other;
    }),
    updated,
  };
}

function filesUnder(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(full) : [full];
  });
}

/** A page in Spanish: pricing.es.json beside pricing.json. */
const SPANISH = '.es.json';

function pageFiles(dir: string, spanish: boolean): { relative: string; address: string; file: string }[] {
  if (!fs.existsSync(dir)) {
    throw new Error(`The landing pages are not here (${dir}). They live in conduit-ucpi/site-content: run "npm run content" to fetch them, or point CONTENT_DIR at a checkout.`);
  }
  return filesUnder(dir)
    .sort()
    .map((file) => ({ file, relative: path.relative(dir, file).split(path.sep).join('/') }))
    .filter(({ relative }) => relative.endsWith(SPANISH) === spanish)
    .map(({ file, relative }) => {
      if (!relative.endsWith('.json')) throw new Error(`${relative}: only .json page files belong in pages/`);
      const segments = relative.slice(0, -(spanish ? SPANISH : '.json').length).split('/');
      const bad = segments.find((seg) => !SEGMENT.test(seg));
      if (bad !== undefined) throw new Error(`${relative}: "${bad}" cannot be part of an address (lower-case letters, digits and hyphens only)`);
      return { file, relative, address: `/${segments.join('/')}` };
    });
}

/**
 * Every landing page, in address order. Throws on the first file that is not a valid page.
 * These are the English pages: a page's Spanish (name.es.json beside it) is not a page of its
 * own, and is read by loadSpanishLandingPages.
 */
export function loadLandingPages(dir: string = contentPagesDir()): LandingPage[] {
  return pageFiles(dir, false).map(({ file, relative, address }) => parseLandingPage(fs.readFileSync(file, 'utf8'), address, relative));
}

const LINK = /\]\(([^)\s]+)\)/g;
const linksIn = (text: string): string => Array.from(text.matchAll(LINK), (m) => m[1]).join(' ');

/**
 * What a translation may not change, as [where, value] in a fixed order: the anchors, where every
 * link and button leads, and the size of every table. The words are everything else.
 */
function shapeOf(page: LandingPage): [string, unknown][] {
  return [
    ['breadcrumbs', page.breadcrumbs.length],
    ...page.breadcrumbs.map((b, i): [string, unknown] => [`breadcrumbs[${i}].href`, b.href]),
    ['lead', linksIn(page.lead)],
    ['sections', page.sections.length],
    ...page.sections.flatMap((sec, i): [string, unknown][] => [
      [`sections[${i}].id`, sec.id],
      [`sections[${i}].body`, linksIn(sec.body)],
      [`sections[${i}].table`, sec.table ? `${sec.table.head.length} columns, ${sec.table.rows.length} rows` : 'no table'],
      ...(sec.table ? sec.table.rows.map((row, r): [string, unknown] => [`sections[${i}].table.rows[${r}]`, row.map(linksIn).join(' ')]) : []),
    ]),
    ['faq', page.faq.length],
    ...page.faq.flatMap((f, i): [string, unknown][] => [[`faq[${i}].id`, f.id], [`faq[${i}].a`, linksIn(f.a)]]),
    ['actions', page.actions.length],
    ...page.actions.map((a, i): [string, unknown] => [`actions[${i}].href`, a.href]),
    ['related', page.related.join(' ')],
  ];
}

/** Every piece of a page's text a visitor reads, with where it is. */
function textOf(page: LandingPage): [string, string][] {
  return [
    ['seo.title', page.seo.title], ['seo.description', page.seo.description], ['eyebrow', page.eyebrow], ['heading', page.heading], ['lead', page.lead],
    ...page.sections.flatMap((sec, i): [string, string][] => [
      [`sections[${i}].heading`, sec.heading], [`sections[${i}].body`, sec.body],
      ...(sec.table ? [
        ...sec.table.head.map((cell, c): [string, string] => [`sections[${i}].table.head[${c}]`, cell]),
        ...sec.table.rows.flatMap((row, r) => row.map((cell, c): [string, string] => [`sections[${i}].table.rows[${r}][${c}]`, cell])),
      ] : []),
    ]),
    ...page.faq.flatMap((f, i): [string, string][] => [[`faq[${i}].q`, f.q], [`faq[${i}].a`, f.a]]),
    ...page.actions.map((a, i): [string, string] => [`actions[${i}].label`, a.label]),
  ];
}
const wordsIn = (text: string): number => text.split(/\s+/).filter(Boolean).length;

/** Our words (lib/content/types.ts, config/locales/es.ts): what a Spanish page may not say. */
const OWN_ESCROW = /\b(nuestr[oa]s?|de stabledrop|somos|ofrecemos|brindamos)\s+(un |una |el |la |servicio de )*(cripto |usdc |usdt )?escrow\b/i;
const DEPOSITO = /dep[oó]sito en garant[ií]a/i;
const NOT_OUR_WORD = /(?:^|[^\p{L}])([aá]rbitro|desempate|tiebreaker|arbiter|cartera|usted|vosotros|vuestr[oa]s?)(?=$|[^\p{L}])/iu;
const ANONYMITY = /\bsin kyc\b|an[oó]nim[oa]s?(?=$|[^\p{L}])|an[oó]nimamente|\btrustless\b/iu;

/** What is wrong with usable Spanish, by house rule. It is shown all the same. */
function houseRules(page: LandingPage, source: LandingPage): string[] {
  const out: string[] = [];
  if (page.seo.title.length > 65) out.push(`seo.title is ${page.seo.title.length} characters (65 at most), so a search result cuts it short.`);
  if (page.seo.description.length > 165) out.push(`seo.description is ${page.seo.description.length} characters (165 at most), so a search result cuts it short.`);
  if (page.search === source.search) out.push('search is the English one: give the phrase a Spanish speaker would type.');
  const theirs = textOf(source);
  textOf(page).forEach(([at, text], i) => {
    if (text === theirs[i]?.[1] && wordsIn(text) > 3) out.push(`${at} is still in English.`);
    if (OWN_ESCROW.test(text)) out.push(`${at} calls our own service escrow: it is a "pago protegido".`);
    if (DEPOSITO.test(text)) out.push(`${at} says "depósito en garantía", which we never say.`);
    const word = NOT_OUR_WORD.exec(text)?.[1];
    if (word) out.push(`${at} says "${word}": we say Tercer Votante, billetera and "tú".`);
    const promise = ANONYMITY.exec(text)?.[0];
    if (promise) out.push(`${at} promises anonymity ("${promise}"), which we never do.`);
  });
  const [ours, english] = [page, source].map((p) => wordsIn(textOf(p).map(([, text]) => text).join(' ')));
  if (ours < Math.floor(english * 0.85)) out.push(`has ${ours} words where the English page has ${english}: a translation is the whole page, not a summary.`);
  return out;
}

export interface SpanishReview {
  /** The Spanish pages fit to show, in address order. */
  pages: LandingPage[];
  /** One line each, starting with the file: what a person should put right. */
  warnings: string[];
}

/**
 * Every landing page's Spanish (name.es.json beside name.json), and what is wrong with it.
 *
 * ⚠️ SPANISH NEVER STOPS A RELEASE (owner's decision, 14 Dec 2026). The English page is what must
 *    be right; this throws for nothing in a Spanish file. Instead:
 *    - Spanish that is missing, not a valid page, older than its English, or not the same page
 *      (other anchors, tables, links or related pages: other pages link to those anchors) is LEFT
 *      OUT, so that page is shown in English.
 *    - Spanish that is usable but breaks a house rule (our words, lengths, a sentence left in
 *      English, cut short, a name that disagrees) IS SHOWN.
 *    Either way there is a warning, and `npm run check-content` prints them on every build.
 */
export function reviewSpanishLandingPages(dir: string = contentPagesDir(), english: LandingPage[] = loadLandingPages(dir)): SpanishReview {
  const byPath = new Map(english.map((page) => [page.path, page]));
  const found: [string, string][] = [];
  const kept: { relative: string; page: LandingPage; source: LandingPage }[] = [];
  const seen = new Set<string>();
  const IN_ENGLISH = 'The page is shown in English.';

  for (const { file, relative, address } of pageFiles(dir, true)) {
    const source = byPath.get(address);
    if (!source) {
      found.push([relative, `is the Spanish of ${relative.slice(0, -SPANISH.length)}.json, which is not there. It is ignored.`]);
      continue;
    }
    seen.add(address);
    let page: LandingPage;
    try {
      page = parseLandingPage(fs.readFileSync(file, 'utf8'), address, relative);
    } catch (error) {
      // parseLandingPage names the file itself.
      found.push([relative, `${(error as Error).message.replace(`${relative}: `, '')} ${IN_ENGLISH}`]);
      continue;
    }
    const ours = shapeOf(source);
    const wrong = shapeOf(page).map(([at, value], i) => ({ at, value, expectedAt: ours[i]?.[0] ?? at, expected: ours[i]?.[1] }))
      .find(({ at, value, expectedAt, expected }) => at !== expectedAt || value !== expected);
    if (wrong) {
      found.push([relative, `${wrong.at} is ${JSON.stringify(wrong.value)} where the English page has ${JSON.stringify(wrong.at === wrong.expectedAt ? wrong.expected : wrong.expectedAt)}: a translation changes the words, never the anchors, the tables' size or where a link leads. ${IN_ENGLISH}`]);
      continue;
    }
    if (page.updated < source.updated) {
      found.push([relative, `was last revised ${page.updated} and the English page ${source.updated}: the English has changed since. ${IN_ENGLISH}`]);
      continue;
    }
    kept.push({ relative, page, source });
  }
  for (const page of english) {
    if (!seen.has(page.path)) found.push([`${page.path.slice(1)}.json`, `has no Spanish (${page.path.slice(1)}${SPANISH}). ${IN_ENGLISH}`]);
  }

  const nameOf = new Map(kept.map(({ page }) => [page.path, page.breadcrumbs[page.breadcrumbs.length - 1].label]));
  kept.forEach(({ relative, page, source }, n) => {
    houseRules(page, source).forEach((line) => found.push([relative, line]));
    (['search', 'seo.title', 'seo.description'] as const).forEach((field) => {
      const value = (p: LandingPage) => (field === 'search' ? p.search : p.seo[field === 'seo.title' ? 'title' : 'description']).toLowerCase();
      const twin = kept.slice(n + 1).find((other) => value(other.page) === value(page));
      if (twin) found.push([relative, `${field} is also the ${field} of ${twin.relative}.`]);
    });
    page.breadcrumbs.forEach((crumb, i) => {
      const name = nameOf.get(crumb.href);
      if (name !== undefined && name !== crumb.label) found.push([relative, `breadcrumbs[${i}].label is "${crumb.label}" where ${crumb.href} calls itself "${name}".`]);
    });
  });

  const order = new Map(found.map(([relative]) => relative).sort().map((relative, i) => [relative, i]));
  return {
    pages: kept.map(({ page }) => page),
    warnings: found.map((entry, i) => ({ entry, i })).sort((a, b) => (order.get(a.entry[0])! - order.get(b.entry[0])!) || a.i - b.i).map(({ entry: [relative, line] }) => `${relative}: ${line}`),
  };
}

/** The Spanish pages fit to show. What was left out, and why: reviewSpanishLandingPages. */
export function loadSpanishLandingPages(dir: string = contentPagesDir(), english: LandingPage[] = loadLandingPages(dir)): LandingPage[] {
  return reviewSpanishLandingPages(dir, english).pages;
}

/**
 * A page file under pages/ always wins over the catch-all route, so a content file at the same
 * address would never be shown and nobody would be told. Fail the build instead.
 */
export function assertNoRouteCollisions(pages: LandingPage[], pagesDir: string): void {
  for (const page of pages) {
    if (page.path === '/es' || page.path.startsWith('/es/')) throw new Error(`pages${page.path}.json: /es belongs to the Spanish pages. A page's Spanish is name.es.json beside it, not a file under es/.`);
    const taken = ['.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']
      .map((suffix) => path.join(pagesDir, `${page.path}${suffix}`))
      .find((file) => fs.existsSync(file));
    if (taken) throw new Error(`pages${page.path}.json: ${page.path} is already a page of the app (${path.relative(path.dirname(pagesDir), taken)})`);
    if (page.path === '/api' || page.path.startsWith('/api/')) throw new Error(`pages${page.path}.json: /api belongs to the API`);
  }
}
