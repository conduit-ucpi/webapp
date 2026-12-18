#!/usr/bin/env node
/**
 * Writes public/sitemap.xml at build time.
 *
 * This used to be pages/sitemap.xml.tsx, rendering the XML per request via
 * getServerSideProps — which a static export cannot do. Emitting a real file into
 * public/ works identically for both builds: the box serves it as a static asset,
 * and the export copies it into the bundle.
 *
 * `lastmod` is therefore the build time rather than the request time, which is
 * closer to the truth anyway — the pages only change when a build ships.
 *
 * Spanish has addresses of its own under /es (lib/content/addresses.ts, 15 Dec 2026): the
 * homepage, /faq and every landing page whose Spanish is fit to show. Each is listed, and both
 * addresses of a pair name each other (xhtml:link hreflang), which is how a search engine learns
 * that /es/pricing is /pricing in Spanish and not a copy of it.
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://stabledrop.me';
const PAGES_DIR = path.join(__dirname, '..', 'pages');
// The landing pages: one file is one page, at the address the file sits at (lib/content). They
// are fetched from conduit-ucpi/site-content into content/, or read from CONTENT_DIR if set.
const CONTENT_DIR = path.join(process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(__dirname, '..', 'content'), 'pages');

/*
 * Every page under pages/ and every content file under content/pages/ goes in, so a new page is
 * listed without anyone remembering to.
 * Left out: API routes, _app/_document, dynamic routes, any page that says `noindex`, and the
 * pages below, which are only reached signed in, from a link, or by a partner's embed.
 */
const PRIVATE = new Set([
  '/admin', '/admin/email', '/api-keys', '/myAPIAccessCode', '/sd-reporting', '/report-recorder',
  '/dashboard', // robots.txt disallows it
  '/contract-pay', '/contract-create', // need a contract id; contract-create is the embed
  '/disputes', '/offers', '/liquidity',
  '/email-verification', '/verify-email', '/onramp-return', '/offramp-return',
  '/b2b', '/p2p', // the /sell page under other names
  '/projects', '/projects/create',
  '/a', '/b', // the homepage's variants (config/homeVariants.ts); their canonical is /
  '/shopify/embedded', '/shopify/install-button', '/shopify/merchant-settings', '/shopify/setup-required',
  '/shopify/quick-checkout', // forwards the Shopify button to the API; nothing to read
]);

// Anything not named here gets 0.6 / weekly.
const RANKING = {
  '': ['1.0', 'daily'],
  '/how-it-works': ['0.9', 'weekly'],
  '/faq': ['0.9', 'weekly'],
  '/dispute-policy': ['0.9', 'weekly'],
  '/merchant-savings-calculator': ['0.9', 'weekly'],
  '/merchant': ['0.8', 'weekly'],
  '/sell': ['0.8', 'weekly'],
  '/integrate': ['0.8', 'weekly'],
  '/plugins': ['0.8', 'weekly'],
  '/plugin': ['0.8', 'weekly'],
  '/shopify': ['0.8', 'weekly'],
  '/privacy-policy': ['0.5', 'monthly'],
  '/terms-of-service': ['0.5', 'monthly'],
  '/white-label': ['0.6', 'monthly'],
};

function pagesUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'api' && dir === PAGES_DIR ? [] : pagesUnder(full);
    return /\.(tsx|ts|jsx|js|mdx)$/.test(entry.name) ? [full] : [];
  });
}

function contentUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return contentUnder(full);
    // name.es.json is the page beside it in Spanish (lib/content/landingPages.ts), at the same
    // address: it is not a page of its own.
    return entry.name.endsWith('.json') && !entry.name.endsWith('.es.json') ? [full] : [];
  });
}

/*
 * Which landing pages have a Spanish page at /es/<path>.
 *
 * ⚠️ THE SAME RULES AS reviewSpanishLandingPages (lib/content/landingPages.ts), which decides
 *    which Spanish pages are BUILT and cannot be called from here (TypeScript; this runs before
 *    the build). A page is listed when name.es.json is beside it, is not older than it, and is
 *    the same page: the same anchors, table sizes, link targets and related pages. Change one
 *    and change the other: __tests__/config/sitemap-spanish.test.ts holds them together.
 */
const LINK = /\]\(([^)\s]+)\)/g;
const linksIn = (text) => Array.from(String(text).matchAll(LINK), (m) => m[1]).join(' ');
function shapeOf(page) {
  return JSON.stringify([
    page.breadcrumbs.map((b) => b.href),
    linksIn(page.lead),
    page.sections.map((sec) => [sec.id, linksIn(sec.body), sec.table ? [sec.table.head.length, sec.table.rows.map((row) => row.map(linksIn).join(' '))] : null]),
    page.faq.map((f) => [f.id, linksIn(f.a)]),
    page.actions.map((a) => a.href),
    page.related,
  ]);
}

function spanishLandingPaths(dir = CONTENT_DIR) {
  return contentUnder(dir).sort().flatMap((file) => {
    const spanishFile = file.replace(/\.json$/, '.es.json');
    if (!fs.existsSync(spanishFile)) return [];
    try {
      const english = JSON.parse(fs.readFileSync(file, 'utf8'));
      const spanish = JSON.parse(fs.readFileSync(spanishFile, 'utf8'));
      if (typeof spanish.updated !== 'string' || spanish.updated < english.updated) return [];
      if (shapeOf(spanish) !== shapeOf(english)) return [];
    } catch {
      return [];
    }
    return ['/' + path.relative(dir, file).replace(/\.json$/, '').split(path.sep).join('/')];
  });
}

const SPANISH = '/es';
const englishOf = (route) => (route === SPANISH ? '' : route.slice(SPANISH.length));
const isSpanish = (route) => route === SPANISH || route.startsWith(`${SPANISH}/`);

/** Every address the sitemap lists, ranked, with the other language's address where there is one. */
function sitemapPages({ staticPages, contentPages, spanish }) {
  const all = [...staticPages, ...contentPages, ...spanish.map((route) => `${SPANISH}${route}`)];
  const listed = new Set(all);
  return all
    .map((route) => {
      const english = isSpanish(route) ? englishOf(route) : route;
      const [priority, changefreq] = RANKING[english] ?? ['0.6', 'weekly'];
      const pair = listed.has(english) && listed.has(`${SPANISH}${english}`) ? { en: english, es: `${SPANISH}${english}` } : null;
      return { path: route, priority, changefreq, pair };
    })
    .sort((a, b) => b.priority - a.priority || a.path.localeCompare(b.path));
}

function sitemapXml(pages, lastmod) {
  const alternates = (pair) => (pair ? `
           <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}${pair.en}/"/>
           <xhtml:link rel="alternate" hreflang="es" href="${BASE_URL}${pair.es}/"/>
           <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}${pair.en}/"/>` : '');
  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
     ${pages
       .map((page) => `
       <url>
           <loc>${BASE_URL}${page.path}/</loc>${alternates(page.pair)}
           <lastmod>${lastmod}</lastmod>
           <changefreq>${page.changefreq}</changefreq>
           <priority>${page.priority}</priority>
       </url>
     `)
       .join('')}
   </urlset>
 `;
}

function main() {
  // A server build told to leave the content out (CONTENT_PAGES=off, see pages/[...slug].tsx) serves
  // none of these pages and must not need the folder. The static export always lists them.
  const withContent = process.env.STATIC_EXPORT === 'true' || process.env.CONTENT_PAGES !== 'off';

  if (withContent && !fs.existsSync(CONTENT_DIR)) {
    console.error(`The landing pages are not here (${CONTENT_DIR}). Run "npm run content" to fetch them, or point CONTENT_DIR at a checkout.`);
    process.exit(1);
  }

  const contentPages = (withContent ? contentUnder(CONTENT_DIR) : [])
    .map((file) => '/' + path.relative(CONTENT_DIR, file).replace(/\.json$/, '').split(path.sep).join('/'));

  // pages/es/index.tsx and pages/es/faq.tsx are found here like any other page.
  const staticPages = pagesUnder(PAGES_DIR)
    .map((file) => {
      const route = '/' + path.relative(PAGES_DIR, file).replace(/\.(tsx|ts|jsx|js|mdx)$/, '').split(path.sep).join('/');
      return { file, route: route.replace(/\/index$/, '').replace(/^\/$/, '') };
    })
    .filter(({ file, route }) =>
      !/\/_[^/]*$/.test(route) &&
      !route.includes('[') &&
      !PRIVATE.has(route) &&
      !/noindex/.test(fs.readFileSync(file, 'utf8'))
    )
    .map(({ route }) => route);

  const pages = sitemapPages({ staticPages, contentPages, spanish: withContent ? spanishLandingPaths() : [] });
  const out = path.join(__dirname, '..', 'public', 'sitemap.xml');
  fs.writeFileSync(out, sitemapXml(pages, new Date().toISOString()));
  console.log(`sitemap: wrote ${pages.length} urls (${pages.filter((p) => isSpanish(p.path)).length} in Spanish) -> public/sitemap.xml`);
}

// Run as the build step; required by its test.
if (require.main === module) main();

module.exports = { spanishLandingPaths, sitemapPages, sitemapXml };
