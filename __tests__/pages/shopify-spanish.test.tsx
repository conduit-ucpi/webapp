/**
 * /shopify in Spanish (14 Dec 2026). Its English was written straight into the page, so a Spanish
 * reader got English whatever the rest of the site said. The words are now in
 * config/locales/pages/shopify.ts; the English must be what it was.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import ShopifyIndex from '@/pages/shopify/index';
import { shopifyEn, shopifyEs } from '@/config/locales/pages/shopify';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
// next/head renders nothing in jsdom: draw its children, which React then lifts into <head>.
jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: any) => <div data-testid="head">{children}</div> }));

afterEach(() => window.history.pushState({}, '', '/'));

const meta = (name: string) => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content');

describe('in Spanish', () => {
  it('shows the page in Spanish and none of its English', async () => {
    window.history.pushState({}, '', '/?lang=es');
    const { container } = render(<I18nProvider><ShopifyIndex /></I18nProvider>);
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pasarela de pagos en USDC de nivel empresarial para Shopify'));

    expect(screen.getByRole('heading', { name: 'Funciones para el comercio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Protección al comprador' })).toBeInTheDocument();
    expect(screen.getByText('✓ Liquidación sin custodia a tu billetera')).toBeInTheDocument();
    expect(screen.getByText('Los fondos entran en un pago protegido con una ventana de protección de 14 días')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver la guía de integración' })).toHaveAttribute('href', '/shopify/install-button');
    expect(screen.getByRole('link', { name: 'Resumen técnico' })).toHaveAttribute('href', '#how-it-works');
    expect(screen.getByRole('link', { name: 'Documentación técnica' })).toHaveAttribute('href', '/faq');
    expect(screen.getByRole('link', { name: 'Soporte para empresas' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('region', { name: 'Ventajas de la plataforma' })).toBeInTheDocument();
    expect(meta('description')).toBe(shopifyEs['seo.description']);
    expect(meta('keywords')).toBe(shopifyEs['seo.keywords']);
    expect(document.querySelector('title')).toHaveTextContent(shopifyEs['seo.title']);

    expect(screen.queryByText('Enterprise USDC Payment Gateway for Shopify')).toBeNull();
    expect(screen.queryByText('Merchant Features')).toBeNull();
    expect(screen.queryByText('Buyer Protection')).toBeNull();
    expect(screen.queryByText('View Integration Guide')).toBeNull();
    expect(screen.queryByText('Technical Documentation')).toBeNull();

    // Every word a visitor reads is from the catalogue: no English value is left on the page.
    const text = container.textContent || '';
    (Object.keys(shopifyEn) as (keyof typeof shopifyEn)[])
      .filter((key) => shopifyEn[key] !== shopifyEs[key])
      .forEach((key) => expect(text).not.toContain(shopifyEn[key]));
  });
});

describe('in English, as before', () => {
  it('the headline, the links and the search words are unchanged', () => {
    const { container } = render(<ShopifyIndex />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Enterprise USDC Payment Gateway for Shopify');
    expect(screen.getByText('No monthly fees • 1% transaction rate • Smart contract payment protection')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Integration & Transaction Flow' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Integration Documentation' })).toHaveAttribute('href', '/shopify/install-button');
    expect(document.querySelector('title')).toHaveTextContent('Shopify Crypto Checkout: Accept USDC on Shopify | Stabledrop');
    expect(meta('description')).toBe('Accept USDC cryptocurrency payments on your Shopify store with built-in smart contract payment protection. Free to install, only 1% fee, 14-day buyer protection, no monthly fees.');
    expect(meta('keywords')).toBe('USDC Shopify, cryptocurrency payments Shopify, Shopify crypto checkout, USDC payment gateway, blockchain payments Shopify, Web3 Shopify integration, stablecoin payments, escrow protection Shopify');
    expect(meta('language')).toBe('English');
    const data = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.innerHTML);
    expect(data.name).toBe('USDC Payments for Shopify');
    expect(data.offers.description).toBe('Free to install, 1% transaction fee, no monthly fees');
    expect(data.featureList).toEqual([
      'USDC cryptocurrency payment processing for Shopify',
      'Protected payments with 14-day buyer protection',
      '2-minute installation',
      '1% transaction fee',
      'No monthly fees or gas fees',
      'Direct wallet payments',
      'Automatic payment protection',
      'Works on any Shopify store',
    ]);
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry, in the house voice', () => {
    (Object.keys(shopifyEn) as (keyof typeof shopifyEn)[]).forEach((key) => {
      expect(shopifyEs[key]).toBeTruthy();
      expect(shopifyEs[key]).not.toBe(shopifyEn[key]);
      expect(shopifyEs[key]).not.toMatch(/\b(cartera|usted|escrow|depósito en garantía|árbitro|anónimo|trustless|sin KYC)\b/i);
    });
  });
});
