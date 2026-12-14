/**
 * The homepage's own parts, and the account links in the header, in Spanish (14 Dec 2026).
 *
 * The words a page gets from conduit-ucpi/site-content are held by
 * __tests__/config/siteContentSpanish.test.ts. These are the ones written in the app: the
 * animated payment beside the headline, the announcement, the strip of facts, the video's label
 * and the signed-in links. They were English whatever language the page was in.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';
import EscrowTimeline from '@/components/landing-test/EscrowTimeline';
import VideoEmbed from '@/components/landing-test/VideoEmbed';
import { Announcement, ProofPoints } from '@/components/landing-test/scrolly';
import { ACCOUNT_LABEL_KEYS, accountLinks } from '@/components/layout/siteNavLinks';
import { pagesEn, pagesEs } from '@/config/locales';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }));

const inSpanish = (ui: React.ReactElement) => {
  window.history.pushState({}, '', '/?lang=es');
  return render(<I18nProvider>{ui}</I18nProvider>);
};

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  it('the animated payment says what it shows', async () => {
    inSpanish(<EscrowTimeline stage={1} />);
    await waitFor(() => expect(screen.getByText('Un pago protegido, en vivo')).toBeInTheDocument());
    expect(screen.getByText('Comprador')).toBeInTheDocument();
    expect(screen.getByText('Saldo del contrato')).toBeInTheDocument();
    expect(screen.getByText('Billetera del vendedor')).toBeInTheDocument();
    expect(screen.queryByText('Contract balance')).toBeNull();
    expect(screen.queryByText('A protected payment, live')).toBeNull();
  });

  it('the announcement and the strip of facts', async () => {
    inSpanish(<><Announcement /><ProofPoints /></>);
    await waitFor(() => expect(screen.getByText('Comisión fija del 1%')).toBeInTheDocument());
    expect(screen.getByRole('link', { name: /Nuevo: deja que Claude o ChatGPT paguen por ti/ })).toHaveAttribute('href', '/plugins#mcp');
    expect(screen.getByRole('link', { name: 'Pon un checkout en tu sitio en 10 minutos' })).toHaveAttribute('href', '/plugins');
    expect(screen.queryByText('No vetting')).toBeNull();
  });

  it('the video button', async () => {
    inSpanish(<VideoEmbed caption="x" />);
    await waitFor(() => expect(screen.getByRole('button', { name: /Reproducir el video/ })).toBeInTheDocument());
  });
});

describe('in English, as before', () => {
  it('the animated payment, the announcement and the facts', () => {
    render(<><EscrowTimeline stage={0} /><Announcement /><ProofPoints /></>);
    expect(screen.getByText('A protected payment, live')).toBeInTheDocument();
    expect(screen.getByText('Contract balance')).toBeInTheDocument();
    expect(screen.getByText('1% flat fee')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /New: let Claude or ChatGPT pay for you/ })).toBeInTheDocument();
  });
});

describe('the signed-in links in the header', () => {
  it('each have their words in both languages, and the English is what it was', () => {
    const links = accountLinks({ emailVerificationLive: true, isAdmin: true });
    links.forEach((link) => {
      const key = ACCOUNT_LABEL_KEYS[link.href];
      expect(key).toBeDefined();
      expect(pagesEn[key]).toBe(link.label);
      expect(pagesEs[key]).not.toBe(link.label);
    });
  });

  it('are drawn through those words', () => {
    const source = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'components/layout/SiteNav.tsx'), 'utf8');
    expect(source).toContain('ACCOUNT_LABEL_KEYS');
  });
});
