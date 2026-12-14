/**
 * The moved pages (/b2b, /p2p, /merchant, /a, /b) and /email-verification in Spanish (14 Dec 2026).
 * Their English was written straight into the TSX. The words are now in
 * config/locales/pages/misc.ts; the English must be what it was.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import { miscEn, miscEs } from '@/config/locales/pages/misc';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));
// next/head renders nothing in jsdom: draw its children, which React then lifts into <head>.
jest.mock('next/head', () => ({ __esModule: true, default: ({ children }: any) => <div data-testid="head">{children}</div> }));
const replace = jest.fn();
jest.mock('next/router', () => ({ useRouter: () => ({ query: {}, replace }) }));

const auth = { isLoading: false, isConnected: true, address: '0x1111111111111111111111111111111111111111', user: null };
jest.mock('@/components/auth', () => ({ useAuth: () => auth }));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { emailVerificationLive: true } }) }));
jest.mock('@/components/auth/EmailVerificationFlow', () => function Flow() { return <div>verification flow</div>; });
jest.mock('@/components/auth/SignInPrompt', () => function Shared(props: { eyebrow: string }) {
  return <div>shared sign-in: {props.eyebrow}</div>;
});

import B2b from '@/pages/b2b';
import P2p from '@/pages/p2p';
import Merchant from '@/pages/merchant';
import A from '@/pages/a';
import EmailVerification from '@/pages/email-verification';

afterEach(() => {
  window.history.pushState({}, '', '/');
  auth.isConnected = true;
});

const MOVED: Array<[string, React.ComponentType, string, string, string]> = [
  ['/b2b', B2b, '/for/b2b', 'Stabledrop for business', 'Stabledrop para empresas'],
  ['/p2p', P2p, '/for/p2p', 'Private deals', 'Tratos privados'],
  ['/merchant', Merchant, '/for/merchants', 'Stabledrop for merchants', 'Stabledrop para comercios'],
  ['/a', A, '/', 'Stabledrop', 'Stabledrop'],
];

describe('a moved page in Spanish', () => {
  it.each(MOVED)('%s says where it went in Spanish', async (_path, Page, to, english, spanish) => {
    window.history.pushState({}, '', '/?lang=es');
    const { container } = render(<I18nProvider><Page /></I18nProvider>);
    await waitFor(() => expect(container.querySelector('p')).toHaveTextContent(`Esta página se movió a ${spanish}.`));

    expect(screen.getByRole('link', { name: spanish })).toHaveAttribute('href', to);
    expect(document.querySelector('title')).toHaveTextContent(spanish);
    expect(container.textContent).not.toContain('This page has moved to');
    if (english !== spanish) expect(screen.queryByText(english)).toBeNull();
  });
});

describe('a moved page in English, as before', () => {
  it.each(MOVED)('%s is unchanged', (_path, Page, to, english) => {
    const { container } = render(<Page />);
    expect(container.querySelector('p')!.textContent).toBe(`This page has moved to ${english}.`);
    expect(screen.getByRole('link', { name: english })).toHaveAttribute('href', to);
    expect(document.querySelector('title')).toHaveTextContent(english);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
});

describe('/email-verification', () => {
  it('is in Spanish for a Spanish reader', async () => {
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider><EmailVerification /></I18nProvider>);
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Verifica una dirección de correo'));
    expect(screen.getByText(/^Se vinculará a la billetera/)).toHaveTextContent(
      'Se vinculará a la billetera 0x1111111111111111111111111111111111111111');
    expect(screen.queryByText('Verify an email address')).toBeNull();
    expect(screen.queryByText(/Linking to wallet/)).toBeNull();
  });

  it('signed out, names itself in Spanish on the sign-in screen', async () => {
    auth.isConnected = false;
    window.history.pushState({}, '', '/?lang=es');
    render(<I18nProvider><EmailVerification /></I18nProvider>);
    await waitFor(() => expect(screen.getByText('shared sign-in: Verifica una dirección de correo')).toBeInTheDocument());
  });

  it('is unchanged in English', () => {
    render(<EmailVerification />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Verify an email address');
    const line = screen.getByText(/^Linking to wallet/);
    expect(line.textContent).toBe('Linking to wallet 0x1111111111111111111111111111111111111111');
    expect(line.querySelector('span.font-mono')).toHaveTextContent('0x1111111111111111111111111111111111111111');
  });
});

describe('the catalogue', () => {
  // The brand's own name is the same in both languages.
  const SAME = ['moved.label.home'];

  it('has Spanish for every entry, in the house voice', () => {
    (Object.keys(miscEn) as (keyof typeof miscEn)[]).forEach((key) => {
      expect(miscEs[key]).toBeTruthy();
      if (!SAME.includes(key)) expect(miscEs[key]).not.toBe(miscEn[key]);
      expect(miscEs[key]).not.toMatch(/\b(cartera|usted|escrow|depósito en garantía|árbitro|anónimo|trustless|sin KYC)\b/i);
    });
  });
});
