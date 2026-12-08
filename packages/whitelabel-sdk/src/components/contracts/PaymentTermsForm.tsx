/**
 * "Request a Payment" form - step 2 of the create sequence.
 *
 * Presentation only: validation and submission stay in CreateContractWizard.
 * Everything here is composed from existing pieces rather than reimplemented:
 *   - CurrencyAmountInput (layout="split")  dual amount + live exchange rate
 *   - AmountGuidance                        live fee / minimum / free test
 *   - ReleaseDateField                      payout date, timezone handling
 *   - AdvancedOptions                       collapsed arbiter override
 */

import CurrencyAmountInput from '@/components/ui/CurrencyAmountInput';
import AmountGuidance from '@/components/contracts/AmountGuidance';
import ReleaseDateField from '@/components/contracts/ReleaseDateField';
import AdvancedOptions from '@/components/contracts/AdvancedOptions';
import FeePayerToggle, { type FeePayer } from '@/components/contracts/FeePayerToggle';
import { TEST_AMOUNT, isTestAmount, parseAmount } from '@/utils/escrowFees';
import type { FeeQuote } from '@/hooks/useFeeQuote';
import { canBuyToken } from '@/utils/buyableToken';
import { useT } from '../../i18n';
import type { DeliveryTerms } from '@/hooks/useDeliveryTerms';

interface PaymentTermsFormProps {
  amount: string;
  onAmountChange: (value: string) => void;
  payoutTimestamp: number;
  onPayoutTimestampChange: (timestamp: number) => void;
  /** Release on payment rather than at a date - maps to a zero expiry on-chain */
  instantPayment?: boolean;
  onInstantPaymentChange?: (instant: boolean) => void;
  /** Delivery mode; offered only when onDeliveryModeChange is given. See ReleaseDateField. */
  deliveryMode?: boolean;
  onDeliveryModeChange?: (delivery: boolean) => void;
  deliveryTerms?: DeliveryTerms;
  description: string;
  onDescriptionChange: (value: string) => void;
  /** Omit both to hide the arbiter override, for flows that do not take one (/pay). */
  arbiterAddress?: string;
  onArbiterChange?: (value: string) => void;
  /**
   * The fee and "you receive" guidance under the amount — the SELLER's view. Off where the
   * person filling this in is the payer and the fee is quoted separately (/pay): they still get
   * the limits and the free-test button (AmountGuidance's `payer`).
   */
  showFeeGuidance?: boolean;
  /**
   * "Who pays the fee?", from the point of view of whoever fills this in. Offered only when
   * onFeePayerChange is given, and not for the free test amount, which carries no fee.
   */
  feePayer?: FeePayer;
  onFeePayerChange?: (value: FeePayer) => void;
  /** Set when the buyer pays the fee: the page's quote, with the escrow amount the buyer pays. */
  buyerPaysFeeQuote?: FeeQuote;
  /** Headings over the two amount fields; the seller's wording when omitted. */
  amountLabels?: { requested: string; receiving: string };
  errors: {
    amount?: string;
    expiry?: string;
    description?: string;
    arbiterAddress?: string;
  };
  tokenSymbol: string;
  tokenOptions?: string[];
  onTokenChange?: (symbol: string) => void;
  /** e.g. "Base network" */
  networkLabel?: string;
  /** e.g. "Balance: 342.10 USDC" - omitted while loading */
  balanceText?: string;
  /** The token a buyer could pay with instead, converted on payment (lib/stablecoinSwap). */
  payableWith?: string | null;
}

const DESCRIPTION_MAX = 160;

export default function PaymentTermsForm({
  amount,
  onAmountChange,
  payoutTimestamp,
  onPayoutTimestampChange,
  instantPayment,
  onInstantPaymentChange,
  deliveryMode,
  onDeliveryModeChange,
  deliveryTerms,
  description,
  onDescriptionChange,
  arbiterAddress,
  onArbiterChange,
  showFeeGuidance = true,
  feePayer = 'me',
  onFeePayerChange,
  buyerPaysFeeQuote,
  amountLabels,
  errors,
  tokenSymbol,
  tokenOptions,
  onTokenChange,
  networkLabel,
  balanceText,
  payableWith,
}: PaymentTermsFormProps) {
  const t = useT();
  return (
    <div className="rounded-2xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 p-5 sm:p-6 space-y-6">
      {/* Grouped so the parent's space-y-6 treats input and guidance as one
          block — the note has to read as part of the field, not a sibling. */}
      <div>
        <CurrencyAmountInput
          layout="split"
          value={amount}
          onChange={onAmountChange}
          tokenSymbol={tokenSymbol}
          tokenOptions={tokenOptions}
          onTokenChange={onTokenChange}
          networkLabel={networkLabel}
          balanceText={balanceText}
          splitLabels={amountLabels}
          error={errors.amount}
        />

        {/* Said where the token is chosen, so it can still be changed: by the payment screen the
            buying routes are simply greyed out. showFeeGuidance is the seller's view. */}
        {/* ⚠️ ONLY WHEN THERE IS SOMETHING TO WARN ABOUT. Where the token can be paid for with one
            that is easy to buy (payableWith), nothing is said: any note here, however it was
            worded, read as a problem and put people off choosing the token. */}
        {!canBuyToken(tokenSymbol) && !payableWith && (
          <p role="note" className="mt-2 text-sm text-amber-700 dark:text-amber-400">
            {t(showFeeGuidance ? 'paymentTerms.harderTokenSeller' : 'paymentTerms.harderTokenPayer', { token: tokenSymbol })}
          </p>
        )}

        {/* Seller and payer both get the limits and the free-test button; only the seller gets
            the fee and "you receive" figures. */}
        {onFeePayerChange && !isTestAmount(parseAmount(amount) ?? 0) && (
          <FeePayerToggle value={feePayer} onChange={onFeePayerChange} />
        )}

        <AmountGuidance
          amount={amount}
          tokenSymbol={tokenSymbol}
          payer={!showFeeGuidance}
          buyerPaysFee={!!buyerPaysFeeQuote}
          feeQuote={buyerPaysFeeQuote}
          onUseTestAmount={() => onAmountChange(String(TEST_AMOUNT))}
        />
      </div>

      <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 p-4">
        <ReleaseDateField
          value={payoutTimestamp}
          onChange={onPayoutTimestampChange}
          instant={instantPayment}
          onInstantChange={onInstantPaymentChange}
          delivery={deliveryMode}
          onDeliveryChange={onDeliveryModeChange}
          deliveryTerms={deliveryTerms}
          error={errors.expiry}
        />
      </div>

      <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 p-4">
        <div className="flex items-baseline justify-between">
          <label
            htmlFor="payment-description"
            className="block text-sm font-medium text-secondary-700 dark:text-secondary-200"
          >
            {t('terms.description')}
          </label>
          <span className="text-xs text-secondary-400 dark:text-secondary-500">
            {description.length}/{DESCRIPTION_MAX}
          </span>
        </div>
        <input
          id="payment-description"
          type="text"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          maxLength={DESCRIPTION_MAX}
          placeholder={t('terms.descriptionPlaceholder')}
          className="mt-2 w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2.5 text-sm text-secondary-900 dark:text-white placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-error-600 dark:text-error-400">{errors.description}</p>
        )}
      </div>

      {onArbiterChange && (
        <AdvancedOptions
          arbiterAddress={arbiterAddress ?? ''}
          onArbiterChange={onArbiterChange}
          arbiterError={errors.arbiterAddress}
        />
      )}
    </div>
  );
}
