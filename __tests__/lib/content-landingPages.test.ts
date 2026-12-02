/**
 * The gate between a content file and the site (lib/content/landingPages.ts).
 *
 * The files under content/pages are headed for a repository that people outside engineering can
 * edit (CONTENT_REPO_PLAN.md), and the pages they make are served from the origin the API trusts.
 * So what matters here is what the loader REFUSES: anything that is not exactly a page, and any
 * link that could run something. A check loosened in the loader should fail a test in this file.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { assertNoRouteCollisions, isSafeHref, loadLandingPages, parseLandingPage } from '@/lib/content/landingPages';

const VALID = {
  search: 'a search',
  seo: { title: 'Title', description: 'Description', keywords: 'a, b' },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Page', href: '/page' }],
  eyebrow: 'Eyebrow',
  heading: 'Heading',
  lead: 'Lead with a [link](/faq#fees) and [another](https://example.com/x).',
  sections: [
    { id: 'one', heading: 'One', body: 'Body.' },
    { id: 'two', heading: 'Two', body: 'Body.', table: { head: ['A', 'B'], rows: [['1', '2']] } },
  ],
  faq: [{ id: 'q-one', q: 'Question?', a: 'Answer, or [write](mailto:info@stabledrop.me).' }],
  actions: [{ label: 'Go', href: '/create' }],
  related: ['/other'],
  updated: '2026-12-02',
};

const parse = (page: unknown) => parseLandingPage(JSON.stringify(page), '/page', 'page.json');
const edited = (change: (page: any) => void) => {
  const page = JSON.parse(JSON.stringify(VALID));
  change(page);
  return page;
};

describe('a valid file', () => {
  it('becomes a page whose address is where the file is', () => {
    expect(parse(VALID)).toEqual({ path: '/page', ...VALID });
  });
});

describe('a file that is not exactly a page is refused, naming the file and the field', () => {
  it.each<[string, (page: any) => void, RegExp]>([
    ['a missing field', (p) => { delete p.heading; }, /page\.json: page\.heading is missing/],
    ['an unknown field', (p) => { p.html = '<b>hi</b>'; }, /page\.json: page\.html is not a field a page has/],
    ['an unknown field in a section', (p) => { p.sections[0].script = 'x'; }, /sections\[0\]\.script is not a field/],
    ['its own path', (p) => { p.path = '/dashboard'; }, /page\.path is not a field/],
    ['empty text', (p) => { p.lead = '  '; }, /lead must be text, and not empty/],
    ['text that is not text', (p) => { p.heading = { __html: 'x' }; }, /heading must be text/],
    ['a list that is not a list', (p) => { p.sections = 'none'; }, /sections must be a list/],
    ['no way on from the page', (p) => { p.actions = []; }, /actions needs at least 1/],
    ['a table cell that is not text', (p) => { p.sections[1].table.rows[0][0] = 5; }, /rows\[0\]\[0\] must be text/],
    ['a table row of the wrong width', (p) => { p.sections[1].table.rows[0] = ['1']; }, /rows\[0\] has 1 cells under 2 headings/],
    ['an anchor that is not an anchor', (p) => { p.sections[0].id = 'a b"onload='; }, /sections\[0\]\.id is/],
    ['a date that is not a date', (p) => { p.updated = 'yesterday'; }, /updated is "yesterday"/],
    ['a related page off the site', (p) => { p.related = ['https://example.com']; }, /related\[0\] is/],
  ])('%s', (_name, change, message) => {
    expect(() => parse(edited(change))).toThrow(message);
  });

  it('text that is not JSON', () => {
    expect(() => parseLandingPage('{ "search": ', '/page', 'page.json')).toThrow(/page\.json: the file is not valid JSON/);
  });
});

describe('a link may only be a /path, an https:// address or a mailto:', () => {
  it.each(['/', '/faq#fees', '/for/merchants', 'https://example.com/a?b=c', 'mailto:info@stabledrop.me'])('allows %s', (href) => {
    expect(isSafeHref(href)).toBe(true);
  });

  it.each([
    'javascript:alert(1)', 'JavaScript:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>', 'vbscript:x', 'http://example.com', '//evil.example/x',
    '/\\evil.example', 'https:evil.example', 'https:///x', 'ftp://example.com', 'pricing', '#top', 'mailto:', '',
  ])('refuses %j', (href) => {
    expect(isSafeHref(href)).toBe(false);
  });

  it.each<[string, (page: any) => void]>([
    ['an action', (p) => { p.actions[0].href = 'javascript:alert(1)'; }],
    ['a breadcrumb', (p) => { p.breadcrumbs[1].href = 'javascript:alert(1)'; }],
    ['the lead', (p) => { p.lead = 'Click [here](javascript:alert(1)).'; }],
    ['a section', (p) => { p.sections[0].body = 'Click [here](data:text/html,x).'; }],
    ['a table cell', (p) => { p.sections[1].table.rows[0][1] = '[x](javascript:alert(1))'; }],
    ['an answer', (p) => { p.faq[0].a = '[x](//evil.example)'; }],
  ])('refuses a bad link in %s', (_where, change) => {
    expect(() => parse(edited(change))).toThrow(/not a \/path, an https:\/\/ address or a mailto:/);
  });
});

describe('the folder of files', () => {
  let dir: string;
  const write = (file: string, content: unknown = VALID) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), typeof content === 'string' ? content : JSON.stringify(content));
  };

  beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-pages-')); });
  afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

  it('gives every file its address, a hub and the pages under it alike', () => {
    write('for/merchants.json');
    write('for/merchants/stop-chargebacks.json');
    write('pricing.json');
    expect(loadLandingPages(dir).map((p) => p.path)).toEqual(['/for/merchants', '/for/merchants/stop-chargebacks', '/pricing']);
  });

  it.each(['page.html', 'page.js', 'image.svg', 'notes.md'])('refuses %s: only page files belong there', (file) => {
    write(file, '<script>alert(1)</script>');
    expect(() => loadLandingPages(dir)).toThrow(/only \.json page files belong/);
  });

  it.each(['Pricing.json', 'for/my page.json', 'a_b.json', '[...slug].json'])('refuses %s: not an address', (file) => {
    write(file);
    expect(() => loadLandingPages(dir)).toThrow(/cannot be part of an address/);
  });

  it('names the file that is wrong', () => {
    write('pricing.json');
    write('for/broken.json', edited((p) => { delete p.faq; }));
    expect(() => loadLandingPages(dir)).toThrow(/for\/broken\.json: page\.faq is missing/);
  });

  it('refuses a file at an address the app already has a page at, and anything under /api', () => {
    const pagesDir = path.join(dir, 'app-pages');
    fs.mkdirSync(path.join(pagesDir, 'shopify'), { recursive: true });
    fs.writeFileSync(path.join(pagesDir, 'create.tsx'), '');
    fs.writeFileSync(path.join(pagesDir, 'shopify/index.tsx'), '');
    const at = (p: string) => [{ ...parse(VALID), path: p }];
    expect(() => assertNoRouteCollisions(at('/pricing'), pagesDir)).not.toThrow();
    expect(() => assertNoRouteCollisions(at('/create'), pagesDir)).toThrow(/\/create is already a page of the app/);
    expect(() => assertNoRouteCollisions(at('/shopify'), pagesDir)).toThrow(/\/shopify is already a page of the app/);
    expect(() => assertNoRouteCollisions(at('/api/config'), pagesDir)).toThrow(/\/api belongs to the API/);
  });
});
