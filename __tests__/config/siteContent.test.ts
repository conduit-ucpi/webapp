/**
 * @jest-environment node
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { parseFaq, parseFooter, parseHome, parseMenu, menuLinks } from '@/lib/content/siteContent';
import { contentSiteDir, loadSiteContent, SITE_FILES } from '@/lib/content/siteFiles';
import { loadLandingPages } from '@/lib/content/landingPages';
import { faqEn } from '@/config/faq/en';
import { faqEs } from '@/config/faq/es';
import { FOOTER_LINKS, HOME_AUDIENCES, HOME_REASONS, NAV_GROUPS, NAV_PRICING, TRY_LABEL } from '@/components/landing-test/content';
import { siteNavGroups } from '@/components/layout/siteNavLinks';
import { pagesEn } from '@/config/locales/en';
import { pagesEs } from '@/config/locales/es';

/*
 * The words every page carries (the menu and the footers) and the two pages that are not landing
 * pages (the homepage and the FAQ) live in conduit-ucpi/site-content, under site/, beside the
 * landing pages (CONTENT_REPO_PLAN.md, step 5). These hold the files in that repository to their
 * shape, and the app to reading them and nothing else.
 *
 * Run by `npm run check-content`, so by the content repository's own pull-request check and by
 * every build that publishes.
 */

const ROOT = path.join(__dirname, '..', '..');
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(contentSiteDir(), name), 'utf8'));
const site = loadSiteContent();

describe('the files in the content repository', () => {
  it('are all there, and nothing else is', () => {
    expect(fs.readdirSync(contentSiteDir()).sort()).toEqual([...SITE_FILES].sort());
  });

  it('are each exactly what the app draws', () => {
    expect(site.faq.en.sections.length).toBeGreaterThan(3);
    expect(site.faq.es.sections.length).toBe(site.faq.en.sections.length);
    expect(site.menu.groups.map((g) => g.label)).toEqual(['Products', 'Solutions', 'Developers', 'Resources']);
    expect(site.home.why.reasons).toHaveLength(4);
    expect(site.footer.landing.links.length).toBeGreaterThan(3);
  });

  it('give the Spanish footer the same blanks to fill as the English one', () => {
    const blanks = (text: string) => (text.match(/\{[a-z]+\}/g) ?? []).sort();
    (Object.keys(site.footer.app.en) as (keyof typeof site.footer.app.en)[]).forEach((key) => {
      expect(blanks(site.footer.app.es[key])).toEqual(blanks(site.footer.app.en[key]));
    });
    expect(blanks(site.footer.app.en.copyright)).toEqual(['{chain}', '{company}', '{year}']);
    expect(blanks(site.footer.landing.line)).toEqual(['{brand}']);
  });

  it('link the menu, the homepage and the footer only to pages that exist', () => {
    const landing = new Set(loadLandingPages().map((p) => p.path));
    const exists = (href: string) => {
      const [file] = href.split('#');
      if (file === '/') return true;
      if (landing.has(file)) return true;
      if (file.endsWith('.html')) return fs.existsSync(path.join(ROOT, 'public', file));
      return ['.tsx', '/index.tsx', '/[[...path]].tsx'].some((suffix) => fs.existsSync(path.join(ROOT, 'pages', `${file}${suffix}`)));
    };
    const hrefs = [
      ...menuLinks(site.menu).map((l) => l.href),
      site.menu.pricing.href,
      site.home.hero.demo.href,
      ...site.home.why.reasons.map((r) => r.href),
      ...site.home.pricing.links.map((l) => l.href),
      ...site.home.audiences.items.map((a) => a.href),
      ...site.footer.landing.links.map((l) => l.href),
    ].filter((href) => href.startsWith('/'));
    expect(hrefs.length).toBeGreaterThan(50);
    expect(hrefs.filter((href) => !exists(href))).toEqual([]);
  });

  it('fit the homepage in a search result', () => {
    expect(site.home.seo.title.length).toBeLessThanOrEqual(65);
    expect(site.home.seo.description.length).toBeLessThanOrEqual(165);
  });
});

describe('a file that is not exactly what the app draws is refused, by name and field', () => {
  const changed = (name: string, change: (json: any) => void) => {
    const json = read(name);
    change(json);
    return json;
  };

  it('refuses a field the page does not have', () => {
    expect(() => parseHome(changed('home.json', (j) => { j.script = 'x'; }), 'site/home.json'))
      .toThrow('site/home.json: home.script is not a field');
    expect(() => parseMenu(changed('menu.json', (j) => { j.groups[0].columns[0].items[0].onClick = 'x'; }), 'site/menu.json'))
      .toThrow('site/menu.json: groups[0].columns[0].items[0].onClick is not a field');
  });

  it('refuses a missing field', () => {
    expect(() => parseFooter(changed('footer.json', (j) => { delete j.app.es.contact; }), 'site/footer.json'))
      .toThrow('site/footer.json: app.es.contact is missing');
    expect(() => parseFaq(changed('faq.en.json', (j) => { delete j.sections[0].items[0].a; }), 'site/faq.en.json'))
      .toThrow('site/faq.en.json: sections[0].items[0].a is missing');
  });

  it('refuses a link that is not a page, an https address or an email, wherever it is', () => {
    expect(() => parseMenu(changed('menu.json', (j) => { j.groups[0].columns[0].items[0].href = 'javascript:alert(1)'; }), 'site/menu.json'))
      .toThrow('groups[0].columns[0].items[0].href is "javascript:alert(1)"');
    expect(() => parseHome(changed('home.json', (j) => { j.pricing.links[0].href = '//evil.example'; }), 'site/home.json'))
      .toThrow('pricing.links[0].href is "//evil.example"');
    expect(() => parseFooter(changed('footer.json', (j) => { j.landing.links[0].href = 'http://plain.example'; }), 'site/footer.json'))
      .toThrow('landing.links[0].href is "http://plain.example"');
    expect(() => parseFaq(changed('faq.en.json', (j) => { j.sections[0].items[0].a = 'See [this](javascript:x)'; }), 'site/faq.en.json'))
      .toThrow('sections[0].items[0].a links to "javascript:x"');
  });

  it('lets a menu link start at this environment\'s API, and nothing else do so', () => {
    const api = menuLinks(site.menu).filter((l) => l.href.startsWith('{api}'));
    expect(api.map((l) => l.href)).toEqual(['{api}/api/ap2/settle/doc']);
    expect(() => parseMenu(changed('menu.json', (j) => { j.groups[0].columns[0].items[0].href = '{api}evil.example'; }), 'site/menu.json'))
      .toThrow('groups[0].columns[0].items[0].href is "{api}evil.example"');
    expect(() => parseHome(changed('home.json', (j) => { j.pricing.links[0].href = '{api}/api/docs'; }), 'site/home.json'))
      .toThrow('pricing.links[0].href is "{api}/api/docs"');
  });

  it('refuses empty text and a wrong kind of value', () => {
    expect(() => parseHome(changed('home.json', (j) => { j.hero.sub = ' '; }), 'site/home.json')).toThrow('hero.sub must be text, and not empty');
    expect(() => parseMenu(changed('menu.json', (j) => { j.groups[0].columns[0].items[0].external = 'yes'; }), 'site/menu.json'))
      .toThrow('groups[0].columns[0].items[0].external must be true or false');
    expect(() => parseFaq(changed('faq.en.json', (j) => { j.sections[0].items[0].id = 'Not An Anchor'; }), 'site/faq.en.json'))
      .toThrow('sections[0].items[0].id is "Not An Anchor"');
  });
});

describe('the app shows these words and keeps no copy of its own', () => {
  it('the FAQ, in both languages', () => {
    expect(faqEn).toEqual(site.faq.en);
    expect(faqEs).toEqual(site.faq.es);
  });

  it('the menu: every group, column and link, in order', () => {
    expect(NAV_GROUPS.map((g) => g.label)).toEqual(site.menu.groups.map((g) => g.label));
    expect(NAV_GROUPS.flatMap((g) => g.columns ?? []).flatMap((c) => c.items.map((i) => i.label)))
      .toEqual(site.menu.groups.flatMap((g) => g.columns).flatMap((c) => c.items.map((i) => i.label)));
    expect(NAV_PRICING).toEqual(site.menu.pricing);
  });

  it('the menu as the header draws it: the API link at this environment, a static page as a full load', () => {
    const groups = siteNavGroups({ projectsLive: true, apiOrigin: 'https://api.example' });
    const all = groups.flatMap((g) => g.items);
    expect(all.find((i) => i.label === 'API reference')?.href).toBe('https://api.example/api/ap2/settle/doc');
    expect(all.find((i) => i.href === '/stabledrop-payment-flow.html')?.isStatic).toBe(true);
    expect(all.find((i) => i.href === '/faq')?.isStatic).toBeUndefined();
    expect(all.map((i) => i.label)).toEqual(menuLinks(site.menu).map((i) => i.label));
    const hidden = siteNavGroups({ projectsLive: false, apiOrigin: 'https://api.example' }).flatMap((g) => g.items);
    expect(hidden.some((i) => i.href === '/projects')).toBe(false);
  });

  it('the homepage', () => {
    expect(HOME_REASONS).toEqual(site.home.why.reasons);
    expect(HOME_AUDIENCES).toEqual(site.home.audiences.items);
    expect(TRY_LABEL).toBe(site.home.tryLabel);
    const body = fs.readFileSync(path.join(ROOT, 'components/home/HomeBody.tsx'), 'utf8');
    const frame = fs.readFileSync(path.join(ROOT, 'components/home/HomeFrame.tsx'), 'utf8');
    [site.home.hero.sub, site.home.why.heading, site.home.pricing.text, site.home.pricing.heading, site.home.audiences.heading].forEach((words) => {
      expect(body).not.toContain(words);
    });
    expect(frame).not.toContain(site.home.seo.title);
  });

  it('the footers', () => {
    expect(FOOTER_LINKS).toEqual(site.footer.landing.links);
    (['copyright', 'genericChain', 'terms', 'privacy', 'cookieSettings', 'contact'] as const).forEach((key) => {
      expect((pagesEn as Record<string, string>)[`footer.${key}`]).toBe(site.footer.app.en[key]);
      expect((pagesEs as Record<string, string>)[`footer.${key}`]).toBe(site.footer.app.es[key]);
    });
    const landingFooter = fs.readFileSync(path.join(ROOT, 'components/landing-test/LandingFooter.tsx'), 'utf8');
    expect(landingFooter).not.toContain('Company No.');
    expect(landingFooter).not.toContain('Cookie settings');
  });

  it('holds none of the words in its own source', () => {
    const source = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(source('config/faq/en.ts')).not.toContain(site.faq.en.sections[0].items[0].q);
    expect(source('config/faq/es.ts')).not.toContain(site.faq.es.sections[0].items[0].q);
    expect(source('components/landing-test/content.ts')).not.toContain(site.menu.groups[0].columns[0].items[0].description);
    expect(source('components/landing-test/content.ts')).not.toContain(site.home.why.reasons[0].text);
    expect(source('components/layout/siteNavLinks.ts')).not.toContain('Savings calculator');
    expect(source('config/locales/en.ts')).not.toContain(site.footer.app.en.copyright);
    expect(source('config/locales/es.ts')).not.toContain(site.footer.app.es.copyright);
  });
});

describe('scripts/sync-site-content.js, which hands the files to the build', () => {
  const script = path.join(ROOT, 'scripts', 'sync-site-content.js');
  const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'site-content-'));
  const run = (env: Record<string, string>) =>
    execFileSync('node', [script], { env: { ...process.env, ...env }, stdio: 'pipe' }).toString();

  it('copies the files from the checkout CONTENT_DIR names, and removes what is no longer there', () => {
    const content = tmp();
    const to = tmp();
    fs.mkdirSync(path.join(content, 'site'));
    SITE_FILES.forEach((name) => fs.writeFileSync(path.join(content, 'site', name), `{"from":"${name}"}`));
    fs.writeFileSync(path.join(to, 'old.json'), '{}');
    run({ CONTENT_DIR: content, SITE_DATA_DIR: to });
    expect(fs.readdirSync(to).sort()).toEqual([...SITE_FILES].sort());
    expect(fs.readFileSync(path.join(to, 'home.json'), 'utf8')).toBe('{"from":"home.json"}');
  });

  it('stops, saying where they live, when the checkout has none', () => {
    const content = tmp();
    let message = '';
    try {
      run({ CONTENT_DIR: content, SITE_DATA_DIR: tmp() });
    } catch (e) {
      message = String((e as { stderr?: Buffer }).stderr);
    }
    expect(message).toContain('conduit-ucpi/site-content');
    expect(message).toContain('npm run content');
  });
});
