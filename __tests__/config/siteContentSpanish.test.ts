/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import { menuLinks, parseSiteContent, SITE_FILES, wordsIn } from '@/lib/content/siteContent';
import { contentSiteDir, loadSiteContent } from '@/lib/content/siteFiles';
import { footerLinks, homeWords, navGroups, navPricing } from '@/components/landing-test/content';
import { siteNavGroups, siteNavPricing } from '@/components/layout/siteNavLinks';

/*
 * The menu, the homepage and the homepage's footer in Spanish (14 Dec 2026).
 *
 * They were English only, so a visitor reading the app in Spanish had an English header on every
 * page. The Spanish is three more files in conduit-ucpi/site-content, beside the English ones:
 * site/menu.es.json, site/home.es.json and site/footer.landing.es.json. Each is the SAME page in
 * another language: the same links in the same order, with other words.
 *
 * Run by `npm run check-content`.
 */

const ROOT = path.join(__dirname, '..', '..');
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(contentSiteDir(), name), 'utf8'));
const files = () => Object.fromEntries(SITE_FILES.map((name) => [name, read(name)])) as Record<(typeof SITE_FILES)[number], unknown>;
const site = loadSiteContent();

describe('the Spanish files in the content repository', () => {
  it('are there, and are in Spanish', () => {
    expect(site.es.menu.groups.map((g) => g.label)).toEqual(['Productos', 'Soluciones', 'Desarrolladores', 'Recursos']);
    expect(site.es.menu.pricing.label).toBe('Precios');
    expect(site.es.home.tryLabel).toBe('Prueba Stabledrop');
    expect(site.es.landingFooter.cookieSettings).toBe('Configuración de cookies');
  });

  it('lead to the same pages as the English ones, in the same order', () => {
    expect(menuLinks(site.es.menu).map((l) => l.href)).toEqual(menuLinks(site.menu).map((l) => l.href));
    expect(site.es.menu.pricing.href).toBe(site.menu.pricing.href);
    expect(site.es.home.why.reasons.map((r) => r.href)).toEqual(site.home.why.reasons.map((r) => r.href));
    expect(site.es.home.audiences.items.map((a) => a.href)).toEqual(site.home.audiences.items.map((a) => a.href));
    expect(site.es.home.pricing.links.map((l) => l.href)).toEqual(site.home.pricing.links.map((l) => l.href));
    expect(site.es.home.hero.demo.href).toBe(site.home.hero.demo.href);
    expect(site.es.landingFooter.links.map((l) => l.href)).toEqual(site.footer.landing.links.map((l) => l.href));
  });

  it('leave no menu label, heading or description in English, except a name', () => {
    const names = new Set(['Shopify', 'Escrow.com', 'Demos']);
    const words = (menu: typeof site.menu) => [
      ...menu.groups.map((g) => g.label),
      ...menu.groups.flatMap((g) => g.columns).flatMap((c) => [c.heading, ...c.items.flatMap((i) => [i.label, ...(i.description ? [i.description] : [])])]),
      menu.pricing.label,
    ];
    const en = words(site.menu);
    const same = words(site.es.menu).filter((w, i) => w === en[i] && !names.has(w));
    expect(same).toEqual([]);
  });

  it('fit the Spanish homepage in a search result', () => {
    expect(site.es.home.seo.title.length).toBeLessThanOrEqual(65);
    expect(site.es.home.seo.description.length).toBeLessThanOrEqual(165);
  });

  it('keep the blank the footer line fills', () => {
    expect(site.es.landingFooter.line).toContain('{brand}');
  });
});

describe('a Spanish file that is not the same page as the English one is refused, by name', () => {
  const change = (name: (typeof SITE_FILES)[number], edit: (json: any) => void) => {
    const all = files();
    edit(all[name]);
    return () => parseSiteContent(all);
  };

  it('refuses a menu link that leads somewhere else', () => {
    expect(change('menu.es.json', (m) => { m.groups[0].columns[0].items[0].href = '/pay'; })).toThrow(/site\/menu\.es\.json.*groups\[0\]\.columns\[0\]\.items\[0\]\.href.*\/create/);
  });

  it('refuses a menu with a link missing', () => {
    expect(change('menu.es.json', (m) => { m.groups[1].columns[0].items.pop(); })).toThrow(/site\/menu\.es\.json/);
  });

  it('refuses a menu link that opens differently', () => {
    expect(change('menu.es.json', (m) => { m.groups[0].columns[1].items[1].external = false; })).toThrow(/site\/menu\.es\.json.*external/);
  });

  it('refuses a homepage link that leads somewhere else', () => {
    expect(change('home.es.json', (h) => { h.why.reasons[0].href = '/faq'; })).toThrow(/site\/home\.es\.json.*why\.reasons\[0\]\.href/);
  });

  it('refuses a footer with other links', () => {
    expect(change('footer.landing.es.json', (f) => { f.links.shift(); })).toThrow(/site\/footer\.landing\.es\.json/);
  });

  it('refuses a field the page does not have', () => {
    expect(change('home.es.json', (h) => { h.extra = 'x'; })).toThrow(/site\/home\.es\.json/);
  });
});

describe('the app shows the language asked for', () => {
  it('picks the words by language, and English for anything else', () => {
    expect(wordsIn(site, 'es')).toEqual({ menu: site.es.menu, home: site.es.home, landingFooter: site.es.landingFooter });
    expect(wordsIn(site, 'en')).toEqual({ menu: site.menu, home: site.home, landingFooter: site.footer.landing });
  });

  it('the menu', () => {
    expect(navGroups('es').map((g) => g.label)).toEqual(site.es.menu.groups.map((g) => g.label));
    expect(navGroups('en').map((g) => g.label)).toEqual(site.menu.groups.map((g) => g.label));
    expect(navPricing('es')).toEqual(site.es.menu.pricing);
    expect(siteNavPricing('es')).toEqual(site.es.menu.pricing);
  });

  it('the menu as the header draws it, with the API link and Projects handled as in English', () => {
    const es = siteNavGroups({ projectsLive: true, apiOrigin: 'https://api.example', locale: 'es' });
    expect(es.map((g) => g.label)).toEqual(['Productos', 'Soluciones', 'Desarrolladores', 'Recursos']);
    const all = es.flatMap((g) => g.items);
    expect(all.map((i) => i.label)).toEqual(menuLinks(site.es.menu).map((i) => i.label));
    expect(all.find((i) => i.label === 'Referencia de la API')?.href).toBe('https://api.example/api/ap2/settle/doc');
    expect(all.find((i) => i.href === '/stabledrop-payment-flow.html')?.isStatic).toBe(true);
    const hidden = siteNavGroups({ projectsLive: false, apiOrigin: 'https://api.example', locale: 'es' }).flatMap((g) => g.items);
    expect(hidden.some((i) => i.href === '/projects')).toBe(false);
    // No language given is English, as before.
    expect(siteNavGroups({ projectsLive: true, apiOrigin: 'https://api.example' }).map((g) => g.label)).toEqual(site.menu.groups.map((g) => g.label));
  });

  it('the homepage and its footer', () => {
    expect(homeWords('es')).toEqual(site.es.home);
    expect(homeWords('en')).toEqual(site.home);
    expect(footerLinks('es')).toEqual(site.es.landingFooter.links);
  });

  it('through the language the page is in, and holds none of the Spanish in its own source', () => {
    const source = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
    ['components/home/HomeBody.tsx', 'components/home/HomeFrame.tsx', 'components/landing-test/LandingFooter.tsx', 'components/layout/SiteNav.tsx'].forEach((file) => {
      expect(source(file)).toContain('usePageLocale');
    });
    expect(source('components/landing-test/content.ts')).not.toContain(site.es.home.why.reasons[0].text);
    expect(source('components/landing-test/content.ts')).not.toContain('Productos');
    expect(source('components/layout/siteNavLinks.ts')).not.toContain('Productos');
  });
});
