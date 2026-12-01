import { API_PLACEHOLDER, NAV_GROUPS, NAV_PRICING, NavColumn, NavGroup, NavLink } from '@/components/landing-test/content';

/**
 * Every link the site navigation shows, in one place.
 *
 * The groups are the landing page's (components/landing-test/content.ts), so the homepage and
 * the app pages cannot drift. Two additions from the old app drawer: the extra resources it
 * listed, and the account links that only make sense signed in.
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

/**
 * Resources the old app drawer carried that the landing list did not, by the Resources column
 * each belongs under: the two diagrams explain how it works, the rest are help.
 */
const EXTRA_RESOURCES: Record<string, SiteNavLink[]> = {
  'How it works': [
    { label: 'How a payment works', href: '/stabledrop-payment-flow.html', isStatic: true },
    { label: 'How liquid funding works', href: '/stabledrop-liquid-flow.html', isStatic: true },
  ],
  Help: [
    { label: 'Savings calculator', href: '/merchant-savings-calculator' },
    { label: 'Buy tokens', href: '/buy-token' },
    { label: "What's wrong with payments", href: '/whats-wrong-with-payments' },
  ],
};

export interface SiteNavOptions {
  /** Projects is behind a release flag (config.projectsLive). */
  projectsLive: boolean;
  /** This environment's API host (useApiOrigin), for links to the API reference. */
  apiOrigin: string;
}

export function siteNavGroups({ projectsLive, apiOrigin }: SiteNavOptions): SiteNavGroup[] {
  const here = (i: NavLink): SiteNavLink => ({ ...i, href: i.href.split(API_PLACEHOLDER).join(apiOrigin) });
  return NAV_GROUPS.map((group: NavGroup) => {
    let items: SiteNavLink[] = group.items.map(here);
    let columns: SiteNavColumn[] | undefined = group.columns?.map((col: NavColumn) => ({ ...col, items: col.items.map(here) }));
    if (group.label === 'Products' && !projectsLive) {
      items = items.filter((i) => i.href !== '/projects');
      columns = columns?.map((col) => ({ ...col, items: col.items.filter((i) => i.href !== '/projects') }));
    }
    if (group.label === 'Resources') {
      items = [...items, ...Object.values(EXTRA_RESOURCES).flat()];
      columns = columns?.map((col) => ({ ...col, items: [...col.items, ...(EXTRA_RESOURCES[col.heading] ?? [])] }));
    }
    return { label: group.label, items, columns };
  });
}

/** Pricing has a page of its own. */
export const SITE_NAV_PRICING: SiteNavLink = NAV_PRICING;

export interface AccountLink {
  label: string;
  href: string;
  /** Only for admins (user.isAdmin). */
  admin?: boolean;
}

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
