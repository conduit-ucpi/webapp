/**
 * /how-it-works in Spanish (14 Dec 2026).
 *
 * The page and the demonstration it draws had their English written into the TSX, so a Spanish
 * reader got English. The words now live in config/locales/pages/howItWorks.ts: Spanish for a
 * Spanish reader, the same English as before for everyone else.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import HowItWorks from '@/pages/how-it-works';
import { howItWorksEn, howItWorksEs } from '@/config/locales/pages/howItWorks';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
jest.mock('@/components/SEO', () => ({
  __esModule: true,
  default: ({ title, description, keywords }: any) => (
    <div data-testid="seo" data-title={title} data-description={description} data-keywords={keywords} />
  ),
}));
jest.mock('framer-motion', () => ({
  motion: { div: ({ children, className }: any) => <div className={className}>{children}</div> },
  useInView: () => false,
}));

const inSpanish = () => {
  window.history.pushState({}, '', '/?lang=es');
  return render(<I18nProvider><HowItWorks /></I18nProvider>);
};

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  it('the demonstration, its four steps and the links under it', async () => {
    inSpanish();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Mira una transacción en 30 segundos' })).toBeInTheDocument());

    expect(screen.getByText('Sarah crea una solicitud de pago')).toBeInTheDocument();
    expect(screen.getByText('Pago protegido')).toBeInTheDocument();
    expect(screen.getByText('Fondos aún protegidos')).toBeInTheDocument();
    expect(screen.getByText('Pago automático después de 7 días')).toBeInTheDocument();
    expect(screen.getByText('¿Listo para probarlo tú mismo?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Comenzar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Leer las preguntas frecuentes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar prueba gratis' })).toBeInTheDocument();

    expect(screen.queryByText('Watch a Transaction in 30 Seconds')).toBeNull();
    expect(screen.queryByText('Sarah creates payment request')).toBeNull();
    expect(screen.queryByText('Protected Payment')).toBeNull();
    expect(screen.queryByText('Funds Still Protected')).toBeNull();
    expect(screen.queryByText('Ready to try it yourself?')).toBeNull();
    expect(screen.queryByText('Get Started')).toBeNull();
    expect(screen.queryByText('Read the FAQ')).toBeNull();
    expect(screen.queryByText('Start Free Test')).toBeNull();
  });

  it('the title and description search engines read', async () => {
    inSpanish();
    await waitFor(() => expect(screen.getByTestId('seo')).toHaveAttribute('data-title', howItWorksEs['seo.title']));
    expect(screen.getByTestId('seo')).toHaveAttribute('data-description', howItWorksEs['seo.description']);
    expect(screen.getByTestId('seo')).toHaveAttribute('data-keywords', howItWorksEs['seo.keywords']);
  });
});

describe('in English, as before', () => {
  it('the headline, the steps and the links are unchanged', () => {
    render(<HowItWorks />);
    expect(screen.getByRole('heading', { name: 'Watch a Transaction in 30 Seconds' })).toBeInTheDocument();
    expect(screen.getByText('Follow Sarah and John through a real transaction to see how secure payments work')).toBeInTheDocument();
    expect(screen.getByText('John puts money in secure trust')).toBeInTheDocument();
    expect(screen.getByText("John wants the laptop. He deposits $800 into a protected payment - money doesn't go to Sarah yet.")).toBeInTheDocument();
    expect(screen.getByText('$800 • 7 days delivery')).toBeInTheDocument();
    expect(screen.getByText('Tracking: #TRK123456')).toBeInTheDocument();
    expect(screen.getByText('Want to try it yourself? Create a test payment with just $0.001')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get Started' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Read the FAQ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start Free Test' })).toBeInTheDocument();
    expect(screen.getByTestId('seo')).toHaveAttribute('data-title', 'How It Works - See a Protected Payment in Action');
    expect(screen.getByTestId('seo')).toHaveAttribute(
      'data-description',
      'Watch how Stabledrop protects buyers and sellers with time-delayed smart contract payments. Step-by-step walkthrough of a real transaction.',
    );
    expect(screen.getByTestId('seo')).toHaveAttribute(
      'data-keywords',
      'escrow tutorial, how escrow works, smart contract payment, buyer protection demo, secure payment walkthrough',
    );
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, and none of it is the English left in place', () => {
    const keys = Object.keys(howItWorksEn) as (keyof typeof howItWorksEn)[];
    expect(Object.keys(howItWorksEs).sort()).toEqual([...keys].sort());
    keys.forEach((key) => {
      expect(howItWorksEs[key].trim()).not.toBe('');
      expect(`${key}: ${howItWorksEs[key]}`).not.toBe(`${key}: ${howItWorksEn[key]}`);
    });
  });

  it('keeps to the house words', () => {
    Object.values(howItWorksEs).forEach((value) => {
      expect(value).not.toMatch(/cartera|usted|depósito en garantía|árbitro|desempate|anónimo|sin KYC|trustless|escrow/i);
    });
  });
});
