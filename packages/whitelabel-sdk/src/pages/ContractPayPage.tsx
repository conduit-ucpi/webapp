import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { ethers } from 'ethers';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import PaymentRequestIntro from '@/components/contracts/PaymentRequestIntro';
import RequestPreviewScreen from '@/components/contracts/RequestPreviewScreen';
import { useRequestPreview } from '@/hooks/useRequestPreview';
import CustomArbiterNotice from '@/components/contracts/CustomArbiterNotice';
import { usePayableContract } from '@/hooks/usePayableContract';
import { reportPaymentLinkOpened } from '@/lib/reportPaymentLinkOpened';
import type { PendingContract } from '@/types';
import { getSiteNameFromDomain } from '@/utils/siteName';
import PayPage, { type PayRequest } from './PayPage';
import { useT } from '../i18n';
import { useOptionalBrand, useContractBrand } from '../theme/BrandProvider';

/**
 * /contract-pay?contractId= — pay a request someone made on /create.
 *
 * ⚠️ A THIN WRAPPER OVER /pay, as /contract-create is. PayPage does the paying, through
 *    ap2service: the request's prepare makes the signed-in wallet its buyer and quotes the escrow
 *    (the same address this page always derived, so links already sent still pay where they
 *    did), and settle creates it. This page only finds the request, says when it cannot be paid,
 *    and hands its terms over.
 */

/**
 * AppKit's AUTH (embedded wallet) connector rehydrates through an auth iframe. Until that
 * round-trip finishes, isConnected is false while authLoading is true — and on a flaky
 * connection it may never finish. Give up after this and render the signed-out screens instead.
 */
const AUTH_REHYDRATE_TIMEOUT_MS = 5000;

/** contractservice's stand-ins for "no email": not something to show a payer. */
const PLACEHOLDER_EMAIL = /^(createdempty@conduit-ucpi\.com|noemail@notsupplied\.com|noemail@notprovided\.com|no-email@placeholder\.com)$/i;

/** The request's terms as PayPage takes them, or null while the token is not yet known. */
function requestFrom(contract: PendingContract, decimals: number | undefined): PayRequest | null {
  if (decimals === undefined) return null;
  const baseUnits = Math.round(contract.amount);
  const whole = ethers.formatUnits(BigInt(baseUnits), decimals).replace(/\.0$/, '');
  return {
    id: contract.id,
    terms: {
      seller: contract.sellerAddress,
      amount: whole,
      amountBaseUnits: baseUnits,
      description: contract.description,
      expiryTimestamp: contract.expiryTimestamp,
      deliveryDisputeWindow: contract.deliveryDisputeWindow,
      tokenSymbol: contract.currencySymbol || 'USDC',
      ...(contract.arbiterAddress ? { arbiter: contract.arbiterAddress } : {}),
    },
    sellerLabel:
      contract.sellerEmail && !PLACEHOLDER_EMAIL.test(contract.sellerEmail) ? contract.sellerEmail : undefined,
    notice: <CustomArbiterNotice arbiterAddress={contract.arbiterAddress} arbiterEmail={contract.arbiterEmail} />,
  };
}

export default function ContractPay() {
  const t = useT();
  const router = useRouter();
  const { contractId } = router.query;
  const { config } = useConfig();
  const { authenticatedFetch, isLoading: authLoading, isConnected, address } = useAuth();
  const brand = useOptionalBrand();
  const pageTitle = t('pay.docTitle', { brand: brand?.name ?? getSiteNameFromDomain() });

  const [introDismissed, setIntroDismissed] = useState(false);
  const [authWaitElapsed, setAuthWaitElapsed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setAuthWaitElapsed(true), AUTH_REHYDRATE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  // Read once the payer is signed in: a request is only readable to a session.
  const { contract, isLoadingContract, contractError, takeEarlyPrepare } = usePayableContract({
    contractId,
    isConnected,
    address,
    authenticatedFetch,
  });
  const signedIn = isConnected || !!address;
  // The request's details for a buyer not yet signed in, when nobody has claimed it (public;
  // decided 16 Dec 2026). 'none' for every other request, which keeps the intro → sign-in flow.
  const preview = useRequestPreview(contractId, !signedIn);
  const previewed = typeof preview === 'object' ? preview : null;

  // The payer sees the partner the request was made under, even from a link that lost its ?b=.
  useContractBrand(contract?.brandId ?? previewed?.brandId);
  // Coming back from the onramp: the wallet reconnects a moment after the session does.
  const returning = router.query.resuming === '1' || router.query.method === 'qr';

  // Recorded on arrival, signed in or not, because a visitor who leaves at the sign-in screen
  // leaves no other trace. Coming back from the onramp is the same visit, not another opening:
  // the report remembers the tab, because Coinbase returns to the plain link.
  useEffect(() => {
    if (router.isReady && typeof contractId === 'string' && !returning) {
      void reportPaymentLinkOpened(contractId);
    }
  }, [router.isReady, contractId, returning]);

  const screen = (body: React.ReactNode) => (
    <div className="min-h-screen bg-white dark:bg-secondary-900 transition-colors">
      <Head>
        <title>{pageTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* A link to one party's payment: never a search result. */}
        <meta name="robots" content="noindex" />
      </Head>
      {body}
    </div>
  );

  const message = (title: string, detail: string) =>
    screen(
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-6 max-w-md mx-auto">
          <h2 className="text-xl font-semibold text-red-600 mb-4">{title}</h2>
          <p className="text-secondary-600 dark:text-secondary-300 mb-6">{detail}</p>
          <Button onClick={() => router.push('/dashboard')} variant="outline">{t('common.goToDashboard')}</Button>
        </div>
      </div>
    );

  // One loading screen for both waits (signing in, then reading the request), so the second does
  // not replace the first with a bare spinner: the line of text vanishing read as a flicker.
  const loading = screen(
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center p-6">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-secondary-600 dark:text-secondary-300">{t('pay.loading')}</p>
      </div>
    </div>
  );

  const previewToken = previewed
    ? config?.supportedTokens?.find(
        (candidate: { symbol: string }) => candidate.symbol.toUpperCase() === previewed.currencySymbol.toUpperCase()
      )
    : undefined;
  /**
   * The previewed card with `below` under it. ⚠️ THE SAME CARD AND PLACE AS PAYPAGE'S, so signing
   * in changes only what is under it. Null until the token's decimals are known.
   */
  const previewScreen = (below: 'signIn' | 'preparing') =>
    previewed && previewToken
      ? screen(<RequestPreviewScreen preview={previewed} decimals={previewToken.decimals} below={below} />)
      : null;

  if ((authLoading || returning) && !signedIn && !authWaitElapsed) return previewScreen('preparing') ?? loading;

  if (router.isReady && !contractId) return message(t('pay.invalidLink'), t('pay.noId'));

  // Signed out, and the request can be shown: its details, with the sign-in choices under them.
  if (!signedIn && preview === 'loading' && typeof contractId === 'string') return loading;
  if (!signedIn && previewed) return previewScreen('signIn') ?? loading;

  // A signed-out buyer arriving from a link or QR whose request has no preview (it has a named
  // buyer, or the preview is unavailable): what this is, before being asked to sign in.
  if (!signedIn && !introDismissed) {
    return screen(
      <div className="min-h-screen flex items-center justify-center">
        <PaymentRequestIntro onContinue={() => setIntroDismissed(true)} />
      </div>
    );
  }

  // PayPage asks a signed-out payer to sign in, the way /pay always does.
  if (!signedIn) return screen(<PayPage />);

  // ⚠️ SAID, NOT "NOT FOUND". An expired request used to be reported as missing, which sent its
  //    buyer looking for a link that was fine.
  if (contractError && /expired/i.test(contractError)) {
    return message(t('pay.expiredTitle'), t('pay.expiredDetail'));
  }
  if (!contract && !isLoadingContract) return message(t('pay.notFound'), t('pay.notFoundDetail'));

  const token = config?.supportedTokens?.find(
    (candidate: { symbol: string }) =>
      candidate.symbol.toUpperCase() === (contract?.currencySymbol || 'USDC').toUpperCase()
  );
  // With the prepare that was asked for while the request was read, for the page to pick up.
  const terms = contract ? requestFrom(contract, token?.decimals) : null;
  // Signed in and still reading the request: the card the buyer was just looking at stays.
  if (!terms) return previewScreen('preparing') ?? loading;
  const request: PayRequest = { ...terms, takeEarlyPrepare };

  // Keyed by the request, so a different one in the same tab starts from nothing.
  return screen(<PayPage key={request.id} request={request} />);
}
