/**
 * /plugin in Spanish (14 Dec 2026). The page's heading, tab labels and search words were already
 * in the catalogue (config/locales, plugin.*); the label of the row of tabs was not. The FAQ it
 * shows is held by __tests__/pages/faq.test.tsx, and the legal texts stay in English.
 */
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import PluginPage from '@/pages/plugin';
import { pluginEn, pluginEs } from '@/config/locales/pages/plugin';
import { faqEn } from '@/config/faq/en';
import { faqEs } from '@/config/faq/es';

jest.mock('@/lib/server/lastTextChange', () => ({ lastTextChange: jest.fn(), lastTextChangeVersion: jest.fn() }));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { contractAddress: '0xC0FFEE' } }) }));
jest.mock('@/components/ui/Fade', () => ({ __esModule: true, default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
// next/head renders nothing in jsdom: draw its children, which React then lifts into <head>.
jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: any) => <div data-testid="head">{children}</div> }));
jest.mock('@/components/legal/TermsOfService', () => ({ __esModule: true, default: () => <p>TERMS TEXT</p> }));
jest.mock('@/components/legal/PrivacyPolicy', () => ({ __esModule: true, PRIVACY_FILE: 'x', default: () => <p>PRIVACY TEXT</p> }));
jest.mock('@/components/legal/DisputePolicyText', () => ({ __esModule: true, default: () => <p>DISPUTE POLICY TEXT</p> }));

const page = <PluginPage termsUpdated="1 November 2026" termsVersion="abc123def456" privacyUpdated="1 November 2026" />;

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  it('shows the page own words in Spanish and none of their English', async () => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider>{page}</I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Información del plugin'));

    expect(screen.getByRole('navigation', { name: 'Pestañas' })).toBeInTheDocument();
    ['Preguntas frecuentes', 'Términos y condiciones', 'Política de privacidad', 'Política de disputas'].forEach((label) =>
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 2, name: faqEs.hero.heading })).toBeInTheDocument();
    expect(document.querySelector('title')).toHaveTextContent('Información del plugin - Stabledrop');
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content', 'Preguntas frecuentes, Términos y condiciones, Política de privacidad, Política de disputas - Stabledrop');

    expect(screen.queryByRole('navigation', { name: 'Tabs' })).toBeNull();
    expect(screen.queryByText('Plugin Information')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Terms & Conditions' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Privacy Policy' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Dispute policy' })).toBeNull();
  });

  it('leaves the legal texts as they are, and says the dispute policy is in English', async () => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider>{page}</I18nProvider>);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Política de disputas' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Política de disputas' }));
    expect(screen.getByRole('note')).toHaveTextContent('Por ahora, la política de disputas solo está disponible en inglés.');
    expect(screen.getByText('DISPUTE POLICY TEXT').parentElement).toHaveAttribute('lang', 'en');
    fireEvent.click(screen.getByRole('button', { name: 'Términos y condiciones' }));
    expect(screen.getByText('TERMS TEXT')).toBeInTheDocument();
  });
});

describe('in English, as before', () => {
  it('the heading, the tabs and their label are unchanged', () => {
    render(page);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Plugin Information');
    expect(screen.getByRole('navigation', { name: 'Tabs' })).toBeInTheDocument();
    ['FAQ', 'Terms & Conditions', 'Privacy Policy', 'Dispute policy'].forEach((label) =>
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 2, name: faqEn.hero.heading })).toBeInTheDocument();
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry', () => {
    (Object.keys(pluginEn) as (keyof typeof pluginEn)[]).forEach((key) => {
      expect(pluginEs[key]).toBeTruthy();
      expect(pluginEs[key]).not.toBe(pluginEn[key]);
    });
  });
});
