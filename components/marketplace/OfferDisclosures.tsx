import { withNodes } from '@conduit-ucpi/whitelabel-sdk';
import { displayCurrency } from '@/utils/currency';
import { useMarketplaceT } from '@/config/locales/pages/marketplace';

/**
 * The safety-critical disclosures (MARKETPLACE_OPENSPEC §15.1).
 *
 * ⚠️ THESE ARE NOT POLISH. Each one replaces a protection that was considered and deliberately
 *    left out of the contract, so omitting one removes the protection entirely rather than
 *    degrading it. They live here as components so a new screen inherits them rather than
 *    reinventing a weaker version.
 */

interface NetProceedsProps {
  offerAmount: string | null;
  fee: string | null;
  holdback: string | null;
  netAmount: string | null;
  tokenSymbol: string;
}

/**
 * What the seller actually receives (§8.5a, §13.10, §5.3).
 *
 * ⚠️ THE HEADLINE FIGURE MUST BE THE NET, NOT THE OFFER. A seller shown "10,000" who receives
 *    8,900 reads it as theft. Fee and holdback are separate fields on `OfferCreated` precisely so
 *    offers can be compared on both — a smaller offer with no holdback can beat a larger one.
 */
export function NetProceedsBreakdown({ offerAmount, fee, holdback, netAmount, tokenSymbol }: NetProceedsProps) {
  const t = useMarketplaceT();
  const hasHoldback = !!holdback && holdback !== '0';

  return (
    <div className="rounded-md bg-gray-50 dark:bg-secondary-900/60 p-3 text-sm space-y-1">
      <div className="flex justify-between text-gray-600 dark:text-secondary-300">
        <span>{t('common.offer')}</span>
        <span>{displayCurrency(offerAmount ?? 0, 'microUSDC')} {tokenSymbol}</span>
      </div>
      <div className="flex justify-between text-gray-600 dark:text-secondary-300">
        <span>{t('common.platformFee')}</span>
        <span>− {displayCurrency(fee ?? 0, 'microUSDC')} {tokenSymbol}</span>
      </div>
      {hasHoldback && (
        <div className="flex justify-between text-gray-600 dark:text-secondary-300">
          <span>{t('net.heldBack')}</span>
          <span>− {displayCurrency(holdback!, 'microUSDC')} {tokenSymbol}</span>
        </div>
      )}
      <div className="flex justify-between font-medium text-gray-900 dark:text-white border-t border-gray-200 dark:border-secondary-700 pt-2 mt-1">
        <span>{t('net.receiveNow')}</span>
        <span>{displayCurrency(netAmount ?? 0, 'microUSDC')} {tokenSymbol}</span>
      </div>
      {hasHoldback && (
        <p className="text-xs text-gray-500 dark:text-secondary-400 pt-1">
          {t('net.heldBackNote', { amount: displayCurrency(holdback!, 'microUSDC'), token: tokenSymbol })}
        </p>
      )}
    </div>
  );
}

/**
 * What an LP is taking on (§11, §8.1a).
 *
 * ⚠️ THE ASYMMETRY IS THE POINT: an LP inherits a dispute they cannot evidence. They were not
 *    party to the work, hold none of the correspondence, and cannot testify to what was
 *    delivered. Their only levers are care in agreeing an arbiter, the holdback they set, and
 *    buying short-dated — which is why time to maturity leads rather than the discount.
 */
export function EvidenceAsymmetryNotice({ daysToMaturity }: { daysToMaturity: number }) {
  const t = useMarketplaceT();
  return (
    <div className="rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
      <div className="font-medium">
        {t(daysToMaturity === 1 ? 'evidence.title.one' : 'evidence.title.other', { count: daysToMaturity })}
      </div>
      <p className="mt-1">
        {t('evidence.body')}
      </p>
      <p className="mt-2 text-xs">
        {t('evidence.note')}
      </p>
    </div>
  );
}

/**
 * A residual already standing against this escrow (§5.3, §15.1).
 *
 * ⚠️ THE RESIDUAL TRAVELS WITH THE POSITION. Buy this cashflow and you become the beneficiary of
 *    a holdback someone else funded — money that comes to you at settlement and is not part of
 *    what you are paying for. An LP who is not shown it is pricing the wrong position.
 */
export function ExistingHoldbackNotice({
  holdback,
  funder,
  tokenSymbol
}: {
  holdback: string;
  funder: string | null;
  tokenSymbol: string;
}) {
  const t = useMarketplaceT();
  return (
    <div className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-800 dark:text-blue-200">
      <div className="font-medium">
        {t('existing.title', { amount: displayCurrency(holdback, 'microUSDC'), token: tokenSymbol })}
      </div>
      <p className="mt-1">
        {withNodes(t('existing.body'), {
          funder: funder ? <span className="font-mono text-xs">{funder}</span> : t('existing.previousBuyer')
        })}
      </p>
    </div>
  );
}

/**
 * The five-minute fuse on the accept flow (§3.2, §15.2).
 *
 * Expiry is a retry, never an error state: an expired approval is inert, moves nothing and blocks
 * nothing. Presenting it as a failure invites support tickets over a re-prompt.
 */
export function AcceptFlowNotice() {
  const t = useMarketplaceT();
  return (
    <p className="text-xs text-gray-500 dark:text-secondary-400">
      {t('acceptFlow.notice')}
    </p>
  );
}
