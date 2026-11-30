import { fireEvent, render, screen, within } from '@testing-library/react';
import Home from '../../pages/index';
import VariantA from '../../pages/a';
import VariantB from '../../pages/b';
import LandingOld from '../../pages/landing_old';
import ChooserCheckout from '../../pages/landing_simple/checkout';
import ChooserAgent from '../../pages/landing_simple/ai-agent';
import {
  ESCROW_COMPARISON,
  FAQ_SHORT,
  HOME_AUDIENCES,
  HOME_REASONS,
  HOW_IT_WORKS,
  MAKE_PAYMENT_HREF,
  API_PLACEHOLDER,
  NAV_GROUPS,
  PRICING_ROWS,
  PROOF_POINTS,
  SOURCE_URL,
  VIDEO_ID,
} from '@/components/landing-test/content';
import { LANDING_PAGES } from '@/config/landingPages';

/*
 * The homepage (components/home/HomeBody): what it has to say and every button it has to carry.
 *
 * It replaced a "what brings you here?" chooser on 30 Nov 2026. The chooser's seven choices each
 * led to a copy of the page before it, and everything else sat behind "Learn more"; the choosing
 * is the menu's and the hubs' job now. The addresses that went with it (/a, /b, /landing_old,
 * /landing_simple/...) are held, at the end, to leading somewhere real.
 */

// The homepage carries the site-wide nav, which reads the router, auth and config.
jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/', push: jest.fn(), replace: jest.fn(), events: { on: jest.fn(), off: jest.fn() } }),
}));
jest.mock('@/components/auth', () => ({
  useAuth: () => ({ user: null, isConnected: false, disconnect: jest.fn(), switchWallet: jest.fn(), state: {} }),
}));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: () => ({ config: { projectsLive: true } }) }));
// The fee is the escrow factory's answer (useFeeQuote → /api/fee-quote → chainservice), never a
// rule in the page. These are the figures the factory gives for the amounts the tests type.
const FACTORY_FEES: Record<number, number> = { 2500: 25, 100: 1, 10: 0.3, 1200: 12 };
jest.mock('@/hooks/useFeeQuote', () => ({
  useFeeQuote: (amount: number | null) =>
    amount === null ? { state: 'idle' } : amount in FACTORY_FEES ? { state: 'quoted', fee: FACTORY_FEES[amount] } : { state: 'loading' },
}));
jest.mock('@/components/navigation/NavigationProvider', () => ({
  useNavigation: () => ({ canGoBack: false, goBack: jest.fn() }),
}));

jest.mock('framer-motion', () => {
  const React = require('react');
  const STRIP = new Set(['initial', 'animate', 'exit', 'transition', 'variants', 'whileInView', 'viewport', 'whileHover', 'whileTap', 'layout']);
  const plain = (tag: string) => {
    const C = React.forwardRef((props: Record<string, unknown>, ref: unknown) => {
      const rest: Record<string, unknown> = {};
      for (const k of Object.keys(props)) if (!STRIP.has(k)) rest[k] = props[k];
      return React.createElement(tag, { ...rest, ref });
    });
    C.displayName = `motion.${tag}`;
    return C;
  };
  const cache: Record<string, unknown> = {};
  const motion = new Proxy({}, { get: (_t, tag: string) => (cache[tag] ??= plain(tag)) });
  return {
    motion,
    useInView: () => true,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});


function hrefs(): string[] {
  return screen.getAllByRole('link').map((a) => a.getAttribute('href') || '');
}

describe('homepage', () => {
  let openSpy: jest.SpyInstance;

  beforeEach(() => {
    openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
  });
  afterEach(() => {
    openSpy.mockRestore();
  });

  it('has the top bar with every group, pricing, sign-in and a request button', () => {
    render(<Home />);
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    for (const g of NAV_GROUPS) {
      const btn = within(nav).getByRole('button', { name: g.label });
      fireEvent.click(btn);
      for (const item of g.items) {
        // Name and target together: "Request payment" is also the bar's own button.
        const matches = within(nav).getAllByRole('link', { name: new RegExp(item.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) });
        // The API reference's host is this environment's, filled in at render.
        const href = item.href.split(API_PLACEHOLDER).join(window.location.origin);
        expect(matches.some((a) => a.getAttribute('href') === href)).toBe(true);
      }
      fireEvent.click(btn);
    }
    expect(within(nav).getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(within(nav).getAllByRole('link').some((a) => a.getAttribute('href') === '/dashboard')).toBe(true);
    expect(within(nav).getAllByRole('link').some((a) => a.getAttribute('href') === '/create')).toBe(true);
  });

  it('says what it is in the one h1, before it asks anything', () => {
    render(<Home />);
    const h1 = screen.getAllByRole('heading', { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent('Stablecoin payments, held until the date you agree');
    expect(screen.getByText(/The buyer pays into a contract, not to the seller/)).toBeInTheDocument();
    expect(screen.queryByText('What brings you here?')).toBeNull();
    expect(screen.queryByText(/Learn more about Stabledrop/)).toBeNull();
  });

  it('offers both ways in, the dashboard, the source and the proof points', () => {
    render(<Home />);
    // The Products menu holds the make-payment entry; open it so its links count.
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('button', { name: 'Products' }));
    const links = hrefs();
    expect(links).toContain('/create');
    expect(links).toContain('/dashboard');
    expect(links).toContain(SOURCE_URL);
    expect(links).toContain(MAKE_PAYMENT_HREF);
    for (const p of PROOF_POINTS) expect(screen.getAllByText(new RegExp(p)).length).toBeGreaterThan(0);
  });

  it('shows the three steps on the page, with nothing to hover or open', () => {
    render(<Home />);
    for (const s of HOW_IT_WORKS) {
      expect(screen.getAllByText(s.title).length).toBeGreaterThan(0);
      expect(screen.getAllByText(s.desc).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole('link', { name: 'Watch a payment happen' })).toHaveAttribute('href', '/how-it-works');
  });

  it('sends each kind of visitor to their hub, by the hub\'s own name', () => {
    const { container } = render(<Home />);
    const who = container.querySelector('#who-its-for') as HTMLElement;
    const nameOf = new Map(LANDING_PAGES.map((p) => [p.path, p.breadcrumbs[p.breadcrumbs.length - 1].label]));
    expect(HOME_AUDIENCES).toHaveLength(6);
    for (const a of HOME_AUDIENCES) {
      expect(within(who).getByRole('link', { name: new RegExp(a.label) })).toHaveAttribute('href', a.href);
      // One name per page: the card, the menu and the hub's breadcrumb agree.
      expect({ href: a.href, label: a.label }).toEqual({ href: a.href, label: nameOf.get(a.href) });
    }
  });

  it('gives four reasons, each linked to the page that backs it up', () => {
    render(<Home />);
    const paths = new Set(LANDING_PAGES.map((p) => p.path));
    for (const r of HOME_REASONS) {
      expect(screen.getByText(r.title)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: r.link })).toHaveAttribute('href', r.href);
      expect({ href: r.href, exists: paths.has(r.href) }).toEqual({ href: r.href, exists: true });
    }
  });

  it('the estimator computes fee, net and the early-sale figure from its inputs', () => {
    render(<Home />);
    const est = screen.getByTestId('escrow-estimator');
    // Default $2,500, and the factory's fee on it, → $2,475.00 to the seller.
    expect(within(est).getByTestId('estimator-net')).toHaveTextContent('2,475.00');
    fireEvent.change(within(est).getByLabelText('Amount the buyer pays'), { target: { value: '100' } });
    expect(within(est).getByTestId('estimator-net')).toHaveTextContent('99.00');
    // Whatever the factory says on a small amount is what is shown — its minimum included.
    fireEvent.change(within(est).getByLabelText('Amount the buyer pays'), { target: { value: '10' } });
    expect(within(est).getByTestId('estimator-net')).toHaveTextContent('9.70');
    expect(within(est).getByText(/0\.30 USDC/)).toBeInTheDocument();
    expect(within(est).getByTestId('estimator-saving')).toBeInTheDocument();
    expect(within(est).getByTestId('estimator-early')).toBeInTheDocument();
    fireEvent.change(within(est).getByLabelText('Days until payout'), { target: { value: '30' } });
    expect(within(est).getByText(/30 days after funding/)).toBeInTheDocument();
    expect(within(est).getByRole('link')).toHaveAttribute('href', '/create');
  });

  it('the live demo opens the demo shop and offers the video and the calculator', () => {
    render(<Home />);
    fireEvent.click(screen.getByRole('button', { name: 'See what your customers see' }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy.mock.calls[0][0]).toBe('/checkout-example.html');
    expect(openSpy.mock.calls[0][1]).toBe('_blank');
    expect(openSpy.mock.calls[0][2]).toBe('noopener');
    // The video plays in place: the thumbnail swaps for the embedded player on click.
    fireEvent.click(screen.getByRole('button', { name: 'Play the walkthrough video' }));
    expect(screen.getByTitle('Walkthrough video')).toHaveAttribute('src', expect.stringContaining(`/embed/${VIDEO_ID}`));
    expect(hrefs()).toContain('/merchant-savings-calculator');
    expect(screen.getByText(/Pay \$0\.001 USDC/)).toBeInTheDocument();
  });

  it('pricing is anchored, says 1%, lists every "None" and leads to the pricing page', () => {
    const { container } = render(<Home />);
    const pricing = container.querySelector('#pricing') as HTMLElement;
    expect(pricing).not.toBeNull();
    for (const [k] of PRICING_ROWS) {
      expect(within(pricing).getByText(k)).toBeInTheDocument();
    }
    expect(within(pricing).getByRole('link', { name: 'See the full pricing' })).toHaveAttribute('href', '/pricing');
    expect(within(pricing).getByText('Card payments vs. Stabledrop.')).toBeInTheDocument();
    // The pill switches the table, and the heading beside it, to traditional escrow.
    const tabs = within(pricing).getByTestId('pricing-tabs');
    expect(within(tabs).getByRole('link')).toHaveAttribute('href', '/merchant-savings-calculator');
    fireEvent.click(within(tabs).getByRole('tab', { name: 'Traditional escrow' }));
    for (const r of ESCROW_COMPARISON) {
      expect(within(tabs).getByText(r.item)).toBeInTheDocument();
      expect(within(tabs).getByText(r.traditional)).toBeInTheDocument();
    }
    expect(within(pricing).getByText('Traditional escrow vs. Stabledrop.')).toBeInTheDocument();
    // The calculator compares against card processors only, so it goes with that tab.
    expect(within(tabs).queryByRole('link')).toBeNull();
    fireEvent.click(within(tabs).getByRole('tab', { name: 'Card payments' }));
    expect(within(tabs).getByText('Processing fee')).toBeInTheDocument();
  });

  it('meets people looking for escrow without claiming to be it', () => {
    render(<Home />);
    expect(screen.getByRole('heading', { name: 'Looking for an escrow service?' })).toBeInTheDocument();
    expect(screen.getByText(/is not an escrow company and never holds your money/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Compare with escrow' })).toHaveAttribute('href', '/compare');
  });

  it('answers the first questions in the page itself, open or not', () => {
    const { container } = render(<Home />);
    const questions = container.querySelector('#questions') as HTMLElement;
    for (const item of FAQ_SHORT) {
      expect(within(questions).getByText(item.q)).toBeInTheDocument();
      // textContent, not visibility: a shut <details> still carries its answer in the markup.
      expect(questions.textContent).toContain(item.a);
    }
    expect(within(questions).getByRole('link', { name: 'All the questions' })).toHaveAttribute('href', '/faq');
  });

  it('keeps nothing in the body behind a click', () => {
    const { container } = render(<Home />);
    expect(container.querySelector('main [hidden]')).toBeNull();
  });

  it('ends with both ways in, and the footer links', () => {
    render(<Home />);
    expect(screen.getByRole('heading', { name: 'Make your first protected payment.' })).toBeInTheDocument();
    const links = hrefs();
    for (const h of ['/how-it-works', '/faq', '/plugins', '/plugins#mcp', '/terms-of-service', '/privacy-policy', 'mailto:info@stabledrop.me', SOURCE_URL]) {
      expect(links).toContain(h);
    }
  });
});

describe('the addresses the old homepage used', () => {
  it.each([
    ['/a', VariantA, '/'],
    ['/b', VariantB, '/'],
    ['/landing_old', LandingOld, '/'],
    ['/landing_simple/checkout', ChooserCheckout, '/for/merchants'],
    ['/landing_simple/ai-agent', ChooserAgent, '/for/ai-agents'],
  ])('%s leads to a page that exists', (_from, Page, to) => {
    render(<Page />);
    expect(screen.getByText(/This page has moved to/)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', to);
  });
});
