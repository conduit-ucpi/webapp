import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useOptionalBrand, usePartnerBrand } from '@conduit-ucpi/whitelabel-sdk';
import { useAuth } from '@/components/auth';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useNavigation } from '@/components/navigation/NavigationProvider';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { CLIENT_GIT_TAG, CLIENT_GIT_SHA, formatVersion } from '@/lib/buildVersion';
import { btnPrimary } from '@/utils/landingStyles';
import { getSiteNameFromDomain } from '@/utils/siteName';
import { useBarFit } from './useBarFit';
import { accountLinks, siteNavGroups, SITE_NAV_PRICING, SiteNavColumn, SiteNavLink } from './siteNavLinks';
import { useApiOrigin } from '@/lib/useApiOrigin';
import { usePageT } from '@/config/locales';
import { MAKE_PAYMENT_HREF } from '@/components/landing-test/content';

const SSR_DEFAULT_SITE_NAME = 'Stabledrop.me';

interface Props {
  /** Extra classes on the bar (sticky, translucent…): the page's call. */
  className?: string;
}

const itemClass =
  'block px-3 py-2 rounded-lg text-sm text-secondary-900 dark:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors';
const panelClass =
  'absolute top-full mt-2 p-2 shadow-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 rounded-xl z-50';
const barItemClass =
  'inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg text-secondary-900 dark:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors';

/** Columns in a wide panel, by how many it has. Spelled out so the build keeps the classes. */
const COLUMN_GRID: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
};

function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10">
      <path d={open ? 'M1 7l4-4 4 4' : 'M1 3l4 4 4-4'} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const columnHeadingClass =
  'block px-3 py-2 rounded-lg text-sm font-semibold text-secondary-900 dark:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors';
const columnLabelClass =
  'block px-3 py-2 text-xs uppercase tracking-wider text-secondary-500 dark:text-secondary-400';
const compactItemClass =
  'block px-3 py-1.5 rounded-lg text-sm text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-900 dark:hover:text-white transition-colors';

/** A link in a wide panel's column: one line, no description. */
function CompactLink({ item, onClick, className = compactItemClass }: { item: SiteNavLink; onClick?: () => void; className?: string }) {
  if (item.external) {
    return <a href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>{item.label}</a>;
  }
  if (item.isStatic) {
    return <a href={item.href} className={className} onClick={onClick}>{item.label}</a>;
  }
  return <Link href={item.href} className={className} onClick={onClick}>{item.label}</Link>;
}

/** A group's columns, headed by each section's own page: the wide panel, and the narrow menu's list. */
function NavColumns({ columns, onClick, className }: { columns: SiteNavColumn[]; onClick?: () => void; className: string }) {
  return (
    <div className={className}>
      {columns.map((col) => (
        <div key={col.heading} className="min-w-0">
          {col.href
            ? <CompactLink item={{ label: col.heading, href: col.href }} onClick={onClick} className={columnHeadingClass} />
            : <p className={columnLabelClass}>{col.heading}</p>}
          <ul>
            {col.items.map((item) => (
              <li key={item.href + item.label}><CompactLink item={item} onClick={onClick} /></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function NavItemLink({ item, onClick }: { item: SiteNavLink; onClick?: () => void }) {
  const inner = (
    <>
      <span className="block font-medium">{item.label}</span>
      {item.description && <span className="block text-xs mt-0.5 text-secondary-500 dark:text-secondary-400">{item.description}</span>}
    </>
  );
  // External sites open in a new tab; static /public pages need a full page load.
  if (item.external) {
    return <a href={item.href} target="_blank" rel="noopener noreferrer" className={itemClass} onClick={onClick}>{inner}</a>;
  }
  if (item.isStatic) {
    return <a href={item.href} className={itemClass} onClick={onClick}>{inner}</a>;
  }
  return <Link href={item.href} className={itemClass} onClick={onClick}>{inner}</Link>;
}

/**
 * The site's top bar, on every page: the landing page's layout (grouped dropdowns, pricing, one
 * primary button), collapsing to a menu button whenever that doesn't fit on one line, plus the account section the old app
 * drawer had — who is signed in, their account pages, dark mode, switch wallet, logout, and the
 * client and API versions.
 *
 * Styled only through theme classes, so it wears whichever look config/looks gives the app pages.
 */
export default function SiteNav({ className = '' }: Props) {
  const router = useRouter();
  const t = usePageT();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Collapses to the menu button whenever the full bar doesn't fit (brand gap-6 = 24px).
  const { rowRef, brandRef, linksRef, actionsRef, barPart, menuPart, rowClip } = useBarFit(24, () => setMobile(false));

  const [siteName, setSiteName] = useState(SSR_DEFAULT_SITE_NAME);
  useEffect(() => setSiteName(getSiteNameFromDomain()), []);

  // The active brand names the site: a partner's, or the record our own domain maps to
  // (stabledrop.me, conduit-ucpi.com, instantescrow.nz… — see HOST_BRANDS in config/brands).
  // The hostname helper only covers the moment before a brand is resolved.
  //
  // Only a partner swaps our text wordmark for a logo; our own domains keep the wordmark.
  const brand = useOptionalBrand();
  const partnerBrand = usePartnerBrand();
  const displayName = brand?.name ?? siteName;
  const displaySubtitle = brand?.tagline ?? '';
  const partnerLogo = partnerBrand?.assets.logo;

  const { canGoBack, goBack } = useNavigation();
  const { user, disconnect, switchWallet, isConnected, state } = useAuth();
  const { config } = useConfig();
  const signedIn = !!isConnected;
  const isAdmin = !!(user as any)?.isAdmin;
  const canSwitchWallet = state?.providerName === 'web3auth';
  const wallet = user?.walletAddress;
  const userLabel = (user as any)?.username
    ? `@${(user as any).username}`
    : user?.email || (wallet ? `${wallet.slice(0, 6)}…${wallet.slice(-4)}` : t('nav.signedIn'));
  const clientVersion = formatVersion(CLIENT_GIT_TAG, CLIENT_GIT_SHA);
  const apiVersion = formatVersion(config?.gitTag, config?.gitSha);

  const pricingHref = SITE_NAV_PRICING.href;
  // StableDrop's own marketing (products, solutions, resources, pricing) isn't a partner's product:
  // their bar is their brand, the app's actions and the account menu. Their home is the dashboard.
  const marketing = !partnerBrand;
  const apiOrigin = useApiOrigin();
  const groups = marketing ? siteNavGroups({ projectsLive: config?.projectsLive === true, apiOrigin }) : [];
  const homeHref = marketing ? '/' : '/dashboard';
  const account = accountLinks({ emailVerificationLive: config?.emailVerificationLive === true, isAdmin });

  // Close on a click outside, Escape, or navigating somewhere.
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  useEffect(() => {
    const done = () => { setOpen(null); setMobile(false); };
    router.events?.on('routeChangeStart', done);
    return () => router.events?.off('routeChangeStart', done);
  }, [router.events]);

  const closeAll = () => { setOpen(null); setMobile(false); };
  const handleLogout = async () => {
    closeAll();
    await disconnect();
    router.push('/');
  };
  const handleSwitchWallet = async () => {
    try {
      await switchWallet();
      closeAll();
    } catch (error) {
      console.error('Failed to switch wallet:', error);
    }
  };

  /** Who is signed in, their pages, and the controls — shared by the account menu and the mobile panel. */
  const accountSection = (
    <div className="space-y-3">
      <div className="px-3">
        <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{userLabel}</p>
        <p className="text-xs text-secondary-500 dark:text-secondary-400">{t('nav.connected')}</p>
      </div>
      <div>
        {account.map((link) => (
          <Link key={link.href} href={link.href} className={itemClass} onClick={closeAll}>
            <span className="block font-medium">{link.label}</span>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between px-3">
        <span className="text-sm text-secondary-600 dark:text-secondary-300">{t('nav.darkMode')}</span>
        <ThemeToggle />
      </div>
      <div className="px-3 space-y-2">
        {canSwitchWallet && (
          <button type="button" onClick={handleSwitchWallet} className={`${itemClass} w-full text-left !px-0`}>
            {t('nav.switchWallet')}
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full px-4 py-2 text-sm font-medium rounded-lg bg-secondary-100 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:bg-secondary-200 dark:hover:bg-secondary-700 transition-colors"
        >
          {t('nav.logout')}
        </button>
      </div>
      <VersionBox clientVersion={clientVersion} apiVersion={apiVersion} />
    </div>
  );

  return (
    <div className={className}>
      <nav
        className="w-full bg-white dark:bg-secondary-900 border-b border-secondary-200 dark:border-secondary-800 transition-colors"
        aria-label={t('nav.primaryAria')}
        ref={barRef}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={rowRef} className={`relative flex items-center justify-between h-16 ${rowClip}`}>
            <div className="flex items-center gap-6 min-w-0">
              <div ref={brandRef} className="flex items-center shrink-0 whitespace-nowrap">
                {canGoBack && (
                  <button
                    type="button"
                    onClick={goBack}
                    className="mr-3 p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                    aria-label={t('nav.goBack')}
                  >
                    <ArrowLeftIcon className="w-5 h-5 text-secondary-600 dark:text-secondary-300" />
                  </button>
                )}
                <Link href={homeHref} className="flex flex-col">
                  {partnerLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={partnerLogo} alt={displayName} style={{ height: partnerBrand?.assets.logoHeight ?? '1.75rem' }} className="w-auto" />
                  ) : (
                    <span className="text-lg font-bold italic text-secondary-900 dark:text-white">{displayName}</span>
                  )}
                  <span className="text-xs text-primary-600 dark:text-primary-400 -mt-1">{displaySubtitle}</span>
                </Link>
              </div>

              <ul ref={linksRef} className={`${barPart} items-center gap-1 whitespace-nowrap`}>
                {groups.map((group) => {
                  const isOpen = open === group.label;
                  return (
                    // A wide panel spans the bar, so its <li> is not the positioning parent: the row is.
                    <li key={group.label} className={group.columns ? '' : 'relative'}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        onClick={() => setOpen(isOpen ? null : group.label)}
                        className={barItemClass}
                      >
                        {group.label}
                        <Chevron open={isOpen} />
                      </button>
                      {/*
                        ⚠️ THE PANEL IS ALWAYS IN THE PAGE, OPEN OR NOT. It used to be rendered only
                           once its button had been clicked, so the HTML we publish carried four
                           menu buttons and none of the links under them: a search engine or an
                           assistant reading a page found no way from it to the rest of the site.
                           `hidden` shuts it for people and for screen readers and leaves the
                           links in the markup. (The same lesson as the FAQ's answers.)
                      */}
                      {group.columns ? (
                        <div role="menu" hidden={!isOpen} className={`${panelClass} left-0 right-0 !mt-0 p-4 whitespace-normal`}>
                          <NavColumns
                            columns={group.columns}
                            onClick={() => setOpen(null)}
                            className={`grid gap-x-4 gap-y-6 ${COLUMN_GRID[Math.min(group.columns.length, 5)]}`}
                          />
                        </div>
                      ) : (
                        <div role="menu" hidden={!isOpen} className={`${panelClass} left-0 w-80 whitespace-normal`}>
                          {group.items.map((item) => (
                            <NavItemLink key={item.href + item.label} item={item} onClick={() => setOpen(null)} />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
                {marketing && (
                  <li>
                    <Link href={pricingHref} className={barItemClass}>{SITE_NAV_PRICING.label}</Link>
                  </li>
                )}
              </ul>
            </div>

            <div ref={actionsRef} className={`${barPart} right-0 items-center gap-3 whitespace-nowrap`}>
              {signedIn ? (
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={open === 'account'}
                    aria-haspopup="true"
                    aria-label={t('nav.accountMenu')}
                    onClick={() => setOpen(open === 'account' ? null : 'account')}
                    className={`${barItemClass} max-w-[14rem]`}
                  >
                    <span className="truncate">{userLabel}</span>
                    <Chevron open={open === 'account'} />
                  </button>
                  {open === 'account' && (
                    <div role="menu" className={`${panelClass} right-0 w-72 py-3`}>
                      {accountSection}
                    </div>
                  )}
                </div>
              ) : (
                // "Dashboard", not "Sign in": the same door for new and returning visitors, and it signs them in.
                // API keys likewise signs them in, so a merchant can reach it before they have an account.
                <>
                  <Link href="/api-keys" className="px-3 py-2 text-sm text-secondary-900 dark:text-white hover:opacity-80">
                    {t('nav.apiKeys')}
                  </Link>
                  <Link href="/dashboard" className="px-3 py-2 text-sm text-secondary-900 dark:text-white hover:opacity-80">
                    {t('nav.dashboard')}
                  </Link>
                </>
              )}
              {/* Signed in, the control is in the account menu. Signed out there is no menu, so it is here. */}
              {!signedIn && <ThemeToggle className="!h-9 !w-9" />}
              <Link href={MAKE_PAYMENT_HREF} className={`${btnPrimary} !px-4 !py-2 !text-sm`}>
                {t('nav.pay')}
              </Link>
              <Link href="/create" className={`${btnPrimary} !px-4 !py-2 !text-sm`}>
                {t('nav.requestPayment')}
              </Link>
            </div>

            <button
              type="button"
              className={`${menuPart} p-2 rounded-lg text-secondary-700 dark:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-800`}
              aria-label={mobile ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={mobile}
              onClick={() => setMobile((m) => !m)}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                {mobile ? (
                  <path d="M4 4l14 14M18 4L4 18" stroke="currentColor" strokeWidth="2" />
                ) : (
                  <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobile && (
          <div className={`${menuPart} border-t border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900 max-h-[calc(100vh-4rem)] overflow-y-auto`}>
            <div className="px-4 py-4 space-y-6">
              {signedIn && (
                <div className="pb-4 border-b border-secondary-200 dark:border-secondary-800">{accountSection}</div>
              )}
              {groups.map((group) => (
                <div key={group.label}>
                  <p className="px-3 text-xs uppercase tracking-wider mb-2 text-secondary-500 dark:text-secondary-400">{group.label}</p>
                  {group.columns ? (
                    <NavColumns columns={group.columns} onClick={closeAll} className="grid gap-y-4 sm:grid-cols-2" />
                  ) : (
                    group.items.map((item) => (
                      <NavItemLink key={item.href + item.label} item={item} onClick={closeAll} />
                    ))
                  )}
                </div>
              ))}
              {marketing && <Link href={pricingHref} className={itemClass} onClick={closeAll}>{SITE_NAV_PRICING.label}</Link>}
              {!signedIn && (
                <Link href="/api-keys" className={itemClass} onClick={closeAll}>
                  <span className="block font-medium">{t('nav.apiKeys')}</span>
                </Link>
              )}
              {!signedIn && (
                <div className="flex items-center justify-between px-3">
                  <span className="text-sm text-secondary-600 dark:text-secondary-300">{t('nav.darkMode')}</span>
                  <ThemeToggle />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                {!signedIn && (
                  <Link href="/dashboard" className="flex-1 inline-flex items-center justify-center px-4 py-3 text-sm font-medium border border-secondary-300 dark:border-secondary-600 rounded-[var(--wl-button-radius)] text-secondary-900 dark:text-white" onClick={closeAll}>
                    {t('nav.dashboard')}
                  </Link>
                )}
                <Link href={MAKE_PAYMENT_HREF} className={`${btnPrimary} flex-1 !px-4`} onClick={closeAll}>
                  {t('nav.pay')}
                </Link>
                <Link href="/create" className={`${btnPrimary} flex-1 !px-4`} onClick={closeAll}>
                  {t('nav.requestPayment')}
                </Link>
              </div>
              {!signedIn && <VersionBox clientVersion={clientVersion} apiVersion={apiVersion} />}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}

/**
 * The frontend and the API are separate deployments and can drift, so both are always shown,
 * even when they agree: the point is reading off which half is which.
 */
function VersionBox({ clientVersion, apiVersion }: { clientVersion: string; apiVersion: string }) {
  const t = usePageT();
  return (
    <div className="mx-3 px-2 py-1.5 bg-secondary-50 dark:bg-secondary-800 rounded text-xs text-secondary-500 dark:text-secondary-400" aria-label={t('nav.versionAria')}>
      <div className="flex items-center justify-between">
        <span className="font-medium">{t('nav.client')}</span>
        <span className="font-mono">{clientVersion || t('nav.unknownVersion')}</span>
      </div>
      <div className="flex items-center justify-between mt-0.5">
        <span className="font-medium">API</span>
        <span className="font-mono">{apiVersion || t('nav.unknownVersion')}</span>
      </div>
    </div>
  );
}
