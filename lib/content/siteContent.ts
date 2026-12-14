import { Checker, isSafeHref } from './checker';
import type { FaqContent, FaqItem } from '@/config/faq/types';

/**
 * The words that are not a landing page: the homepage, the FAQ, the menu and the footers.
 *
 * They live in conduit-ucpi/site-content under site/, beside the landing pages (pages/), and are
 * read as data the same way: each file is exactly the shape below, with no unknown field, and
 * every link is a /path, an https:// address or a mailto: (CONTENT_REPO_PLAN.md, step 5).
 *
 * | File | What it is |
 * |---|---|
 * | site/home.json | the homepage (components/home) |
 * | site/faq.en.json, site/faq.es.json | the /faq page, one file per language |
 * | site/menu.json | the menu in the header of every page |
 * | site/footer.json | the footer of the app's pages, in each language, and the homepage's |
 * | site/menu.es.json, site/home.es.json, site/footer.landing.es.json | the menu, the homepage and the homepage's footer in Spanish |
 *
 * ⚠️ A SPANISH FILE IS THE SAME PAGE IN OTHER WORDS. It has the links of its English file, in the
 *    same order and opening the same way (sameLinks below); only the text differs. The English
 *    files keep their plain names because the app released before 14 Dec 2026 reads them by name.
 *
 * ⚠️ THE FILES HOLD DATA, NEVER CODE. See ./types.ts: nothing here may become a way to put
 *    markup, a style or a script on a page. These are on EVERY page, signed-in ones included.
 *
 * No filesystem here: ./site.ts bundles the files and checks them with these, and ./siteFiles.ts
 * reads them from the checkout for the tests and scripts.
 */

export interface SiteLink {
  label: string;
  href: string;
}

export interface MenuLink extends SiteLink {
  description?: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** A page served from /public: a full page load, not client-side routing. */
  static?: boolean;
}

export interface MenuColumn {
  heading: string;
  /** The column's own page, where it has one. */
  href?: string;
  items: MenuLink[];
}

export interface SiteMenu {
  groups: { label: string; columns: MenuColumn[] }[];
  /** Drawn in the bar itself, beside the groups. */
  pricing: SiteLink;
}

export interface SiteHome {
  seo: { title: string; description: string; keywords: string };
  /** The button that opens the ways in (components/layout/TryMenu). */
  tryLabel: string;
  hero: {
    headline: string;
    /** The rest of the headline, drawn in the accent colour. */
    headlineAccent: string;
    sub: string;
    demo: SiteLink;
    videoCaption: string;
  };
  why: { eyebrow: string; heading: string; reasons: { title: string; text: string; href: string; link: string }[] };
  pricing: { eyebrow: string; price: string; text: string; links: SiteLink[]; heading: string; sub: string };
  audiences: { eyebrow: string; heading: string; items: { label: string; href: string; text: string }[] };
}

/** The app footer's words. `copyright` has the blanks {year}, {company} and {chain}. */
export interface AppFooterWords {
  copyright: string;
  /** What {chain} says until the network's name is known. */
  genericChain: string;
  terms: string;
  privacy: string;
  cookieSettings: string;
  contact: string;
}

export interface SiteFooter {
  app: { en: AppFooterWords; es: AppFooterWords };
  /** The homepage's footer. `line` has the blank {brand}. */
  landing: { line: string; links: (SiteLink & { external?: boolean })[]; cookieSettings: string };
}

/** Where a menu link may start so that it leads to this environment's API (see siteNavLinks). */
export const API_PLACEHOLDER = '{api}';

function link(c: Checker, value: unknown, at: string): SiteLink {
  const o = c.object(value, at, ['label', 'href']);
  return { label: c.text(o.label, `${at}.label`), href: c.href(o.href, `${at}.href`) };
}

function seo(c: Checker, value: unknown): { title: string; description: string; keywords: string } {
  const o = c.object(value, 'seo', ['title', 'description', 'keywords']);
  return { title: c.text(o.title, 'seo.title'), description: c.text(o.description, 'seo.description'), keywords: c.text(o.keywords, 'seo.keywords') };
}

export function parseMenu(json: unknown, file: string): SiteMenu {
  const c = new Checker(file);
  const o = c.object(json, 'menu', ['groups', 'pricing']);
  /** A menu link alone may start with {api}: the rest is then a path on the API's host. */
  const menuHref = (value: unknown, at: string): string => {
    const href = c.text(value, at);
    const rest = href.startsWith(API_PLACEHOLDER) ? href.slice(API_PLACEHOLDER.length) : href;
    const safe = href === rest ? isSafeHref(href) : rest.startsWith('/') && isSafeHref(rest);
    if (!safe) c.fail(at, `is "${href}", which is not a /path, an https:// address or a mailto:`);
    return href;
  };
  return {
    groups: c.list(o.groups, 'groups', 1).map((g, gi) => {
      const group = c.object(g, `groups[${gi}]`, ['label', 'columns']);
      return {
        label: c.text(group.label, `groups[${gi}].label`),
        columns: c.list(group.columns, `groups[${gi}].columns`, 1).map((col, ci) => {
          const at = `groups[${gi}].columns[${ci}]`;
          const column = c.object(col, at, ['heading', 'items'], ['href']);
          return {
            heading: c.text(column.heading, `${at}.heading`),
            ...('href' in column ? { href: menuHref(column.href, `${at}.href`) } : {}),
            items: c.list(column.items, `${at}.items`, 1).map((item, ii) => {
              const where = `${at}.items[${ii}]`;
              const i = c.object(item, where, ['label', 'href'], ['description', 'external', 'static']);
              return {
                label: c.text(i.label, `${where}.label`),
                href: menuHref(i.href, `${where}.href`),
                ...('description' in i ? { description: c.text(i.description, `${where}.description`) } : {}),
                ...('external' in i ? { external: c.bool(i.external, `${where}.external`) } : {}),
                ...('static' in i ? { static: c.bool(i.static, `${where}.static`) } : {}),
              };
            }),
          };
        }),
      };
    }),
    pricing: link(c, o.pricing, 'pricing'),
  };
}

/** Every link of the menu, in order: each column's own page, then its links. */
export function menuLinks(menu: SiteMenu): MenuLink[] {
  return menu.groups.flatMap((g) => g.columns).flatMap((col) => [...(col.href ? [{ label: col.heading, href: col.href }] : []), ...col.items]);
}

export function parseHome(json: unknown, file: string): SiteHome {
  const c = new Checker(file);
  const o = c.object(json, 'home', ['seo', 'tryLabel', 'hero', 'why', 'pricing', 'audiences']);
  const hero = c.object(o.hero, 'hero', ['headline', 'headlineAccent', 'sub', 'demo', 'videoCaption']);
  const why = c.object(o.why, 'why', ['eyebrow', 'heading', 'reasons']);
  const pricing = c.object(o.pricing, 'pricing', ['eyebrow', 'price', 'text', 'links', 'heading', 'sub']);
  const audiences = c.object(o.audiences, 'audiences', ['eyebrow', 'heading', 'items']);
  return {
    seo: seo(c, o.seo),
    tryLabel: c.text(o.tryLabel, 'tryLabel'),
    hero: {
      headline: c.text(hero.headline, 'hero.headline'),
      headlineAccent: c.text(hero.headlineAccent, 'hero.headlineAccent'),
      sub: c.text(hero.sub, 'hero.sub'),
      demo: link(c, hero.demo, 'hero.demo'),
      videoCaption: c.text(hero.videoCaption, 'hero.videoCaption'),
    },
    why: {
      eyebrow: c.text(why.eyebrow, 'why.eyebrow'),
      heading: c.text(why.heading, 'why.heading'),
      reasons: c.list(why.reasons, 'why.reasons', 1).map((item, i) => {
        const at = `why.reasons[${i}]`;
        const r = c.object(item, at, ['title', 'text', 'href', 'link']);
        return { title: c.text(r.title, `${at}.title`), text: c.text(r.text, `${at}.text`), href: c.href(r.href, `${at}.href`), link: c.text(r.link, `${at}.link`) };
      }),
    },
    pricing: {
      eyebrow: c.text(pricing.eyebrow, 'pricing.eyebrow'),
      price: c.text(pricing.price, 'pricing.price'),
      text: c.text(pricing.text, 'pricing.text'),
      links: c.list(pricing.links, 'pricing.links').map((item, i) => link(c, item, `pricing.links[${i}]`)),
      heading: c.text(pricing.heading, 'pricing.heading'),
      sub: c.text(pricing.sub, 'pricing.sub'),
    },
    audiences: {
      eyebrow: c.text(audiences.eyebrow, 'audiences.eyebrow'),
      heading: c.text(audiences.heading, 'audiences.heading'),
      items: c.list(audiences.items, 'audiences.items', 1).map((item, i) => {
        const at = `audiences.items[${i}]`;
        const a = c.object(item, at, ['label', 'href', 'text']);
        return { label: c.text(a.label, `${at}.label`), href: c.href(a.href, `${at}.href`), text: c.text(a.text, `${at}.text`) };
      }),
    },
  };
}

export function parseFooter(json: unknown, file: string): SiteFooter {
  const c = new Checker(file);
  const o = c.object(json, 'footer', ['app', 'landing']);
  const app = c.object(o.app, 'app', ['en', 'es']);
  const words = (value: unknown, at: string): AppFooterWords => {
    const w = c.object(value, at, ['copyright', 'genericChain', 'terms', 'privacy', 'cookieSettings', 'contact']);
    return {
      copyright: c.text(w.copyright, `${at}.copyright`),
      genericChain: c.text(w.genericChain, `${at}.genericChain`),
      terms: c.text(w.terms, `${at}.terms`),
      privacy: c.text(w.privacy, `${at}.privacy`),
      cookieSettings: c.text(w.cookieSettings, `${at}.cookieSettings`),
      contact: c.text(w.contact, `${at}.contact`),
    };
  };
  return { app: { en: words(app.en, 'app.en'), es: words(app.es, 'app.es') }, landing: landingFooter(c, o.landing, 'landing.') };
}

export type LandingFooter = SiteFooter['landing'];

function landingFooter(c: Checker, value: unknown, prefix: string): LandingFooter {
  const landing = c.object(value, prefix ? prefix.slice(0, -1) : 'footer', ['line', 'links', 'cookieSettings']);
  return {
    line: c.text(landing.line, `${prefix}line`),
    links: c.list(landing.links, `${prefix}links`, 1).map((item, i) => {
      const at = `${prefix}links[${i}]`;
      const l = c.object(item, at, ['label', 'href'], ['external']);
      return {
        label: c.text(l.label, `${at}.label`),
        href: c.href(l.href, `${at}.href`),
        ...('external' in l ? { external: c.bool(l.external, `${at}.external`) } : {}),
      };
    }),
    cookieSettings: c.text(landing.cookieSettings, `${prefix}cookieSettings`),
  };
}

/** The homepage's footer in another language: a file that is only that footer. */
export function parseLandingFooter(json: unknown, file: string): LandingFooter {
  return landingFooter(new Checker(file), json, '');
}

/** One language's /faq page. The shape, and what an answer's Markdown may hold, is config/faq/types.ts. */
export function parseFaq(json: unknown, file: string): FaqContent {
  const c = new Checker(file);
  const o = c.object(json, 'faq', ['seo', 'hero', 'sections', 'more', 'footer', 'contractAddress']);
  const hero = c.object(o.hero, 'hero', ['eyebrow', 'heading']);
  const more = c.object(o.more, 'more', ['eyebrow', 'heading', 'body']);
  const footer = c.object(o.footer, 'footer', ['home', 'support']);
  const contractAddress = c.object(o.contractAddress, 'contractAddress', ['label', 'note']);
  return {
    seo: seo(c, o.seo),
    hero: { eyebrow: c.text(hero.eyebrow, 'hero.eyebrow'), heading: c.text(hero.heading, 'hero.heading') },
    sections: c.list(o.sections, 'sections', 1).map((s, si) => {
      const section = c.object(s, `sections[${si}]`, ['id', 'eyebrow', 'heading', 'items']);
      return {
        id: c.anchor(section.id, `sections[${si}].id`),
        eyebrow: c.text(section.eyebrow, `sections[${si}].eyebrow`),
        heading: c.text(section.heading, `sections[${si}].heading`),
        items: c.list(section.items, `sections[${si}].items`, 1).map((item, ii): FaqItem => {
          const at = `sections[${si}].items[${ii}]`;
          const i = c.object(item, at, ['id', 'q', 'a'], ['showContractAddress']);
          return {
            id: c.anchor(i.id, `${at}.id`),
            q: c.text(i.q, `${at}.q`),
            a: c.markdown(i.a, `${at}.a`),
            ...('showContractAddress' in i ? { showContractAddress: c.bool(i.showContractAddress, `${at}.showContractAddress`) } : {}),
          };
        }),
      };
    }),
    more: { eyebrow: c.text(more.eyebrow, 'more.eyebrow'), heading: c.text(more.heading, 'more.heading'), body: c.markdown(more.body, 'more.body') },
    footer: { home: c.text(footer.home, 'footer.home'), support: c.text(footer.support, 'footer.support') },
    contractAddress: { label: c.text(contractAddress.label, 'contractAddress.label'), note: c.text(contractAddress.note, 'contractAddress.note') },
  };
}

/** The words that come in more than one language as whole files. */
export interface SiteWords {
  menu: SiteMenu;
  home: SiteHome;
  landingFooter: LandingFooter;
}

export interface SiteContent {
  faq: { en: FaqContent; es: FaqContent };
  /** In English. Spanish is `es`. */
  menu: SiteMenu;
  home: SiteHome;
  footer: SiteFooter;
  /** The menu, the homepage and the homepage's footer in Spanish. */
  es: SiteWords;
}

/** The files, by name, as they are in site/ of the content repository. */
export const SITE_FILES = ['faq.en.json', 'faq.es.json', 'footer.json', 'footer.landing.es.json', 'home.es.json', 'home.json', 'menu.es.json', 'menu.json'] as const;

export type SiteLocale = 'en' | 'es';

/** The menu, the homepage and its footer in the language asked for; English for any other. */
export function wordsIn(site: SiteContent, locale: string): SiteWords {
  return locale === 'es' ? site.es : { menu: site.menu, home: site.home, landingFooter: site.footer.landing };
}

/**
 * Holds a translated file to its English one: the same links, in the same order, opening the
 * same way. `links` lists each as [where it is, what it must equal].
 */
function sameLinks(file: string, english: string, theirs: [string, unknown][], ours: [string, unknown][]): void {
  const c = new Checker(file);
  if (theirs.length !== ours.length) {
    c.fail('links', `has ${theirs.length} where ${english} has ${ours.length}: a translation has the same links as the English file, in the same order`);
  }
  theirs.forEach(([at, value], i) => {
    if (value !== ours[i][1]) c.fail(at, `is ${JSON.stringify(value)} where ${english} has ${JSON.stringify(ours[i][1])}: a translation changes the words, never where a link leads or how it opens`);
  });
}

const menuShape = (menu: SiteMenu): [string, unknown][] => [
  ['groups', menu.groups.length],
  ...menu.groups.flatMap((g, gi): [string, unknown][] => [
    [`groups[${gi}].columns`, g.columns.length],
    ...g.columns.flatMap((col, ci): [string, unknown][] => {
      const at = `groups[${gi}].columns[${ci}]`;
      return [
        [`${at}.href`, col.href],
        [`${at}.items`, col.items.length],
        ...col.items.flatMap((item, ii): [string, unknown][] => [
          [`${at}.items[${ii}].href`, item.href],
          [`${at}.items[${ii}].external`, item.external],
          [`${at}.items[${ii}].static`, item.static],
          [`${at}.items[${ii}].description`, 'description' in item],
        ]),
      ];
    }),
  ]),
  ['pricing.href', menu.pricing.href],
];

const homeShape = (home: SiteHome): [string, unknown][] => [
  ['hero.demo.href', home.hero.demo.href],
  ['why.reasons', home.why.reasons.length],
  ...home.why.reasons.map((r, i): [string, unknown] => [`why.reasons[${i}].href`, r.href]),
  ['pricing.price', home.pricing.price],
  ['pricing.links', home.pricing.links.length],
  ...home.pricing.links.map((l, i): [string, unknown] => [`pricing.links[${i}].href`, l.href]),
  ['audiences.items', home.audiences.items.length],
  ...home.audiences.items.map((a, i): [string, unknown] => [`audiences.items[${i}].href`, a.href]),
];

const footerShape = (footer: LandingFooter): [string, unknown][] => [
  ['line', footer.line.includes('{brand}')],
  ['links', footer.links.length],
  ...footer.links.flatMap((l, i): [string, unknown][] => [[`links[${i}].href`, l.href], [`links[${i}].external`, l.external]]),
];

/** All the files as the site's words, or an error naming the file and the field that is wrong. */
export function parseSiteContent(files: Record<(typeof SITE_FILES)[number], unknown>): SiteContent {
  const menu = parseMenu(files['menu.json'], 'site/menu.json');
  const home = parseHome(files['home.json'], 'site/home.json');
  const footer = parseFooter(files['footer.json'], 'site/footer.json');
  const es: SiteWords = {
    menu: parseMenu(files['menu.es.json'], 'site/menu.es.json'),
    home: parseHome(files['home.es.json'], 'site/home.es.json'),
    landingFooter: parseLandingFooter(files['footer.landing.es.json'], 'site/footer.landing.es.json'),
  };
  sameLinks('site/menu.es.json', 'site/menu.json', menuShape(es.menu), menuShape(menu));
  sameLinks('site/home.es.json', 'site/home.json', homeShape(es.home), homeShape(home));
  sameLinks('site/footer.landing.es.json', 'site/footer.json', footerShape(es.landingFooter), footerShape(footer.landing));
  return {
    faq: { en: parseFaq(files['faq.en.json'], 'site/faq.en.json'), es: parseFaq(files['faq.es.json'], 'site/faq.es.json') },
    menu,
    home,
    footer,
    es,
  };
}
