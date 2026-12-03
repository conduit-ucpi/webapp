import { Contract, PendingContract } from '@/types';
import { contractTokenSymbol } from '@/utils/currency';

/**
 * The two money figures at the top of the dashboard.
 *
 *  - COMING TO YOU: payments you are the seller of that hold money now and are not disputed.
 *  - PAID BY YOU, STILL HELD: payments you are the buyer of that hold money and whose payout
 *    date has not passed, so you could still dispute them.
 *
 * Each is exact: it adds up only money that is in a contract now. Nothing is estimated.
 *
 * ⚠️ WHAT IS DELIBERATELY NOT HERE
 *  - A single "total value". The old one added what you were owed to what you had paid, old
 *    payments to live ones, and USDC to USDT, and so measured nothing.
 *  - A share of a disputed payment. Nobody knows the split until two of the three parties agree,
 *    so a disputed payment is reported on its own line at its full amount, never folded in.
 *  - A fee. The seller's fee is the contract factory's figure and is taken when the payment is
 *    made; these are the amounts held, and the card says "before fees".
 *  - Unfunded requests, and anything already paid out or refunded.
 *
 * Totals are per token, never summed across tokens.
 */

/** Smallest units held, by token symbol. */
export type TokenAmounts = Record<string, number>;

export interface HeldTotals {
  comingToYou: TokenAmounts;
  comingInDispute: TokenAmounts;
  paidByYou: TokenAmounts;
  paidInDispute: TokenAmounts;
}

const same = (a?: string | null, b?: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

function add(into: TokenAmounts, contract: Contract) {
  const symbol = contractTokenSymbol(contract);
  into[symbol] = (into[symbol] || 0) + (contract.amount || 0);
}

export function heldTotals(contracts: Array<Contract | PendingContract>, wallet: string | null | undefined): HeldTotals {
  const totals: HeldTotals = { comingToYou: {}, comingInDispute: {}, paidByYou: {}, paidInDispute: {} };
  if (!wallet) return totals;
  for (const c of contracts) {
    // Only a contract on chain can hold money.
    if (!('contractAddress' in c) || !c.contractAddress) continue;
    const seller = same(c.sellerAddress, wallet);
    const buyer = same(c.buyerAddress, wallet);
    if (c.status === 'DISPUTED') {
      if (seller) add(totals.comingInDispute, c);
      if (buyer) add(totals.paidInDispute, c);
    } else if (c.status === 'ACTIVE') {
      // Funded, payout date not reached: on its way to the seller, still disputable by the buyer.
      if (seller) add(totals.comingToYou, c);
      if (buyer) add(totals.paidByYou, c);
    } else if (c.status === 'EXPIRED') {
      // Funded, payout date passed, not yet collected: the seller's; no longer the buyer's to dispute.
      if (seller) add(totals.comingToYou, c);
    }
  }
  return totals;
}

/** "$120.0000 USDC + $40.0000 USDT", largest first; `zero` when there is nothing. */
export function formatTokenAmounts(amounts: TokenAmounts, format: (smallestUnits: number) => string, zero: string): string {
  const entries = Object.entries(amounts).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return zero;
  return entries.map(([symbol, value]) => `${format(value)} ${symbol}`).join(' + ');
}
