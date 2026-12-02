/**
 * The catch-all route that serves the landing pages (pages/[...slug].tsx).
 *
 * The content belongs to the static site. Every released server image is built with
 * CONTENT_PAGES=off and must make none of these pages and never open content/, so that a
 * content change only ever needs the static site rebuilt (CONTENT_REPO_PLAN.md).
 */
import fs from 'fs';
import { getStaticPaths, getStaticProps } from '@/pages/[...slug]';
import { buildsContentPages, loadLandingPages } from '@/lib/content/landingPages';

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
  jest.restoreAllMocks();
});

describe('which builds make the content pages', () => {
  it.each<[string, Record<string, string>, boolean]>([
    ['a server build told nothing (the dev server)', {}, true],
    ['a server build told to leave them out (every released image)', { CONTENT_PAGES: 'off' }, false],
    ['the static export', { STATIC_EXPORT: 'true' }, true],
    ['the static export, even if told to leave them out', { STATIC_EXPORT: 'true', CONTENT_PAGES: 'off' }, true],
    ['a server build told anything but "off"', { CONTENT_PAGES: 'on' }, true],
  ])('%s', (_name, env, expected) => {
    expect(buildsContentPages(env as unknown as NodeJS.ProcessEnv)).toBe(expected);
  });
});

it('makes a page for every content file', async () => {
  delete process.env.CONTENT_PAGES;
  const result = await getStaticPaths({});
  const pages = loadLandingPages();
  expect(result.fallback).toBe(false);
  expect(result.paths).toHaveLength(pages.length);
  expect(result.paths).toContainEqual({ params: { slug: ['for', 'merchants', 'stop-chargebacks'] } });
});

it('hands a page its own words and only the headings of the pages it points to', async () => {
  const result = await getStaticProps({ params: { slug: ['pricing'] } }) as { props: { page: { path: string; related: string[] }; related: { path: string; heading: string }[] } };
  expect(result.props.page.path).toBe('/pricing');
  expect(result.props.related.map((r) => r.path)).toEqual(result.props.page.related);
  result.props.related.forEach((r) => expect(Object.keys(r).sort()).toEqual(['heading', 'path']));
});

it('is a 404 for an address no content file sits at', async () => {
  expect(await getStaticProps({ params: { slug: ['no', 'such', 'page'] } })).toEqual({ notFound: true });
});

it('with CONTENT_PAGES=off makes no pages and never opens content/', async () => {
  process.env.CONTENT_PAGES = 'off';
  delete process.env.STATIC_EXPORT;
  const readdir = jest.spyOn(fs, 'readdirSync');
  const readFile = jest.spyOn(fs, 'readFileSync');
  expect(await getStaticPaths({})).toEqual({ paths: [], fallback: false });
  expect(readdir).not.toHaveBeenCalled();
  expect(readFile).not.toHaveBeenCalled();
});
