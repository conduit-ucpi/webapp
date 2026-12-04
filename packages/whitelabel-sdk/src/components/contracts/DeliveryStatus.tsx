import { deliveryStateOf, type DeliveryTerms } from '@/lib/deliveryMode';
import { formatDuration } from '@/lib/duration';
import { formatDateTimeWithTZ } from '@/utils/validation';
import { useT } from '../../i18n';

/**
 * Where a delivery-mode payment stands, in a sentence: waiting for the seller to mark it as
 * delivered, or marked, with the time to raise a dispute by. Nothing for a payment that is not
 * in delivery mode.
 */
export default function DeliveryStatus({ payment, className = '' }: { payment: DeliveryTerms; className?: string }) {
  const t = useT();
  const state = deliveryStateOf(payment);
  if (state.mode === 'off') return null;

  return (
    <p data-testid="delivery-status" className={`text-sm text-secondary-700 ${className}`}>
      {state.mode === 'awaiting'
        ? t('delivery.awaiting', {
            window: formatDuration(state.windowSeconds, t),
            date: formatDateTimeWithTZ(state.backstop),
          })
        : t('delivery.marked', {
            deliveredAt: formatDateTimeWithTZ(state.deliveredAt),
            disputeBy: formatDateTimeWithTZ(state.disputeBy),
          })}
    </p>
  );
}
