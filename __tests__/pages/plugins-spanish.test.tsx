/**
 * /plugins in Spanish for a reader whose browser asks for it, and the same English as before
 * for everyone else. Its words were written straight into the page.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';

jest.mock('@/lib/tracking', () => ({ initRedditPixel: jest.fn(), trackConversion: jest.fn() }));
jest.mock('@/hooks/usePageTracking', () => ({ useScrollTracking: jest.fn(), useTimeTracking: jest.fn() }));
// framer-motion's in-view animation needs IntersectionObserver, which jsdom lacks.
jest.mock('@/components/ui/Fade', () => function Fade({ children }: { children: React.ReactNode }) { return <>{children}</>; });
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/plugins', query: {}, asPath: '/plugins' }) }));
jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));

import PluginsPage from '@/pages/plugins';
import { pluginsEn, pluginsEs } from '@/config/locales/pages/plugins';

const inSpanish = () => {
  window.history.pushState({}, '', '/?lang=es');
  return render(<I18nProvider><PluginsPage /></I18nProvider>);
};

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  it('the hero and the section headings', async () => {
    const { container } = inSpanish();
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Agrega un checkout protegido a tu tienda.' })).toBeInTheDocument(),
    );
    expect(screen.getByText('Integraciones')).toBeInTheDocument();
    expect(screen.getByText('Integra el checkout en tu sitio:')).toBeInTheDocument();
    expect(screen.getByText('Proteger, disputar, liquidar.')).toBeInTheDocument();
    expect(screen.getByText('Infraestructura técnica, no servicios financieros.')).toBeInTheDocument();
    expect(screen.getByText('Soporte técnico')).toBeInTheDocument();
    expect(Array.from(container.querySelectorAll('a')).some((a) => a.textContent === 'Referencia de la API')).toBe(true);

    expect(screen.queryByText('Add protected checkout to your store.')).toBeNull();
    expect(screen.queryByText('Integrations')).toBeNull();
    expect(screen.queryByText('Integrate the checkout for your site:')).toBeNull();
    expect(screen.queryByText('Protect, dispute, settle.')).toBeNull();
    expect(screen.queryByText('Technical support')).toBeNull();
  });

  it('the panels, once opened', async () => {
    const { container } = inSpanish();
    await waitFor(() => expect(screen.getByRole('button', { name: /Cualquier sitio web/ })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /WordPress \/ WooCommerce/ }));
    expect(screen.getByRole('button', { name: 'Obtener el plugin de WordPress' })).toBeInTheDocument();
    expect(screen.queryByText('Get WordPress Plugin')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Agentes de IA \(MCP\)/ }));
    expect(screen.getByRole('link', { name: 'obtén tu código de acceso gratuito' })).toHaveAttribute('href', '/myAPIAccessCode');
    expect(screen.getByText('Qué pasó con un pago en curso.')).toBeInTheDocument();
    expect(screen.queryByText('What happened to a payment in flight.')).toBeNull();
    // The tools keep their own names, and the code is not translated.
    expect(screen.getByText('prepare_escrow_payment')).toBeInTheDocument();
    expect(container.textContent).toContain('?code=<your access code>');

    fireEvent.click(screen.getByRole('button', { name: /Cómo funciona/ }));
    expect(screen.getByText('Disputar')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver la política de disputas/ })).toHaveAttribute('href', '/dispute-policy');

    fireEvent.click(screen.getByRole('button', { name: /Infraestructura sin custodia para desarrolladores/ }));
    expect(screen.getByText('Qué es:')).toBeInTheDocument();
    expect(screen.queryByText('What this is:')).toBeNull();
  });
});

describe('in English, as before', () => {
  it('the headline and the panels are unchanged', () => {
    render(<PluginsPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Add protected checkout to your store.' })).toBeInTheDocument();
    expect(screen.getByText('WordPress. Shopify. Any website. Any AI agent. Under 5 minutes.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /AI agents \(MCP\)/ }));
    expect(
      screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === 'First, get your free access code. It takes a minute, and you add it to the settings below.'),
    ).toBeInTheDocument();
    expect(screen.getByText('What happened to a payment in flight.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /WordPress \/ WooCommerce/ }));
    fireEvent.click(screen.getByRole('button', { name: /How it works/ }));
    fireEvent.click(screen.getByRole('button', { name: /Non-custodial developer infrastructure/ }));
    const read = document.body.textContent || '';
    // Words and the arrow or bold label beside them are separate pieces now; what is read is the same.
    expect(read).toContain('Watch demo →');
    expect(read).toContain('Server card →');
    expect(read).toContain('MCP registry →');
    expect(read).toContain('View the dispute policy and dispute resolution procedures →');
    expect(read).toContain('What this is: Open-source smart contract infrastructure');
    expect(read).toContain('your code on the end: ');
    expect(read).toContain('?code=<your access code>. Then ask the agent');
  });
});

describe('the catalogue', () => {
  // Names and terms that are the same in both languages.
  const SAME = ['mcp.endpoint'];

  it('has Spanish for every entry, different from the English', () => {
    (Object.keys(pluginsEn) as (keyof typeof pluginsEn)[]).forEach((key) => {
      expect(pluginsEs[key]).toBeTruthy();
      if (!SAME.includes(key)) expect(`${key}: ${pluginsEs[key]}`).not.toBe(`${key}: ${pluginsEn[key]}`);
    });
  });

  it('follows the Spanish voice', () => {
    Object.values(pluginsEs).forEach((text) => {
      expect(text).not.toMatch(/cartera|usted\b|vosotros|depósito en garantía|árbitro|desempate|sin KYC|anónimo|trustless|escrow/i);
    });
  });
});
