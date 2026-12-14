/**
 * A landing page in Spanish is a second file beside the English one: pricing.es.json beside
 * pricing.json (lib/content/landingPages.ts, 14 Dec 2026). It is the SAME page in other words.
 *
 * Spanish never stops a release (owner's decision, 14 Dec 2026): the English page is what must be
 * right. Spanish that is missing, broken, older than its English or not the same page is LEFT OUT,
 * so the page is shown in English, and the build says so in a warning. Spanish that is usable but
 * breaks a house rule is shown, with a warning.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { loadLandingPages, loadSpanishLandingPages, reviewSpanishLandingPages } from '@/lib/content/landingPages';

const EN = {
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
const ES = {
  ...EN,
  search: 'una búsqueda',
  seo: { title: 'Título', description: 'Descripción', keywords: 'a, b' },
  breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Página', href: '/page' }],
  eyebrow: 'Antetítulo',
  heading: 'Encabezado',
  lead: 'Entrada con un [enlace](/faq#fees) y [otro](https://example.com/x).',
  sections: [
    { id: 'one', heading: 'Uno', body: 'Texto.' },
    { id: 'two', heading: 'Dos', body: 'Texto.', table: { head: ['A', 'B'], rows: [['1', '2']] } },
  ],
  faq: [{ id: 'q-one', q: '¿Pregunta?', a: 'Respuesta, o [escribe](mailto:info@stabledrop.me).' }],
  actions: [{ label: 'Ir', href: '/create' }],
  updated: '2026-12-14',
};

let dir: string;
const write = (file: string, content: unknown) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), JSON.stringify(content));
};
const spanish = (change: (page: any) => void = () => undefined) => {
  const page = JSON.parse(JSON.stringify(ES));
  change(page);
  write('page.json', EN);
  write('page.es.json', page);
  return reviewSpanishLandingPages(dir);
};

beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-pages-es-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

it('is not a page of its own: the English pages are what they were', () => {
  spanish();
  write('for/merchants.json', { ...EN, breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Page', href: '/for/merchants' }] });
  expect(loadLandingPages(dir).map((p) => p.path)).toEqual(['/for/merchants', '/page']);
});

it('is the page at the English file\'s address, in Spanish, with nothing to warn of', () => {
  const { pages, warnings } = spanish();
  expect(pages.map((p) => p.path)).toEqual(['/page']);
  expect(pages[0].heading).toBe('Encabezado');
  expect(warnings).toEqual([]);
  expect(loadSpanishLandingPages(dir)).toEqual(pages);
});

it('warns of a page with no Spanish, and of Spanish with no page', () => {
  write('page.json', EN);
  write('lonely.es.json', ES);
  expect(reviewSpanishLandingPages(dir)).toEqual({
    pages: [],
    warnings: [
      'lonely.es.json: is the Spanish of lonely.json, which is not there. It is ignored.',
      'page.json: has no Spanish (page.es.json). The page is shown in English.',
    ],
  });
});

describe('is left out, and the page shown in English, when', () => {
  it.each<[string, (p: any) => void, RegExp]>([
    ['it is not a valid page', (p) => { p.extra = 1; }, /^page\.es\.json: page\.extra is not a field a page has/],
    ['a button is not a link', (p) => { p.actions[0].href = 'javascript:x'; }, /^page\.es\.json: actions\[0\]\.href/],
    ['it is older than its English', (p) => { p.updated = '2026-12-01'; }, /^page\.es\.json: was last revised 2026-12-01 and the English page 2026-12-02/],
    ['a section is missing', (p) => { p.sections.pop(); }, /^page\.es\.json: sections/],
    ['a section has another anchor', (p) => { p.sections[0].id = 'uno'; }, /^page\.es\.json: sections\[0\]\.id.*"one"/],
    ['a table is gone', (p) => { delete p.sections[1].table; }, /^page\.es\.json: sections\[1\]\.table/],
    ['a table is of another size', (p) => { p.sections[1].table.rows.push(['3', '4']); }, /^page\.es\.json: sections\[1\]\.table/],
    ['a question has another anchor', (p) => { p.faq[0].id = 'p-uno'; }, /^page\.es\.json: faq\[0\]\.id/],
    ['a button leads elsewhere', (p) => { p.actions[0].href = '/pay'; }, /^page\.es\.json: actions\[0\]\.href/],
    ['a trail leads elsewhere', (p) => { p.breadcrumbs[1].href = '/pagina'; }, /^page\.es\.json: breadcrumbs\[1\]\.href/],
    ['it has other related pages', (p) => { p.related = ['/another']; }, /^page\.es\.json: related/],
    ['a link in the text leads elsewhere', (p) => { p.lead = 'Entrada con un [enlace](/faq#other) y [otro](https://example.com/x).'; }, /^page\.es\.json: lead.*\/faq#fees/],
    ['a link is dropped from an answer', (p) => { p.faq[0].a = 'Respuesta.'; }, /^page\.es\.json: faq\[0\]\.a/],
  ])('%s', (_name, change, message) => {
    const { pages, warnings } = spanish(change);
    expect(pages).toEqual([]);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(message);
    expect(warnings[0]).toMatch(/The page is shown in English\.$/);
    expect(loadSpanishLandingPages(dir)).toEqual([]);
  });
});

describe('is shown, with a warning, when', () => {
  it.each<[string, (p: any) => void, RegExp]>([
    ['its title is too long for a search result', (p) => { p.seo.title = 'T'.repeat(66); }, /^page\.es\.json: seo\.title is 66 characters \(65 at most\)/],
    ['its description is too long for a search result', (p) => { p.seo.description = 'D'.repeat(166); }, /^page\.es\.json: seo\.description is 166 characters \(165 at most\)/],
    ['a sentence is still the English one', (p) => { p.lead = EN.lead; }, /^page\.es\.json: lead is still in English/],
    ['its search is the English one', (p) => { p.search = EN.search; }, /^page\.es\.json: search is the English one/],
    ['it calls our own service escrow', (p) => { p.heading = 'Nuestro servicio de escrow'; }, /^page\.es\.json: heading calls our own service escrow/],
    ['it says "depósito en garantía"', (p) => { p.heading = 'Un depósito en garantía'; }, /^page\.es\.json: heading says "depósito en garantía"/],
    ['it says árbitro for the Third Voter', (p) => { p.faq[0].q = '¿Quién es el árbitro?'; }, /^page\.es\.json: faq\[0\]\.q says "árbitro"/],
    ['it says cartera for wallet', (p) => { p.sections[0].body = 'Abre tu cartera.'; }, /^page\.es\.json: sections\[0\]\.body says "cartera"/],
    ['it promises anonymity', (p) => { p.eyebrow = 'Pagos sin KYC'; }, /^page\.es\.json: eyebrow promises anonymity \("sin KYC"\)/],
  ])('%s', (_name, change, message) => {
    const { pages, warnings } = spanish(change);
    expect(pages.map((p) => p.path)).toEqual(['/page']);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(message);
  });

  it('it is a summary of the page and not the page', () => {
    write('page.json', { ...EN, lead: `${EN.lead} ${'word '.repeat(60)}` });
    write('page.es.json', ES);
    expect(reviewSpanishLandingPages(dir).warnings).toEqual(['page.es.json: has 23 words where the English page has 83: a translation is the whole page, not a summary.']);
  });

  it('two Spanish pages share a search, a title or a description', () => {
    spanish();
    write('other.json', { ...EN, breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Other', href: '/other' }] });
    write('other.es.json', { ...ES, search: 'otra búsqueda', breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Otra', href: '/other' }] });
    expect(reviewSpanishLandingPages(dir).warnings).toEqual([
      'other.es.json: seo.title is also the seo.title of page.es.json.',
      'other.es.json: seo.description is also the seo.description of page.es.json.',
    ]);
  });

  it('a breadcrumb calls a page something other than that page calls itself', () => {
    spanish();
    write('other.json', { ...EN, seo: { ...EN.seo, title: 'T2', description: 'D2' }, breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Page', href: '/page' }, { label: 'Other', href: '/other' }] });
    write('other.es.json', { ...ES, search: 'otra búsqueda', seo: { ...ES.seo, title: 'T2', description: 'D2' }, breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Hoja', href: '/page' }, { label: 'Otra', href: '/other' }] });
    expect(reviewSpanishLandingPages(dir).warnings).toEqual(['other.es.json: breadcrumbs[1].label is "Hoja" where /page calls itself "Página".']);
  });
});
