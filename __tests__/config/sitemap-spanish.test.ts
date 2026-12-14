/**
 * @jest-environment node
 */
/**
 * The sitemap lists the Spanish addresses, each pair naming the other (15 Dec 2026).
 *
 * scripts/generate-sitemap.js is plain JavaScript run before the build, so it cannot call the
 * loader that decides which Spanish pages are built (lib/content/landingPages.ts
 * reviewSpanishLandingPages, TypeScript). It applies the same three rules itself: there is a
 * Spanish file, it is not older than its English, and it is the same page. These hold the two
 * together. (What the script cannot see is a Spanish file that is the same page but not a valid
 * one: the loader leaves that out and warns, and the sitemap would list an address that is not
 * there until it is put right.)
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { loadSpanishLandingPages } from '@/lib/content/landingPages';

import sitemap from '../../scripts/generate-sitemap.js';

const { spanishLandingPaths, sitemapXml, sitemapPages } = sitemap;

const EN = {
  search: 'a search',
  seo: { title: 'Title', description: 'Description', keywords: 'a, b' },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Page', href: '/page' }],
  eyebrow: 'Eyebrow',
  heading: 'Heading',
  lead: 'Lead with a [link](/faq#fees).',
  sections: [{ id: 'one', heading: 'One', body: 'Body.', table: { head: ['A', 'B'], rows: [['1', '[2](/two)']] } }],
  faq: [{ id: 'q-one', q: 'Question?', a: 'Answer, or [write](mailto:info@stabledrop.me).' }],
  actions: [{ label: 'Go', href: '/create' }],
  related: ['/other'],
  updated: '2026-12-02',
};
const ES = { ...EN, search: 'una búsqueda', heading: 'Encabezado', lead: 'Entrada con un [enlace](/faq#fees).', updated: '2026-12-14' };

let dir: string;
const write = (file: string, content: unknown) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), typeof content === 'string' ? content : JSON.stringify(content));
};
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitemap-es-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

describe('which landing pages the sitemap lists in Spanish', () => {
  it.each<[string, (p: any) => unknown, boolean]>([
    ['Spanish that is the same page', (p) => p, true],
    ['Spanish older than its English', (p) => ({ ...p, updated: '2026-12-01' }), false],
    ['a section with another anchor', (p) => ({ ...p, sections: [{ ...p.sections[0], id: 'uno' }] }), false],
    ['a section missing', (p) => ({ ...p, sections: [] }), false],
    ['a table of another size', (p) => ({ ...p, sections: [{ ...p.sections[0], table: { head: ['A'], rows: [['1']] } }] }), false],
    ['a link in the text that leads elsewhere', (p) => ({ ...p, lead: 'Entrada con un [enlace](/faq#other).' }), false],
    ['a link in a table that leads elsewhere', (p) => ({ ...p, sections: [{ ...p.sections[0], table: { head: ['A', 'B'], rows: [['1', '[2](/dos)']] } }] }), false],
    ['a question with another anchor', (p) => ({ ...p, faq: [{ ...p.faq[0], id: 'p-uno' }] }), false],
    ['a button that leads elsewhere', (p) => ({ ...p, actions: [{ label: 'Ir', href: '/pay' }] }), false],
    ['a trail that leads elsewhere', (p) => ({ ...p, breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Página', href: '/pagina' }] }), false],
    ['other related pages', (p) => ({ ...p, related: ['/another'] }), false],
    ['a file that is not JSON', () => '{ not json', false],
  ])('%s', (_name, change, listed) => {
    write('page.json', EN);
    write('page.es.json', change(JSON.parse(JSON.stringify(ES))));
    write('no-spanish.json', EN);
    write('lonely.es.json', ES);
    expect(spanishLandingPaths(dir)).toEqual(listed ? ['/page'] : []);
    // The same answer as the loader that decides which pages are built.
    const fixed = (file: string) => JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')), breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'X', href: `/${file.replace('.json', '')}` }] });
    write('no-spanish.json', fixed('no-spanish.json'));
    expect(loadSpanishLandingPages(dir).map((p) => p.path)).toEqual(listed ? ['/page'] : []);
  });

  it('lists every Spanish page the real build makes', () => {
    const listed = new Set(spanishLandingPaths());
    expect(loadSpanishLandingPages().map((p) => p.path).filter((p) => !listed.has(p))).toEqual([]);
  });
});

describe('the sitemap itself', () => {
  const pages = sitemapPages({ contentPages: ['/page', '/other'], spanish: ['/page'], staticPages: ['', '/faq', '/es', '/es/faq', '/create'] });
  const xml: string = sitemapXml(pages, '2026-12-15T00:00:00.000Z');
  const entry = (loc: string) => xml.split('<url>').find((u) => u.includes(`<loc>${loc}</loc>`)) ?? '';

  it('lists a translated page at both addresses, each naming both and the default', () => {
    for (const loc of ['https://stabledrop.me/page/', 'https://stabledrop.me/es/page/']) {
      expect(entry(loc)).toContain('<xhtml:link rel="alternate" hreflang="en" href="https://stabledrop.me/page/"/>');
      expect(entry(loc)).toContain('<xhtml:link rel="alternate" hreflang="es" href="https://stabledrop.me/es/page/"/>');
      expect(entry(loc)).toContain('<xhtml:link rel="alternate" hreflang="x-default" href="https://stabledrop.me/page/"/>');
    }
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
  });

  it('pairs the homepage and the FAQ with their Spanish', () => {
    expect(entry('https://stabledrop.me/')).toContain('hreflang="es" href="https://stabledrop.me/es/"');
    expect(entry('https://stabledrop.me/es/')).toContain('hreflang="en" href="https://stabledrop.me/"');
    expect(entry('https://stabledrop.me/es/faq/')).toContain('hreflang="en" href="https://stabledrop.me/faq/"');
  });

  it('lists a page with one address once, with no alternates', () => {
    expect(entry('https://stabledrop.me/other/')).not.toContain('xhtml:link');
    expect(entry('https://stabledrop.me/create/')).not.toContain('xhtml:link');
    expect(xml).not.toContain('https://stabledrop.me/es/other/');
    expect(xml.split('<loc>https://stabledrop.me/es/</loc>')).toHaveLength(2);
  });

  it('ranks a Spanish page as its English one', () => {
    expect(entry('https://stabledrop.me/es/faq/')).toContain('<priority>0.9</priority>');
    expect(entry('https://stabledrop.me/es/')).toContain('<priority>1.0</priority>');
  });
});
