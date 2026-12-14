import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ExpandableHash from '@/components/ui/ExpandableHash';
import { displayCurrency } from '@/utils/currency';
import { hoursUntil } from '@/utils/marketplace';
import { AcceptFlowNotice } from '@/components/marketplace/OfferDisclosures';
import type { OfferView } from '@/types/marketplace';
import { withNodes } from '@conduit-ucpi/whitelabel-sdk';
import { useMarketplaceT } from '@/config/locales/pages/marketplace';

interface OfferDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer: OfferView;
  /** The escrow's gross amount, before the platform fee the escrow itself charges. */
  nominalAmount?: number;
  /** What the escrow actually pays the recipient: nominal − platform fee. */
  payoutAmount?: number;
  maturity?: number;
  tokenSymbol: string;
  busy: boolean;
  /** Progress text during the two-transaction accept flow. */
  stage: string | null;
  onAccept: () => void;
  onDecline: () => void;
}

/** One figure, with its explanation underneath where it needs one. */
function Row({
  label,
  value,
  tokenSymbol,
  negative,
  strong,
  divider,
  note,
}: {
  label: string;
  value: number | string;
  tokenSymbol: string;
  negative?: boolean;
  strong?: boolean;
  divider?: boolean;
  note?: string;
}) {
  return (
    <div className={divider ? 'border-t border-secondary-200 pt-2 mt-1' : ''}>
      <div
        className={`flex justify-between ${
          strong
            ? 'font-medium text-secondary-900'
            : 'text-secondary-700'
        }`}
      >
        <span>{label}</span>
        <span>
          {negative ? '− ' : ''}
          {displayCurrency(value, 'microUSDC')} {tokenSymbol}
        </span>
      </div>
      {note && <p className="text-xs text-secondary-500 mt-1">{note}</p>}
    </div>
  );
}

/**
 * One offer, explained end to end, with the decision at the bottom.
 *
 * ⚠️ THE SELLER IS COMPARING TWO FUTURES AND THE SCREEN MUST SHOW BOTH NET (§8.5a, §13.10).
 *    Waiting pays the escrow's payout — nominal less the platform fee — not the nominal. The
 *    offer pays `netAmount` now and the residual at maturity. Comparing a net against a gross
 *    on either side flatters one of them, and the seller cannot tell which.
 *
 * ⚠️ THE RESIDUAL IS NOT A CHARGE. It is the seller's own money, withheld at acceptance and
 *    paid to them at settlement (OfferVault.releaseHoldback). Shown as a deduction from the
 *    immediate figure and then added back into the total, because both are true and a seller
 *    shown only the deduction reads it as a fee.
 *
 * The figures come from the offer as the contracts recorded it — `netAmount`, `fee` and
 * `holdback` are separate fields on OfferCreated precisely so an offer can be judged on all
 * three. A smaller offer with no residual can be the better one.
 *
 * ⚠️ NO `dark:` VARIANTS IN HERE. The shared Modal paints `bg-white` and carries no dark
 *    surface of its own, so a `dark:bg-secondary-900` panel renders dark grey on a white
 *    sheet whenever the theme is dark — which is how this shipped unreadable the first time.
 *    MakeOfferModal can use them because it paints its own `bg-white dark:bg-secondary-800`;
 *    anything inside Modal cannot. ContractDetailsModal, which this follows, uses none.
 */
export default function OfferDetailsModal({
  isOpen,
  onClose,
  offer,
  nominalAmount,
  payoutAmount,
  maturity,
  tokenSymbol,
  busy,
  stage,
  onAccept,
  onDecline,
}: OfferDetailsModalProps) {
  const t = useMarketplaceT();
  const num = (v: string | null | undefined) => Number(v ?? 0);

  const netNow = num(offer.netAmount);
  const residual = num(offer.holdback);
  const venueFee = num(offer.fee);
  const deposit = num(offer.offerAmount);

  // What the seller ends up with if nothing is disputed: the immediate payment plus the
  // residual coming back. Equals deposit − venue fee, which is the honest comparison figure.
  const totalIfClean = netNow + residual;

  // The platform fee the ESCROW charges, distinct from the venue fee on the offer. Derived by
  // subtraction rather than recomputed from the fee schedule, so it always reconciles with the
  // payout actually read from the chain.
  const platformFee =
    nominalAmount !== undefined && payoutAmount !== undefined ? nominalAmount - payoutAmount : null;

  const givenUp = payoutAmount !== undefined ? payoutAmount - totalIfClean : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('details.title')}
      size="large"
      children={
        <div className="space-y-6">
          {/* Header — the headline is what lands in their wallet today. */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-4 border-b border-secondary-200 gap-3">
            <div>
              <h3 className="text-xl font-semibold text-secondary-900">
                {t('details.heading')}
              </h3>
              <div className="text-sm text-secondary-600 mt-1">
                {withNodes(t('details.from'), { lp: <ExpandableHash hash={offer.lp || ''} /> })}
              </div>
              {offer.offerExpiry && (
                <p className="text-sm text-secondary-500 mt-1">
                  {t('details.lapses', { hours: hoursUntil(offer.offerExpiry) })}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-secondary-900">
                {displayCurrency(netNow, 'microUSDC')}
              </p>
              <p className="text-sm text-secondary-500 mt-1">
                {t('details.paidToday')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ── What waiting is worth ── */}
            <div className="space-y-3">
              <h4 className="font-semibold text-secondary-900 text-lg">
                {t('details.wait.heading')}
              </h4>
              <div className="rounded-lg bg-secondary-50 p-3 text-sm space-y-1">
                {nominalAmount !== undefined ? (
                  <>
                    <Row label={t('details.wait.amount')} value={nominalAmount} tokenSymbol={tokenSymbol} />
                    {platformFee !== null && platformFee > 0 && (
                      <Row
                        label={t('common.platformFee')}
                        value={platformFee}
                        tokenSymbol={tokenSymbol}
                        negative
                      />
                    )}
                    <Row
                      label={t('details.wait.receive')}
                      value={payoutAmount ?? nominalAmount}
                      tokenSymbol={tokenSymbol}
                      strong
                      divider
                      note={
                        maturity
                          ? t('details.wait.note.date', { date: new Date(maturity * 1000).toLocaleDateString() })
                          : t('details.wait.note.noDate')
                      }
                    />
                  </>
                ) : (
                  <p className="text-secondary-500">
                    {t('details.wait.unreadable')}
                  </p>
                )}
              </div>
            </div>

            {/* ── What the offer is worth ── */}
            <div className="space-y-3">
              <h4 className="font-semibold text-secondary-900 text-lg">
                {t('details.accept.heading')}
              </h4>
              <div className="rounded-lg bg-secondary-50 p-3 text-sm space-y-1">
                <Row label={t('common.offer')} value={deposit} tokenSymbol={tokenSymbol} />
                <Row label={t('details.accept.marketplaceFee')} value={venueFee} tokenSymbol={tokenSymbol} negative />
                {residual > 0 && (
                  <Row label={t('details.accept.residualHeld')} value={residual} tokenSymbol={tokenSymbol} negative />
                )}
                <Row
                  label={t('details.accept.receiveToday')}
                  value={netNow}
                  tokenSymbol={tokenSymbol}
                  strong
                  divider
                />
                {residual > 0 && (
                  <Row
                    label={t('details.accept.residualAtMaturity')}
                    value={residual}
                    tokenSymbol={tokenSymbol}
                    note={t('details.accept.residualNote')}
                  />
                )}
                {residual > 0 && (
                  <Row
                    label={t('details.accept.total')}
                    value={totalIfClean}
                    tokenSymbol={tokenSymbol}
                    strong
                    divider
                  />
                )}
              </div>
            </div>
          </div>

          {/* The comparison, stated once, with both sides net. */}
          {givenUp !== null && givenUp > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-blue-900">
                    {t('details.cost.heading')}
                  </h4>
                  <p className="text-blue-800 text-sm mt-1">
                    {maturity
                      ? t('details.cost.date', { date: new Date(maturity * 1000).toLocaleDateString() })
                      : t('details.cost.maturity')}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-2xl font-bold text-blue-900">
                    {displayCurrency(givenUp, 'microUSDC')}
                  </p>
                  <p className="text-xs text-blue-600">{tokenSymbol}</p>
                </div>
              </div>
            </div>
          )}

          {residual > 0 && (
            <p className="text-sm text-secondary-600">
              {t('details.residualWarning', { amount: displayCurrency(residual, 'microUSDC'), token: tokenSymbol })}
            </p>
          )}

          <AcceptFlowNotice />

          {stage && (
            <p className="text-sm text-secondary-600">
              <LoadingSpinner className="w-4 h-4 mr-2 inline" />
              {stage}
            </p>
          )}

          <div className="flex flex-wrap gap-2 justify-end border-t border-secondary-200 pt-4">
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              {t('details.close')}
            </Button>
            <Button type="button" variant="outline" onClick={onDecline} disabled={busy}>
              {t('common.decline')}
            </Button>
            <Button type="button" onClick={onAccept} disabled={busy}>
              {busy ? <LoadingSpinner className="w-4 h-4" /> : t('details.acceptButton')}
            </Button>
          </div>
        </div>
      }
    />
  );
}
