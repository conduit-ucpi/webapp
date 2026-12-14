/**
 * /sell in Spanish (14 Dec 2026).
 *
 * The page's words were written straight into the TSX, so a Spanish reader got English. They now
 * live in config/locales/pages/sell.ts; the English there is what the page showed before.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import Sell from '@/pages/sell';
import { sellEn, sellEs } from '@/config/locales/pages/sell';

const seo = jest.fn();

jest.mock('next/router', () => ({ useRouter: () => ({ push: jest.fn(), pathname: '/sell', query: {} }) }));
jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('@/components/SEO', () => ({ __esModule: true, default: (props: any) => { seo(props); return null; } }));
jest.mock('@/components/ui/Fade', () => ({ __esModule: true, default: ({ children }: any) => <div>{children}</div> }));
jest.mock('@/components/auth', () => ({ useAuth: () => ({ user: null, connect: jest.fn() }) }));
jest.mock('@/utils/siteName', () => ({ getSiteNameFromDomain: () => 'Stabledrop' }));
jest.mock('framer-motion', () => {
  const React = require('react');
  const strip = (tag: string) => {
    const Plain = ({ variants, initial, animate, ...rest }: any) => React.createElement(tag, rest);
    Plain.displayName = `motion.${tag}`;
    return Plain;
  };
  return { motion: { div: strip('div'), h1: strip('h1'), p: strip('p') } };
});

beforeEach(() => seo.mockClear());
afterEach(() => window.history.pushState({}, '', '/'));

describe('/sell in Spanish', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider><Sell /></I18nProvider>);
  });

  it('shows the headline, the steps and the buttons in Spanish', async () => {
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cobra en stablecoins. Sin contracargos.'));
    expect(screen.getByText('Crea una solicitud')).toBeInTheDocument();
    expect(screen.getByText('El comprador paga en un pago protegido')).toBeInTheDocument();
    expect(screen.getByText('Cobra sin ceder el control.')).toBeInTheDocument();
    expect(screen.getByText('Por qué los vendedores usan Stabledrop')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Crear solicitud de pago' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Ver el panel' })).toHaveLength(2);
    expect(screen.getByText('por transacción. Nada más.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Precios' })).toBeInTheDocument();

    expect(screen.queryByText('Create a request')).toBeNull();
    expect(screen.queryByText('Get paid without giving up control.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create Payment Request' })).toBeNull();
    expect(screen.queryByText('per transaction. Nothing else.')).toBeNull();
    expect(screen.queryByText('Setup costs')).toBeNull();
    expect(screen.queryByText('None')).toBeNull();
  });

  it('gives search engines a Spanish title and description', async () => {
    await waitFor(() => expect(seo).toHaveBeenLastCalledWith(expect.objectContaining({
      title: 'Vende con Stabledrop — Cobra en stablecoins con protección de pago',
      description: sellEs['seo.description'],
      keywords: sellEs['seo.keywords'],
    })));
  });
});

describe('/sell in English, as before', () => {
  it('keeps the headline, the buttons and the search title', () => {
    render(<I18nProvider><Sell /></I18nProvider>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Get paid in stablecoins. No chargebacks.');
    expect(screen.getByText('Why sellers use Stabledrop')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Create Payment Request' })).toHaveLength(2);
    // testing-library folds the no-break space into a plain one when matching, so read the text itself
    expect(document.body.textContent).toContain('on the payout date. 1\u00a0% fee. No middleman holding your money.');
    expect(screen.getByText("Who it's for")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Looking to add crypto checkout to your store? See merchant integrations →' })).toHaveAttribute('href', '/for/merchants');
    expect(seo).toHaveBeenLastCalledWith(expect.objectContaining({
      title: 'Sell with Stabledrop — Get Paid in Stablecoins with Payment Protection',
      description: 'Create secure payment requests and get paid in USDC. A time-locked protected payment covers both sides. No chargebacks, instant settlement, 1% flat fee.',
      keywords: 'sell crypto, accept USDC, stablecoin payments, escrow payment request, get paid crypto, freelancer payments, secure invoicing',
    }));
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, different from the English', () => {
    const same = new Set<string>([]);
    (Object.keys(sellEn) as (keyof typeof sellEn)[]).forEach((key) => {
      expect(sellEs[key]).toBeTruthy();
      if (!same.has(key)) expect(`${key}: ${sellEs[key]}`).not.toBe(`${key}: ${sellEn[key]}`);
    });
  });

  it('keeps to the Spanish voice', () => {
    const all = Object.values(sellEs).join('\n');
    expect(all).not.toMatch(/cartera|usted\b|sin KYC|anónim|trustless|depósito en garantía|escrow|árbitro|desempate/i);
  });
});
