/**
 * What a page with an address in each language draws (15 Dec 2026): the tags that tell a search
 * engine about the other language, links that stay in Spanish, and the way across for a person.
 */
import { render, screen, waitFor } from '@testing-library/react';
import SEO from '@/components/SEO';
import LandingPageView from '@/components/landing-pages/LandingPageView';
import { LanguageSwitch, SpanishPrompt } from '@/components/i18n/LanguageSwitch';
import { PageAddressProvider } from '@/components/i18n/PageAddress';
import type { PageAddress } from '@/lib/content/addresses';
import type { LandingPage } from '@/lib/content/types';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: any) => <div data-testid="head">{children}</div> }));
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) { return <>{children}</>; });

const ES: PageAddress = { locale: 'es', alternate: { en: '/pricing', es: '/es/pricing' }, spanish: ['/', '/faq', '/pricing', '/other'] };
const EN: PageAddress = { locale: 'en', alternate: { en: '/pricing', es: '/es/pricing' } };
const at = (address: PageAddress | null, ui: React.ReactElement) => render(<PageAddressProvider address={address}>{ui}</PageAddressProvider>);
const tag = (selector: string) => document.querySelector(selector);
const browser = (languages: string[]) => Object.defineProperty(window.navigator, 'languages', { value: languages, configurable: true });
afterEach(() => browser(['en-US']));

describe('the tags a search engine reads', () => {
  it('name the Spanish address as the page, and each language\'s address, on the Spanish page', () => {
    at(ES, <SEO title="Precios" canonical="/pricing" />);
    expect(tag('link[rel="canonical"]')).toHaveAttribute('href', 'https://stabledrop.me/es/pricing/');
    expect(tag('meta[property="og:url"]')).toHaveAttribute('content', 'https://stabledrop.me/es/pricing/');
    expect(tag('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://stabledrop.me/pricing/');
    expect(tag('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', 'https://stabledrop.me/es/pricing/');
    expect(tag('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://stabledrop.me/pricing/');
    expect(tag('meta[property="og:locale"]')).toHaveAttribute('content', 'es_419');
    expect(tag('meta[name="language"]')).toHaveAttribute('content', 'Spanish');
  });

  it('name the English address as the page, and the same pair, on the English page', () => {
    at(EN, <SEO title="Pricing" canonical="/pricing" />);
    expect(tag('link[rel="canonical"]')).toHaveAttribute('href', 'https://stabledrop.me/pricing/');
    expect(tag('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', 'https://stabledrop.me/es/pricing/');
    expect(tag('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://stabledrop.me/pricing/');
    expect(tag('meta[property="og:locale"]')).toHaveAttribute('content', 'en_US');
  });

  it('are what they were on a page with one address', () => {
    at(null, <SEO title="Create" canonical="/create" />);
    expect(tag('link[rel="canonical"]')).toHaveAttribute('href', 'https://stabledrop.me/create/');
    expect(tag('link[rel="alternate"]')).toBeNull();
    expect(tag('meta[name="language"]')).toHaveAttribute('content', 'English');
  });

  it('name the homepage\'s Spanish address with its slash', () => {
    at({ locale: 'es', alternate: { en: '/', es: '/es' }, spanish: ['/'] }, <SEO canonical="/" />);
    expect(tag('link[rel="canonical"]')).toHaveAttribute('href', 'https://stabledrop.me/es/');
    expect(tag('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://stabledrop.me/');
  });
});

describe('a landing page at its Spanish address', () => {
  const page: LandingPage = {
    path: '/pricing',
    search: 'precios',
    seo: { title: 'Precios', description: 'Lo que cuesta', keywords: 'a' },
    breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Precios', href: '/pricing' }],
    eyebrow: 'Precios',
    heading: 'Lo que cuesta',
    lead: 'Mira las [preguntas](/faq#fees) o la [calculadora](/merchant-savings-calculator).',
    sections: [{ id: 'one', heading: 'Uno', body: 'Texto.' }],
    faq: [{ id: 'q-one', q: '¿Pregunta?', a: 'Lee [otra página](/other).' }],
    actions: [{ label: 'Empezar', href: '/create' }],
    related: ['/other'],
    updated: '2026-12-14',
  };
  const href = (name: string) => screen.getByRole('link', { name }).getAttribute('href');

  it('keeps the reader in Spanish wherever a link leads to a page that has Spanish', () => {
    at(ES, <LandingPageView page={page} related={[{ path: '/other', heading: 'Otra página más' }]} />);
    expect(href('Inicio')).toBe('/es');
    expect(href('preguntas')).toBe('/es/faq#fees');
    expect(href('Otra página más')).toBe('/es/other');
    expect(href('otra página')).toBe('/es/other');
    // The app's own pages have one address.
    expect(href('Empezar')).toBe('/create');
    expect(href('calculadora')).toBe('/merchant-savings-calculator');
  });

  it('tells a search engine the article and its trail are at the Spanish addresses', () => {
    at(ES, <LandingPageView page={page} related={[]} />);
    const data = JSON.parse(tag('script[type="application/ld+json"]')!.textContent!);
    expect(data[0].mainEntityOfPage).toBe('https://stabledrop.me/es/pricing/');
    expect(data[0].inLanguage).toBe('es');
    expect(data[1].itemListElement.map((i: { item: string }) => i.item)).toEqual(['https://stabledrop.me/es/', 'https://stabledrop.me/es/pricing/']);
  });
});

describe('the way across for a person', () => {
  it('is a link to the Spanish page on the English one, and to the English page on the Spanish one', () => {
    const { unmount } = at(EN, <LanguageSwitch />);
    const toSpanish = screen.getByRole('link', { name: 'Español' });
    expect(toSpanish).toHaveAttribute('href', '/es/pricing');
    expect(toSpanish).toHaveAttribute('hreflang', 'es');
    unmount();
    at(ES, <LanguageSwitch />);
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/pricing');
  });

  it('is not drawn on a page with one address', () => {
    at(null, <><LanguageSwitch /><SpanishPrompt /></>);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('is offered in Spanish to a Spanish browser reading the English page', async () => {
    browser(['es-MX', 'es', 'en']);
    at(EN, <SpanishPrompt />);
    expect(await screen.findByText(/Esta página está disponible en español/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver en español' })).toHaveAttribute('href', '/es/pricing');
  });

  it('is not pressed on an English browser, nor on the Spanish page', async () => {
    browser(['en-GB', 'es']);
    at(EN, <SpanishPrompt />);
    browser(['es-MX']);
    at(ES, <SpanishPrompt />);
    await waitFor(() => undefined);
    expect(screen.queryByText(/disponible en español/)).toBeNull();
  });
});
