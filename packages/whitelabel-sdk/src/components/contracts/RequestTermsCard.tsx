import ReviewRequest from '@/components/contracts/ReviewRequest';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useFeeQuote } from '@/hooks/useFeeQuote';
import { getNetworkName } from '@/utils/networkUtils';
import { useT } from '../../i18n';

/**
 * A request's (or a merchant checkout's) terms as its payer confirms them: the card at the top of
 * /contract-pay.
 *
 * ⚠️ ONE CARD, BEFORE AND AFTER SIGN-IN. A buyer opening a request link sees this card above the
 *    sign-in choices (from the public preview), and the same card, in the same place, once signed
 *    in on PayPage: only what is under it changes. So it fetches its own fee figures (the fee
 *    quote is public) instead of taking them from the page, or they would change at sign-in.
 */
export interface RequestTermsCardProps {
  /** Whole token units, as the request's terms give it. */
  amount: string;
  tokenSymbol: string;
  /** Decimals to show the figures to; the token's. */
  decimals?: number;
  description: string;
  /** 0 = paid out at once (instant). */
  expiryTimestamp: number;
  deliveryDisputeWindow?: number;
  /** Who is being paid: their email (partly hidden before sign-in) or address. */
  payingLabel: string;
  /** Only once signed in: where the receipt goes. */
  notifyEmail?: string;
}

export default function RequestTermsCard({
  amount,
  tokenSymbol,
  decimals = 6,
  description,
  expiryTimestamp,
  deliveryDisputeWindow = 0,
  payingLabel,
  notifyEmail,
}: RequestTermsCardProps) {
  const t = useT();
  const { config } = useConfig();
  const amountInTokens = parseFloat(amount) || 0;
  const fee = useFeeQuote(amountInTokens > 0 ? amountInTokens : null, tokenSymbol);
  const figure = (of: (fee: number) => number) =>
    fee.state === 'quoted'
      ? `${of(fee.fee).toFixed(decimals)} ${tokenSymbol}`
      : fee.state === 'loading' || fee.state === 'idle'
        ? '…'
        : '—';

  return (
    <ReviewRequest
      title={t('push.review')}
      amount={amount}
      tokenSymbol={tokenSymbol}
      networkLabel={config ? getNetworkName(config.chainId) : undefined}
      description={description}
      payoutTimestamp={expiryTimestamp}
      isInstantPayment={expiryTimestamp === 0}
      deliveryDisputeWindow={deliveryDisputeWindow}
      notifyEmail={notifyEmail}
      extraRows={[
        { label: t('push.paying'), value: payingLabel },
        { label: t('push.sellerReceives'), value: figure((f) => amountInTokens - f) },
        { label: t('push.fee'), value: figure((f) => f) },
      ]}
      nextBody={null}
      compact
      moneyFirst
    />
  );
}
