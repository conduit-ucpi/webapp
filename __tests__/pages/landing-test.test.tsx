import { fireEvent, render, screen, within } from '@testing-library/react';
import Home from '../../pages/index';
import VariantA from '../../pages/a';
import VariantB from '../../pages/b';
import {
  HOME_AUDIENCES,
  HOME_REASONS,
  MAKE_PAYMENT_HREF,
  DEMO_STORE_HREF,
  VIDEO_ID,
  API_PLACEHOLDER,
  NAV_GROUPS,
  PROOF_POINTS,
  SOURCE_URL,
} from '@/components/landing-test/content';
import { loadLandingPages } from '@/lib/content/landingPages';
import { TRY_CHOICES, TRY_DESTINATIONS } from '@/lib/tryChoices';

const LANDING_PAGES = loadLandingPages();

/*
 * The homepage (components/home/HomeBody): what it has to say and every button it has to carry.
 *
 * It replaced a "what brings you here?" chooser on 30 Nov 2026. The chooser's seven choices each
 * led to a copy of the page before it, and everything else sat behind "Learn more"; the choosing
 * is the menu's and the hubs' job now. The two variant addresses that went with it (/a, /b) are
 * held, at the end, to leading somewhere real.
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

  it('has the top bar with every group, pricing, sign-in and a Try Stabledrop menu', () => {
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
    fireEvent.click(within(nav).getByRole('button', { name: 'Try Stabledrop' }));
    const choices = within(within(nav).getByRole('menu', { name: 'Try Stabledrop' })).getAllByRole('menuitem');
    choices.forEach((c, n) => expect(c).toHaveAttribute('href', TRY_DESTINATIONS[TRY_CHOICES[n]]));
  });

  it('says what it is in the one h1, before it asks anything', () => {
    render(<Home />);
    const h1 = screen.getAllByRole('heading', { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent('Payments, held until the date you agree');
    expect(screen.getByText(/Designed to be fair for both buyer and seller to deal safely, no trust required/)).toBeInTheDocument();
    expect(screen.queryByText('What brings you here?')).toBeNull();
    expect(screen.queryByText(/Learn more about Stabledrop/)).toBeNull();
  });

  it('offers both ways in, the dashboard, the source and the proof points', () => {
    render(<Home />);
    // The Products menu holds the make-payment entry; open it so its links count.
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('button', { name: 'Products' }));
    // The dashboard is behind the hero's Try Stabledrop menu: every choice in it leads there.
    fireEvent.click(within(screen.getByRole('region', { name: 'Hero' })).getByRole('button', { name: 'Try Stabledrop' }));
    const choices = within(screen.getByRole('menu', { name: 'Try Stabledrop' })).getAllByRole('menuitem');
    expect(choices.map((c) => c.getAttribute('href'))).toContain('/dashboard');
    const links = hrefs();
    expect(links).toContain('/create');
    expect(links).toContain(SOURCE_URL);
    expect(links).toContain(MAKE_PAYMENT_HREF);
    for (const p of PROOF_POINTS) expect(screen.getAllByText(new RegExp(p)).length).toBeGreaterThan(0);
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

  it('states the price once and points to the pages that carry the detail', () => {
    const { container } = render(<Home />);
    const pricing = container.querySelector('#pricing') as HTMLElement;
    expect(within(pricing).getByText('1%')).toBeInTheDocument();
    expect(within(pricing).getByText(/\$0\.30 minimum/)).toBeInTheDocument();
    expect(within(pricing).getByRole('link', { name: 'See the full pricing' })).toHaveAttribute('href', '/pricing');
    expect(within(pricing).getByRole('link', { name: 'Try the checkout' })).toHaveAttribute('href', '/demos');
    expect(within(pricing).getByRole('link', { name: 'Questions' })).toHaveAttribute('href', '/faq');
    expect(within(pricing).getByRole('button', { name: 'Try Stabledrop' })).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('offers the Try Stabledrop menu, not Request payment or Make payment, in the hero and the pricing box', () => {
    const { container } = render(<Home />);
    for (const part of [screen.getByRole('region', { name: 'Hero' }), container.querySelector('#pricing') as HTMLElement]) {
      fireEvent.click(within(part).getByRole('button', { name: 'Try Stabledrop' }));
      const choices = within(within(part).getByRole('menu', { name: 'Try Stabledrop' })).getAllByRole('menuitem');
      choices.forEach((c, n) => expect(c).toHaveAttribute('href', TRY_DESTINATIONS[TRY_CHOICES[n]]));
      expect(within(part).queryByRole('link', { name: 'Request payment' })).toBeNull();
      expect(within(part).queryByRole('link', { name: 'Make payment' })).toBeNull();
    }
  });

  it('sends Live demo to the sneaker store in a new tab, in place of See how it works', () => {
    render(<Home />);
    const hero = screen.getByRole('region', { name: 'Hero' });
    const demo = within(hero).getByRole('link', { name: 'Live demo' });
    expect(demo).toHaveAttribute('href', DEMO_STORE_HREF);
    expect(demo).toHaveAttribute('target', '_blank');
    expect(within(hero).queryByRole('link', { name: 'See how it works' })).toBeNull();
  });

  it('shows the checkout video in the hero, labelled as a video of the checkout, loading YouTube only on play', () => {
    render(<Home />);
    const hero = screen.getByRole('region', { name: 'Hero' });
    expect(within(hero).getByText('Watch the checkout your customers see')).toBeInTheDocument();
    expect(within(hero).getByText('Video')).toBeInTheDocument();
    expect(hero.querySelector('iframe')).toBeNull();
    fireEvent.click(within(hero).getByRole('button', { name: 'Play the video of the checkout' }));
    const player = within(hero).getByTitle('Video of the checkout');
    expect(player.getAttribute('src')).toContain(`youtube-nocookie.com/embed/${VIDEO_ID}`);
  });

  it('links "Put a checkout on your site in 10 minutes" to the plugins page', () => {
    render(<Home />);
    const hero = screen.getByRole('region', { name: 'Hero' });
    expect(within(hero).getByRole('link', { name: 'Put a checkout on your site in 10 minutes' })).toHaveAttribute('href', '/plugins');
  });

  it('asks who the visitor is last, after it has said what the thing is', () => {
    const { container } = render(<Home />);
    const ids = Array.from(container.querySelectorAll('main > section')).map((el) => el.id || 'hero');
    expect(ids).toEqual(['hero', 'why', 'pricing', 'who-its-for']);
  });

  it('stays short: a hero and three sections, the rest is a link to its own page', () => {
    // Every subject has a landing page and the menu links them all. A section added here should
    // first be asked whether it is a link to a page that already says it.
    const { container } = render(<Home />);
    expect(container.querySelectorAll('main > section')).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', DEMO_STORE_HREF);
    expect(screen.queryByTestId('escrow-estimator')).toBeNull();
    expect(screen.queryByTestId('pricing-tabs')).toBeNull();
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
  ])('%s leads to a page that exists', (_from, Page, to) => {
    render(<Page />);
    expect(screen.getByText(/This page has moved to/)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', to);
  });
});
