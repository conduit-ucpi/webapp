/**
 * Delivery mode, as a payment's record carries it.
 *
 * A payment in delivery mode (a `deliveryDisputeWindow` above zero) is held until the seller
 * marks it as delivered. The buyer can then dispute for the window, and after that the seller
 * can be paid. Its `expiryTimestamp` is the backstop: when it is paid if the seller never marks
 * it.
 *
 * ⚠️ NOTHING HERE DOES THE CONTRACT'S ARITHMETIC. When the window closes is the escrow's own
 *    payoutTime(), read from the chain by contractservice and recorded as `deliveryPayoutTime`.
 *    This never adds the window to the mark to get it: the escrow caps it at the backstop, and
 *    a copy of that rule here could disagree with the chain about when money moves.
 */
export interface DeliveryTerms {
  /** The payout date; in delivery mode, the backstop. Unix seconds. */
  expiryTimestamp: number;
  /** Seconds; 0 when the payment is not in delivery mode. */
  deliveryDisputeWindow: number;
  /** Unix seconds when the seller marked delivery, as the escrow reports it. */
  deliveredAt?: number | null;
  /** Unix seconds when the window closes and the seller can be paid, as the escrow reports it. */
  deliveryPayoutTime?: number | null;
}

export type DeliveryState =
  | { mode: 'off' }
  | { mode: 'awaiting'; windowSeconds: number; backstop: number }
  | { mode: 'marked'; deliveredAt: number; disputeBy: number };

/** When the seller can be paid and the buyer's right to dispute ends, as far as the record knows. */
export function payoutTimeOf(payment: DeliveryTerms): number {
  return payment.deliveryPayoutTime || payment.expiryTimestamp;
}

/** Where a payment stands in delivery mode. */
export function deliveryStateOf(payment: DeliveryTerms): DeliveryState {
  if (!(payment.deliveryDisputeWindow > 0)) return { mode: 'off' };
  if (payment.deliveredAt && payment.deliveryPayoutTime) {
    return { mode: 'marked', deliveredAt: payment.deliveredAt, disputeBy: payment.deliveryPayoutTime };
  }
  return { mode: 'awaiting', windowSeconds: payment.deliveryDisputeWindow, backstop: payment.expiryTimestamp };
}
