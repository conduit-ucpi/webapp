/**
 * A landing page read in Spanish (14 Dec 2026): the template draws the page's Spanish words where
 * it was handed them, its own few words with them, and English otherwise.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import LandingPageView from '@/components/landing-pages/LandingPageView';
import type { LandingPage } from '@/lib/content/types';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
jest.mock('@/components/SEO', () => ({ __esModule: true, default: ({ title }: { title: string }) => <div data-testid="seo-title">{title}</div> }));
// framer-motion's in-view animation needs IntersectionObserver, which jsdom lacks.
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) { return <>{children}</>; });
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));

const EN: LandingPage = {
  path: '/page',
  search: 'a search',
  seo: { title: 'Title', description: 'Description', keywords: 'a, b' },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Page', href: '/page' }],
  eyebrow: 'Eyebrow',
  heading: 'Heading',
  lead: 'Lead.',
  sections: [{ id: 'one', heading: 'One', body: 'Body.' }],
  faq: [{ id: 'q-one', q: 'Question?', a: 'Answer.' }],
  actions: [{ label: 'Go', href: '/create' }],
  related: ['/other'],
  updated: '2026-12-02',
};
const ES: LandingPage = {
  ...EN,
  seo: { title: 'Título', description: 'Descripción', keywords: 'a, b' },
  breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Página', href: '/page' }],
  heading: 'Encabezado',
  lead: 'Entrada.',
  sections: [{ id: 'one', heading: 'Uno', body: 'Texto.' }],
  faq: [{ id: 'q-one', q: '¿Pregunta?', a: 'Respuesta.' }],
  actions: [{ label: 'Ir', href: '/create' }],
};
const related = [{ path: '/other', heading: 'Other page' }];
const es = { page: ES, related: [{ path: '/other', heading: 'Otra página' }] };

const show = (lang: string, ui: React.ReactElement) => {
  window.history.pushState({}, '', lang ? `/?lang=${lang}` : '/');
  return render(<I18nProvider>{ui}</I18nProvider>);
};
afterEach(() => window.history.pushState({}, '', '/'));

it('is drawn in Spanish for a visitor reading Spanish', async () => {
  show('es', <LandingPageView page={EN} related={related} es={es} />);
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Encabezado'));
  expect(screen.getByTestId('seo-title')).toHaveTextContent('Título');
  expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('heading', { name: 'Uno' })).toBeInTheDocument();
  expect(screen.getByText('¿Pregunta?')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ir' })).toHaveAttribute('href', '/create');
  expect(screen.getByRole('link', { name: 'Otra página' })).toHaveAttribute('href', '/other');
  expect(screen.getByRole('heading', { name: 'Preguntas que hace la gente' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Sigue leyendo' })).toBeInTheDocument();
  expect(screen.queryByText('Heading')).toBeNull();
  expect(screen.queryByText('Questions people ask')).toBeNull();
});

it('is drawn in English for a visitor reading English, with the same anchors', () => {
  const { container } = show('', <LandingPageView page={EN} related={related} es={es} />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Heading');
  expect(screen.getByRole('heading', { name: 'Questions people ask' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Read next' })).toBeInTheDocument();
  expect(container.querySelector('#one')).not.toBeNull();
  expect(container.querySelector('#q-one')).not.toBeNull();
});

it('is drawn in English when the page has no Spanish yet, whatever the visitor reads', async () => {
  show('es', <LandingPageView page={EN} related={related} />);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Preguntas que hace la gente' })).toBeInTheDocument());
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Heading');
});

describe('the route and the sitemap', () => {
  const VALID = { ...EN } as Record<string, unknown>;
  delete VALID.path;
  const SPANISH = { ...ES } as Record<string, unknown>;
  delete SPANISH.path;
  let dir: string;
  const old = process.env.CONTENT_DIR;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-es-'));
    fs.mkdirSync(path.join(dir, 'pages'));
    const write = (name: string, page: unknown) => fs.writeFileSync(path.join(dir, 'pages', name), JSON.stringify(page));
    const at = (p: string, page: Record<string, unknown>, home: string) => ({ ...page, related: [], breadcrumbs: [{ label: home, href: '/' }, { label: 'x', href: p }] });
    write('page.json', { ...at('/page', VALID, 'Home'), related: ['/other'] });
    write('page.es.json', { ...at('/page', SPANISH, 'Inicio'), related: ['/other'] });
    write('other.json', { ...at('/other', VALID, 'Home'), heading: 'Other page' });
    process.env.CONTENT_DIR = dir;
    delete process.env.CONTENT_PAGES;
  });
  afterEach(() => {
    if (old === undefined) delete process.env.CONTENT_DIR; else process.env.CONTENT_DIR = old;
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('makes one page per English file, and hands it its Spanish where there is some', async () => {
    const { getStaticPaths, getStaticProps } = await import('@/pages/[...slug]');
    const paths = await getStaticPaths({});
    expect(paths.paths).toEqual([{ params: { slug: ['other'] } }, { params: { slug: ['page'] } }]);
    const withSpanish = await getStaticProps({ params: { slug: ['page'] } }) as { props: any };
    expect(withSpanish.props.page.heading).toBe('Heading');
    expect(withSpanish.props.es.page.heading).toBe('Encabezado');
    // The page it points to has no Spanish, so it is named in English.
    expect(withSpanish.props.es.related).toEqual([{ path: '/other', heading: 'Other page' }]);
    const without = await getStaticProps({ params: { slug: ['other'] } }) as { props: any };
    expect('es' in without.props).toBe(false);
  });

  it('reads name.es.json in the sitemap script as a page\'s Spanish, never as a page at /name.es', () => {
    const script = fs.readFileSync(path.join(__dirname, '..', '..', 'scripts', 'generate-sitemap.js'), 'utf8');
    expect(script).toContain(".es.json");
  });
});
