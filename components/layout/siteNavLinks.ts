import type { PagesMessageKey } from '@/config/locales';
import { API_PLACEHOLDER, navGroups, navPricing, NAV_PRICING, NavColumn, NavGroup, NavLink } from '@/components/landing-test/content';

/**
 * Every link the site navigation shows, in one place.
 *
 * The groups are the landing page's (components/landing-test/content.ts), so the homepage and
 * the app pages cannot drift; their words are site/menu.json in conduit-ucpi/site-content, and
 * site/menu.es.json for a page read in Spanish. One
 * addition from the old app drawer: the account links that only make sense signed in, which are
 * part of the app and stay here.
 */

export interface SiteNavLink extends NavLink {
  /** A page served from /public: a full page load, not client-side routing. */
  isStatic?: boolean;
}

export interface SiteNavColumn {
  heading: string;
  href?: string;
  items: SiteNavLink[];
}

export interface SiteNavGroup {
  label: string;
  items: SiteNavLink[];
  /** Present when the group is drawn as a wide panel of headed columns. */
  columns?: SiteNavColumn[];
}

export interface SiteNavOptions {
  /** Projects is behind a release flag (config.projectsLive). */
  projectsLive: boolean;
  /** This environment's API host (useApiOrigin), for links to the API reference. */
  apiOrigin: string;
  /** The language the page is in (usePageLocale). English when not given. */
  locale?: string;
}

export function siteNavGroups({ projectsLive, apiOrigin, locale = 'en' }: SiteNavOptions): SiteNavGroup[] {
  const here = ({ static: isStatic, ...i }: NavLink): SiteNavLink => ({
    ...i,
    href: i.href.split(API_PLACEHOLDER).join(apiOrigin),
    ...(isStatic ? { isStatic } : {}),
  });
  return navGroups(locale).map((group: NavGroup) => {
    let items: SiteNavLink[] = group.items.map(here);
    let columns: SiteNavColumn[] | undefined = group.columns?.map((col: NavColumn) => ({ ...col, items: col.items.map(here) }));
    if (!projectsLive) {
      items = items.filter((i) => i.href !== '/projects');
      columns = columns?.map((col) => ({ ...col, items: col.items.filter((i) => i.href !== '/projects') }));
    }
    return { label: group.label, items, columns };
  });
}

/** Pricing has a page of its own. */
export const siteNavPricing = (locale: string): SiteNavLink => navPricing(locale);
export const SITE_NAV_PRICING: SiteNavLink = NAV_PRICING;

export interface AccountLink {
  label: string;
  href: string;
  /** Only for admins (user.isAdmin). */
  admin?: boolean;
}

/** Each account link's words in the page's language (config/locales), by where it leads. */
export const ACCOUNT_LABEL_KEYS: Record<string, PagesMessageKey> = {
  '/dashboard': 'account.dashboard',
  '/disputes': 'account.disputes',
  '/wallet': 'account.wallet',
  '/offers': 'account.offers',
  '/api-keys': 'account.apiKeys',
  '/myAPIAccessCode': 'account.accessCode',
  '/email-verification': 'account.verifyEmail',
  '/admin': 'account.admin',
};

export function accountLinks({ emailVerificationLive, isAdmin }: { emailVerificationLive: boolean; isAdmin: boolean }): AccountLink[] {
  return [
    { label: 'Dashboard', href: '/dashboard' },
    // Disputes the user has been named Third Voter on. Everyone gets the link: whether they hold
    // any seat is only known once the page asks contractservice.
    { label: 'Disputes', href: '/disputes' },
    { label: 'Wallet', href: '/wallet' },
    { label: 'Get paid early', href: '/offers' },
    // Keys a merchant's own backend uses to create payment links without a browser session.
    { label: 'API keys', href: '/api-keys' },
    // The free code an app or AI assistant sends to use the payment API and MCP server for them.
    { label: 'Access code', href: '/myAPIAccessCode' },
    ...(emailVerificationLive ? [{ label: 'Verify email', href: '/email-verification' }] : []),
    ...(isAdmin ? [{ label: 'Admin panel', href: '/admin', admin: true }] : []),
  ];
}
