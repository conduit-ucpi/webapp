import fs from 'fs';
import path from 'path';
import type { LandingPage } from './types';

/**
 * Reads the landing pages and refuses any file that is not exactly a page.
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

const SEGMENT = /^[a-z0-9-]+$/;
const MARKDOWN_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** A link a page may carry: within the site, to an https address, or an email. Nothing else runs or loads. */
export function isSafeHref(href: string): boolean {
  if (/[\u0000- ]/.test(href)) return false;
  if (href.startsWith('/')) return !href.startsWith('//') && !href.includes('\\');
  return /^https:\/\/[^/]/.test(href) || /^mailto:[^@\s]+@[^@\s]+$/.test(href);
}

class Checker {
  constructor(private file: string) {}

  fail(where: string, problem: string): never {
    throw new Error(`${this.file}: ${where} ${problem}`);
  }

  object(value: unknown, where: string, required: string[], optional: string[] = []): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) this.fail(where, 'must be an object');
    const obj = value as Record<string, unknown>;
    for (const key of required) if (!(key in obj)) this.fail(`${where}.${key}`, 'is missing');
    for (const key of Object.keys(obj)) {
      if (!required.includes(key) && !optional.includes(key)) this.fail(`${where}.${key}`, 'is not a field a page has');
    }
    return obj;
  }

  list(value: unknown, where: string, min = 0): unknown[] {
    if (!Array.isArray(value)) this.fail(where, 'must be a list');
    if (value.length < min) this.fail(where, `needs at least ${min}`);
    return value;
  }

  text(value: unknown, where: string): string {
    if (typeof value !== 'string' || value.trim() === '') this.fail(where, 'must be text, and not empty');
    return value;
  }

  /** Text that is drawn as Markdown: every link in it has to be one a page may carry. */
  markdown(value: unknown, where: string): string {
    const text = this.text(value, where);
    return this.links(text, where);
  }

  /** A table cell: Markdown like any other, except that a corner or a gap may be left blank. */
  cell(value: unknown, where: string): string {
    if (typeof value !== 'string') this.fail(where, 'must be text');
    return this.links(value, where);
  }

  private links(text: string, where: string): string {
    Array.from(text.matchAll(MARKDOWN_LINK)).forEach((m) => {
      if (!isSafeHref(m[2])) this.fail(where, `links to "${m[2]}", which is not a /path, an https:// address or a mailto:`);
    });
    return text;
  }

  href(value: unknown, where: string): string {
    const href = this.text(value, where);
    if (!isSafeHref(href)) this.fail(where, `is "${href}", which is not a /path, an https:// address or a mailto:`);
    return href;
  }

  anchor(value: unknown, where: string): string {
    const id = this.text(value, where);
    if (!SEGMENT.test(id)) this.fail(where, `is "${id}": an anchor is lower-case letters, digits and hyphens`);
    return id;
  }
}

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

/** Every landing page, in address order. Throws on the first file that is not a valid page. */
export function loadLandingPages(dir: string = contentPagesDir()): LandingPage[] {
  if (!fs.existsSync(dir)) {
    throw new Error(`The landing pages are not here (${dir}). They live in conduit-ucpi/site-content: run "npm run content" to fetch them, or point CONTENT_DIR at a checkout.`);
  }
  return filesUnder(dir)
    .sort()
    .map((file) => {
      const relative = path.relative(dir, file).split(path.sep).join('/');
      if (!relative.endsWith('.json')) throw new Error(`${relative}: only .json page files belong in pages/`);
      const segments = relative.slice(0, -'.json'.length).split('/');
      const bad = segments.find((s) => !SEGMENT.test(s));
      if (bad !== undefined) throw new Error(`${relative}: "${bad}" cannot be part of an address (lower-case letters, digits and hyphens only)`);
      return parseLandingPage(fs.readFileSync(file, 'utf8'), `/${segments.join('/')}`, relative);
    });
}

/**
 * A page file under pages/ always wins over the catch-all route, so a content file at the same
 * address would never be shown and nobody would be told. Fail the build instead.
 */
export function assertNoRouteCollisions(pages: LandingPage[], pagesDir: string): void {
  for (const page of pages) {
    const taken = ['.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']
      .map((suffix) => path.join(pagesDir, `${page.path}${suffix}`))
      .find((file) => fs.existsSync(file));
    if (taken) throw new Error(`pages${page.path}.json: ${page.path} is already a page of the app (${path.relative(path.dirname(pagesDir), taken)})`);
    if (page.path === '/api' || page.path.startsWith('/api/')) throw new Error(`pages${page.path}.json: /api belongs to the API`);
  }
}
