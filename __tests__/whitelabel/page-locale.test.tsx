/**
 * A page with an address in each language is in the language of its address (15 Dec 2026).
 *
 * /es/pricing is Spanish from the first render, so the HTML a search engine is served is Spanish,
 * whatever the browser asks for. /pricing no longer follows the browser, because the Spanish has
 * its own address now; a partner brand that names a language still gets it, and ?lang= still works.
 */
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { I18nProvider, useLocale } from '@conduit-ucpi/whitelabel-sdk';
import { usePageT } from '@/config/locales';

const Probe = () => <p>{`${useLocale()}: ${usePageT()('nav.connected')}`}</p>;
const browser = (languages: string[]) => Object.defineProperty(window.navigator, 'languages', { value: languages, configurable: true });

afterEach(() => { browser(['en-US']); window.history.replaceState({}, '', '/'); });

it('is Spanish in the HTML as served at a Spanish address', () => {
  expect(renderToString(<I18nProvider pageLocale="es"><Probe /></I18nProvider>)).toContain('es: Conectado');
});

it('stays Spanish at a Spanish address in an English browser', async () => {
  browser(['en-GB', 'en']);
  render(<I18nProvider pageLocale="es"><Probe /></I18nProvider>);
  expect(await screen.findByText('es: Conectado')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('es');
});

it('stays English at an English address in a Spanish browser', async () => {
  browser(['es-MX', 'es']);
  render(<I18nProvider pageLocale="en"><Probe /></I18nProvider>);
  await new Promise((r) => setTimeout(r, 20));
  expect(screen.getByText('en: Connected')).toBeInTheDocument();
});

it('is still the partner brand\'s language at an English address', async () => {
  browser(['en-GB']);
  render(<I18nProvider pageLocale="en" brandLocale="es"><Probe /></I18nProvider>);
  expect(await screen.findByText('es: Conectado')).toBeInTheDocument();
});

it('still answers ?lang= at an English address', async () => {
  window.history.replaceState({}, '', '/?lang=es');
  render(<I18nProvider pageLocale="en"><Probe /></I18nProvider>);
  expect(await screen.findByText('es: Conectado')).toBeInTheDocument();
});

it('follows the browser, as before, on a page with one address', async () => {
  browser(['es-MX', 'es']);
  render(<I18nProvider><Probe /></I18nProvider>);
  expect(await screen.findByText('es: Conectado')).toBeInTheDocument();
});
