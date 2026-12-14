import { useState } from 'react';
import Head from 'next/head';
import { useAuth } from '@/components/auth';
import { useWalletAddress } from '@/hooks/useWalletAddress';
import SignInPrompt from '@/components/auth/SignInPrompt';
import { SkeletonCard } from '@/components/ui/Skeleton';
import LiquidityExplorer from '@/components/marketplace/LiquidityExplorer';
import MyOffersList from '@/components/marketplace/MyOffersList';
import { useMarketplaceT } from '@/config/locales/pages/marketplace';

type Tab = 'explore' | 'positions';

/**
 * The liquidity provider's side of the marketplace (MARKETPLACE_OPENSPEC §15.6d, §15.6f).
 *
 * Two views, and the second is not optional furniture: an LP's offers become withdrawable through
 * conditions nothing on-chain announces — expiry emits no event at all, and someone else's
 * acceptance emits an event about a different vault. Without a place to see their own offers, an
 * LP with recoverable capital has no way to learn it.
 */
export default function LiquidityPage() {
  const { isLoading, isConnected } = useAuth();
  const { walletAddress, isLoading: isWalletAddressLoading } = useWalletAddress();
  const [tab, setTab] = useState<Tab>('explore');
  const t = useMarketplaceT();

  if (isLoading || isWalletAddressLoading) {
    return (
      <div className="bg-white dark:bg-secondary-900 transition-colors">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-24 lg:pt-32 pb-16 space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  // Signed out: the same sign-in screen as /dashboard; once signed in, straight into the page.
  if (!isConnected) {
    return (
      <SignInPrompt
        eyebrow={t('liquidity.title')}
        body={t('liquidity.signIn.body')}
      />
    );
  }

  return (
    <>
      <Head>
        <title>{t('liquidity.seo.title')}</title>
      </Head>

      <div className="bg-white dark:bg-secondary-900 transition-colors min-h-screen">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-24 lg:pt-32 pb-16">
          <h1 className="text-2xl font-semibold text-secondary-900 dark:text-white mb-1">{t('liquidity.title')}</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-8">
            {t('liquidity.subtitle')}
          </p>

          <div className="flex gap-6 border-b border-secondary-200 dark:border-secondary-700 mb-6">
            {([
              ['explore', t('liquidity.tab.explore')],
              ['positions', t('common.yourOffers')]
            ] as Array<[Tab, string]>).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`pb-2 text-sm transition-colors ${
                  tab === key
                    ? 'text-secondary-900 dark:text-white font-medium border-b-2 border-secondary-900 dark:border-white'
                    : 'text-secondary-500 dark:text-secondary-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'explore' ? (
            <LiquidityExplorer walletAddress={walletAddress || undefined} />
          ) : (
            <MyOffersList lpAddress={walletAddress || undefined} />
          )}
        </div>
      </div>
    </>
  );
}
