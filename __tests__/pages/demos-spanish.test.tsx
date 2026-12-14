/**
 * /demos in Spanish for a reader whose browser asks for it, and the same English as before for
 * everyone else. Its words were written straight into the page.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';

jest.mock('@/hooks/usePageTracking', () => ({
  useScrollTracking: jest.fn(),
  useTimeTracking: jest.fn(),
  useVideoTracking: jest.fn(() => ({ current: null })),
}));
// framer-motion's in-view animation needs IntersectionObserver, which jsdom lacks.
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) { return <>{children}</>; });
jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));

import DemosPage from '@/pages/demos';
import { useVideoTracking } from '@/hooks/usePageTracking';
import { demosEn, demosEs } from '@/config/locales/pages/demos';

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  it('the headline, the two demos and the links', async () => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider><DemosPage /></I18nProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Míralo en acción.' })).toBeInTheDocument());
    expect(screen.getByText('Mira cómo funciona el checkout protegido en WordPress y Shopify.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Checkout protegido para WooCommerce' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Checkout protegido para Shopify' })).toBeInTheDocument();
    expect(screen.getByTitle('Demo del plugin de pagos en USDC para WordPress WooCommerce')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Obtener el plugin de WordPress/ })).toHaveAttribute(
      'href',
      'https://wordpress.org/plugins/usdc-payments-with-buyer-protection/',
    );
    expect(screen.getByRole('link', { name: /Instalar la integración de Shopify/ })).toHaveAttribute('href', '/shopify/install-button');
    expect(screen.getByRole('link', { name: /Volver a las integraciones/ })).toHaveAttribute('href', '/plugins');

    expect(screen.queryByText('See it in action.')).toBeNull();
    expect(screen.queryByText('Protected checkout for WooCommerce')).toBeNull();
    expect(screen.queryByText(/Get WordPress Plugin/)).toBeNull();
    expect(screen.queryByText(/Back to integrations/)).toBeNull();

    // What is recorded about a played video keeps its English name, whatever the page's language.
    expect(useVideoTracking).toHaveBeenCalledWith('aYXG0hC7dFg', 'WordPress WooCommerce USDC Payment Plugin Demo');
    expect(useVideoTracking).toHaveBeenCalledWith('gwdWiErYq6o', 'Shopify USDC Payment Integration Demo');
  });
});

describe('in English, as before', () => {
  it('the headline and the links are unchanged', () => {
    render(<DemosPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'See it in action.' })).toBeInTheDocument();
    expect(screen.getByText('Watch how protected checkout works in WordPress and Shopify.')).toBeInTheDocument();
    expect(screen.getByTitle('Shopify USDC Payment Integration Demo')).toBeInTheDocument();
    // The words and their arrow are separate pieces of text now; what is read is the same.
    const linkTexts = screen.getAllByRole('link').map((a) => a.textContent);
    expect(linkTexts).toEqual(['Get WordPress Plugin →', 'Install Shopify Integration →', '← Back to integrations']);
    expect(screen.getByRole('region', { name: 'WordPress demo' })).toBeInTheDocument();
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, different from the English', () => {
    (Object.keys(demosEn) as (keyof typeof demosEn)[]).forEach((key) => {
      expect(demosEs[key]).toBeTruthy();
      expect(`${key}: ${demosEs[key]}`).not.toBe(`${key}: ${demosEn[key]}`);
    });
  });
});
