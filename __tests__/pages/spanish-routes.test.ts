/**
 * @jest-environment node
 */
/**
 * The Spanish addresses (15 Dec 2026): /es, /es/faq and /es/<landing page>, each a page of its
 * own in the HTML as served, beside the English one (lib/content/addresses.ts).
 */
import path from 'path';
import * as english from '@/pages/[...slug]';
import * as spanish from '@/pages/es/[...slug]';
import { getStaticProps as homeProps } from '../../pages/index';
import { getStaticProps as spanishHomeProps } from '../../pages/es/index';
import { getStaticProps as faqProps } from '../../pages/faq';
import { getStaticProps as spanishFaqProps } from '../../pages/es/faq';
import { assertNoRouteCollisions, loadLandingPages, loadSpanishLandingPages } from '@/lib/content/landingPages';
import type { LandingPage } from '@/lib/content/types';

const ENV = { ...process.env };
afterEach(() => { process.env = { ...ENV }; });

const props = async (get: (ctx: any) => any, slug?: string[]) => (await get(slug ? { params: { slug } } : {})).props;

it('makes a Spanish page for every landing page whose Spanish is fit to show', async () => {
  delete process.env.CONTENT_PAGES;
  const result = await spanish.getStaticPaths({});
  expect(result.fallback).toBe(false);
  expect(result.paths).toHaveLength(loadSpanishLandingPages().length);
  expect(result.paths).toContainEqual({ params: { slug: ['for', 'merchants', 'stop-chargebacks'] } });
});

it('makes none in a server build told to leave the content out', async () => {
  process.env.CONTENT_PAGES = 'off';
  delete process.env.STATIC_EXPORT;
  expect(await spanish.getStaticPaths({})).toEqual({ paths: [], fallback: false });
});

it('hands the Spanish page its Spanish words, its two addresses, and every page a link can lead to in Spanish', async () => {
  const got = await props(spanish.getStaticProps, ['pricing']);
  expect(got.page.path).toBe('/pricing');
  expect(got.page.eyebrow).toBe('Precios');
  expect(got.es).toBeUndefined();
  expect(got.address.locale).toBe('es');
  expect(got.address.alternate).toEqual({ en: '/pricing', es: '/es/pricing' });
  expect(got.address.spanish).toEqual(expect.arrayContaining(['/', '/faq', '/pricing', '/for/merchants']));
  // The pages it points to are named in Spanish.
  const named = new Map(loadSpanishLandingPages().map((p) => [p.path, p.heading]));
  expect(got.related.length).toBeGreaterThan(0);
  got.related.forEach((r: { path: string; heading: string }) => expect(r.heading).toBe(named.get(r.path)));
});

it('is not found where there is no Spanish', async () => {
  expect(await spanish.getStaticProps({ params: { slug: ['no', 'such', 'page'] } })).toEqual({ notFound: true });
});

it('tells the English landing page where its Spanish is', async () => {
  const got = await props(english.getStaticProps, ['pricing']);
  expect(got.page.eyebrow).toBe('Pricing');
  expect(got.address).toEqual({ locale: 'en', alternate: { en: '/pricing', es: '/es/pricing' } });
});

it('gives the homepage and the FAQ an address in each language', async () => {
  expect((await props(homeProps)).address).toEqual({ locale: 'en', alternate: { en: '/', es: '/es' } });
  expect((await props(faqProps)).address).toEqual({ locale: 'en', alternate: { en: '/faq', es: '/es/faq' } });
  const home = (await props(spanishHomeProps)).address;
  expect(home.locale).toBe('es');
  expect(home.alternate).toEqual({ en: '/', es: '/es' });
  expect(home.spanish).toEqual(expect.arrayContaining(['/', '/faq', '/pricing']));
  const faq = (await props(spanishFaqProps)).address;
  expect(faq.alternate).toEqual({ en: '/faq', es: '/es/faq' });
  expect(faq.locale).toBe('es');
});

it('leads only to the homepage and the FAQ in Spanish from a server build without the content', async () => {
  process.env.CONTENT_PAGES = 'off';
  delete process.env.STATIC_EXPORT;
  expect((await props(spanishHomeProps)).address.spanish).toEqual(['/', '/faq']);
});

it('refuses an English content page under /es, which belongs to the Spanish pages', () => {
  const page = (address: string) => ({ ...loadLandingPages()[0], path: address }) as LandingPage;
  const pagesDir = path.join(process.cwd(), 'pages');
  expect(() => assertNoRouteCollisions([page('/es/ofertas')], pagesDir)).toThrow(/\/es belongs to the Spanish pages/);
  expect(() => assertNoRouteCollisions([page('/es')], pagesDir)).toThrow(/\/es belongs to the Spanish pages/);
  expect(() => assertNoRouteCollisions([page('/especial')], pagesDir)).not.toThrow();
});
