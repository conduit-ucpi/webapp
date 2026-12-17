import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import SiteNav from '@/components/layout/SiteNav';
import { TRY_CHOICES, TRY_DESTINATIONS } from '@/lib/tryChoices';
import { useAuth } from '@/components/auth';
import { useConfig } from '@/components/auth/ConfigProvider';
import { NAV_GROUPS } from '@/components/landing-test/content';

const push = jest.fn();
jest.mock('next/router', () => ({
  useRouter: () => ({ push, pathname: '/dashboard', events: { on: jest.fn(), off: jest.fn() } }),
}));
jest.mock('@/components/auth', () => ({ useAuth: jest.fn() }));
jest.mock('@/components/auth/ConfigProvider', () => ({ useConfig: jest.fn() }));
jest.mock('@/components/navigation/NavigationProvider', () => ({
  useNavigation: () => ({ canGoBack: false, goBack: jest.fn() }),
}));
jest.mock('@/components/theme/ThemeToggle', () => function ThemeToggle() {
  return <button type="button">theme</button>;
});
const mockPartner = jest.fn().mockReturnValue(null);
jest.mock('@conduit-ucpi/whitelabel-sdk', () => ({
  // SiteNav's usePageT is built by createTranslator at import time; the real one falls back to
  // English outside an I18nProvider, which is what these assertions expect.
  createTranslator: jest.requireActual('@conduit-ucpi/whitelabel-sdk/i18n/createTranslator').createTranslator,
  useOptionalBrand: () => mockPartner(),
  usePartnerBrand: () => mockPartner(),
}));
jest.mock('@/lib/buildVersion', () => ({
  CLIENT_GIT_TAG: 'v9.9.9',
  CLIENT_GIT_SHA: 'abc1234',
  formatVersion: (tag?: string, sha?: string) => [tag, sha].filter(Boolean).join(' '),
}));

const mockUseAuth = useAuth as jest.Mock;
const mockUseConfig = useConfig as jest.Mock;
const disconnect = jest.fn().mockResolvedValue(undefined);

function signIn(user: Record<string, unknown> = { email: 'sam@example.com', username: 'sam' }, providerName = 'web3auth') {
  mockUseAuth.mockReturnValue({ user, disconnect, switchWallet: jest.fn(), isConnected: true, state: { providerName } });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPartner.mockReturnValue(null);
  mockUseAuth.mockReturnValue({ user: null, disconnect, switchWallet: jest.fn(), isConnected: false, state: {} });
  mockUseConfig.mockReturnValue({ config: { gitTag: 'v1.2.3', gitSha: 'def5678', projectsLive: false, emailVerificationLive: false } });
});

describe('SiteNav', () => {
  it('shows the landing page groups, each opening its own menu', () => {
    render(<SiteNav />);
    for (const group of NAV_GROUPS) {
      expect(screen.getByRole('button', { name: group.label })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Resources' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('How a payment works').closest('a')).toHaveAttribute('href', '/stabledrop-payment-flow.html');
    expect(screen.getAllByRole('link', { name: 'Pricing' })[0]).toHaveAttribute('href', '/pricing');
  });

  it('hides Projects until the flag is on', () => {
    const { unmount } = render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Products' }));
    expect(within(screen.getByRole('menu')).queryByText('Projects')).toBeNull();
    unmount();

    mockUseConfig.mockReturnValue({ config: { projectsLive: true } });
    render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Products' }));
    expect(within(screen.getByRole('menu')).getByText('Projects')).toBeInTheDocument();
  });

  it('offers the Try Stabledrop menu (not "Sign in") and API keys when signed out', () => {
    render(<SiteNav />);
    expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try Stabledrop' }));
    const choices = within(screen.getByRole('menu', { name: 'Try Stabledrop' })).getAllByRole('menuitem');
    expect(choices.length).toBeGreaterThan(0);
    choices.forEach((c, n) => expect(c).toHaveAttribute('href', TRY_DESTINATIONS[TRY_CHOICES[n]]));
    expect(screen.getByRole('link', { name: 'API keys' })).toHaveAttribute('href', '/api-keys');
    expect(screen.queryByText('Sign in')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Account menu' })).toBeNull();
  });

  it('names the signed-in user and opens their account menu with versions and logout', async () => {
    signIn();
    render(<SiteNav />);
    const account = screen.getByRole('button', { name: 'Account menu' });
    expect(account).toHaveTextContent('@sam');
    expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();

    fireEvent.click(account);
    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('v9.9.9 abc1234')).toBeInTheDocument();
    expect(within(menu).getByText('v1.2.3 def5678')).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Switch wallet' })).toBeInTheDocument();
    expect(within(menu).queryByText('Admin panel')).toBeNull();

    fireEvent.click(within(menu).getByRole('button', { name: 'Logout' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(disconnect).toHaveBeenCalled();
  });

  it('falls back to the email, and shows Admin panel only to admins', () => {
    signIn({ email: 'boss@example.com', isAdmin: true }, 'metamask');
    render(<SiteNav />);
    const account = screen.getByRole('button', { name: 'Account menu' });
    expect(account).toHaveTextContent('boss@example.com');
    fireEvent.click(account);
    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('Admin panel').closest('a')).toHaveAttribute('href', '/admin');
    expect(within(menu).queryByRole('button', { name: 'Switch wallet' })).toBeNull();
  });

  it('collapses to a menu button that carries the groups and the account section', () => {
    signIn();
    render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    // Account section (not the desktop dropdown, which is closed) plus every group heading.
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    expect(screen.getByText('v1.2.3 def5678')).toBeInTheDocument();
    for (const group of NAV_GROUPS) {
      expect(screen.getAllByText(group.label).length).toBeGreaterThan(1);
    }
  });

  describe('collapses by measuring whether the bar fits, not by breakpoint', () => {
    // jsdom has no layout: give the row a width and every bar part a natural width.
    const widths = (row: number, part: number) => {
      jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('h-16') ? row : 0;
      });
      jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(part);
    };
    afterEach(() => jest.restoreAllMocks());
    const links = () => screen.getByRole('button', { name: /Products/ }).closest('ul')!;
    const menuButton = () => screen.getByRole('button', { name: 'Open menu' });

    it('shows the full bar and no menu button when brand, links and actions fit on one line', () => {
      widths(1000, 200); // 3 × 200 + 48 of gaps = 648
      render(<SiteNav />);
      expect(links()).not.toHaveClass('invisible');
      expect(menuButton()).toHaveClass('hidden');
    });

    it('keeps the bar laid out but invisible, and offers the menu, when they do not', () => {
      widths(600, 200);
      render(<SiteNav />);
      expect(links()).toHaveClass('invisible', 'absolute');
      expect(menuButton()).not.toHaveClass('hidden');
    });

    it('falls back to the xl breakpoint before anything has been measured', () => {
      widths(0, 200);
      render(<SiteNav />);
      expect(links()).toHaveClass('max-xl:invisible');
      expect(menuButton()).toHaveClass('xl:hidden');
    });
  });

  it('names our own site "Stabledrop" in the wordmark before a brand resolves', () => {
    render(<SiteNav />);
    expect(screen.getByText('Stabledrop').closest('a')).toHaveAttribute('href', '/');
    expect(screen.queryByText('Stabledrop.me')).toBeNull();
  });

  it('names our own brand record "Stabledrop" in the snapshot', () => {
    expect(jest.requireActual('@/config/brands').BRANDS.stabledrop.name).toBe('Stabledrop');
  });

  it("on a partner's pages, drops our marketing menus and makes the dashboard home", () => {
    mockPartner.mockReturnValue({ id: 'escrow-me', name: 'Escrow Me', tagline: 'Buyer-protected checkout', assets: {} });
    render(<SiteNav />);
    expect(screen.queryByRole('button', { name: /Products/ })).toBeNull();
    expect(screen.queryByText('Pricing')).toBeNull();
    expect(screen.getByText('Escrow Me').closest('a')).toHaveAttribute('href', '/dashboard');
    // Their pages, their name: never ours.
    expect(screen.getAllByRole('button', { name: 'Try Escrow Me' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Try Stabledrop' })).toBeNull();
    expect(screen.getAllByText('API keys').length).toBeGreaterThan(0);
  });

  it('signed out, offers one Try Stabledrop menu button instead of Pay and Request payment, in the bar and the menu', () => {
    render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const openApp = screen.getAllByRole('button', { name: 'Try Stabledrop' });
    expect(openApp).toHaveLength(2);
    openApp.forEach((b) => expect(b).toHaveAttribute('aria-haspopup', 'menu'));
    expect(screen.queryByRole('link', { name: 'Pay' })).toBeNull();
    // The Products menu has a Request payment page link of its own; only that one is left.
    expect(screen.getAllByRole('link', { name: 'Request payment' })).toHaveLength(1);
    expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();
  });

  it('signed in, offers Pay and Request payment in the bar and the menu, and no Try Stabledrop', () => {
    signIn();
    render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const pay = screen.getAllByRole('link', { name: 'Pay' });
    const request = screen.getAllByRole('link', { name: 'Request payment' });
    expect(pay).toHaveLength(2);
    // Two buttons plus the Products menu's own Request payment page link.
    expect(request).toHaveLength(3);
    pay.forEach((a) => expect(a).toHaveAttribute('href', '/pay'));
    request.forEach((a) => expect(a).toHaveAttribute('href', '/create'));
    expect(screen.queryByRole('button', { name: 'Try Stabledrop' })).toBeNull();
  });

  it('never pins itself dark: every page obeys the light/dark control', () => {
    const { container } = render(<SiteNav />);
    expect(container.querySelector('.dark')).toBeNull();
  });
});

/**
 * The menu is how every page links to the landing pages, so its links have to be in the HTML we
 * publish, with every panel shut: a search engine does not click.
 */
describe('SiteNav, as served', () => {
  it('carries every menu link in the markup while every panel is shut', () => {
    const { container } = render(<SiteNav />);
    expect(screen.queryByRole('menu')).toBeNull(); // nothing is open
    const hrefs = Array.from(container.querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (item.href === '/projects') continue; // behind its release flag
        if (item.external) continue; // its host is filled in per environment
        expect({ href: item.href, served: hrefs.includes(item.href) }).toEqual({ href: item.href, served: true });
      }
    }
  });

  it('links every landing-page hub and section from the menu', () => {
    const menu = new Set(NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href)));
    for (const href of ['/for/merchants', '/for/freelancers', '/for/p2p', '/for/b2b', '/for/ai-agents', '/for/developers', '/compare', '/guides', '/security', '/how-it-works/buyer-protection']) {
      expect({ href, inMenu: menu.has(href) }).toEqual({ href, inMenu: true });
    }
  });
});
