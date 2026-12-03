/**
 * The dashboard's two money figures: exact sums of what contracts hold now, by direction and
 * token. Nothing estimated, nothing unfunded, nothing already paid out.
 */
import { formatTokenAmounts, heldTotals } from '@/lib/heldTotals';

const ME = '0xAbC0000000000000000000000000000000000001';
const OTHER = '0x0000000000000000000000000000000000000002';
let n = 0;
const c = (over: Record<string, unknown>) => ({
  id: `c${++n}`, contractAddress: `0x${n}`, buyerAddress: OTHER, sellerAddress: OTHER, amount: 1_000_000, status: 'ACTIVE', currencySymbol: 'USDC', ...over,
} as any);

describe('heldTotals', () => {
  it('counts what a seller is owed: funded payments before and after the payout date', () => {
    const totals = heldTotals([
      c({ sellerAddress: ME, amount: 5_000_000, status: 'ACTIVE' }),
      c({ sellerAddress: ME, amount: 2_000_000, status: 'EXPIRED' }),
    ], ME);
    expect(totals.comingToYou).toEqual({ USDC: 7_000_000 });
    expect(totals.paidByYou).toEqual({});
  });

  it('counts what a buyer has paid only while they can still dispute it', () => {
    const totals = heldTotals([
      c({ buyerAddress: ME, amount: 3_000_000, status: 'ACTIVE' }),
      c({ buyerAddress: ME, amount: 9_000_000, status: 'EXPIRED' }),
    ], ME);
    expect(totals.paidByYou).toEqual({ USDC: 3_000_000 });
    expect(totals.comingToYou).toEqual({});
  });

  it('keeps a disputed payment on its own line at its full amount, never in the main figure', () => {
    const totals = heldTotals([
      c({ sellerAddress: ME, amount: 4_000_000, status: 'DISPUTED' }),
      c({ buyerAddress: ME, amount: 6_000_000, status: 'DISPUTED' }),
      c({ sellerAddress: ME, amount: 1_000_000, status: 'ACTIVE' }),
    ], ME);
    expect(totals.comingToYou).toEqual({ USDC: 1_000_000 });
    expect(totals.comingInDispute).toEqual({ USDC: 4_000_000 });
    expect(totals.paidInDispute).toEqual({ USDC: 6_000_000 });
  });

  it.each(['CREATED', 'AWAITING_FUNDING', 'PENDING', 'PENDING_ACCEPTANCE', 'SANCTIONS_REFUSED', 'ERROR', 'UNKNOWN', 'CLAIMED', 'RESOLVED', 'REFUNDED'])(
    'counts nothing for a payment that is %s: never funded, or its money has gone', (status) => {
      const totals = heldTotals([c({ sellerAddress: ME, status }), c({ buyerAddress: ME, status })], ME);
      expect(totals).toEqual({ comingToYou: {}, comingInDispute: {}, paidByYou: {}, paidInDispute: {} });
    });

  it('counts nothing for a request with no contract on chain', () => {
    const totals = heldTotals([{ id: 'p', sellerAddress: ME, buyerAddress: OTHER, amount: 5_000_000, status: 'ACTIVE' } as any], ME);
    expect(totals.comingToYou).toEqual({});
  });

  it('never adds one token to another', () => {
    const totals = heldTotals([
      c({ sellerAddress: ME, amount: 5_000_000 }),
      c({ sellerAddress: ME, amount: 2_000_000, currencySymbol: 'USDT' }),
      c({ sellerAddress: ME, amount: 1_000_000, currencySymbol: 'USDT' }),
    ], ME);
    expect(totals.comingToYou).toEqual({ USDC: 5_000_000, USDT: 3_000_000 });
  });

  it("matches the wallet whatever its letter case, and ignores other people's payments", () => {
    const totals = heldTotals([c({ sellerAddress: ME.toLowerCase(), amount: 5 }), c({ amount: 99 })], ME.toUpperCase().replace('0X', '0x'));
    expect(totals.comingToYou).toEqual({ USDC: 5 });
  });

  it('counts nothing without a wallet', () => {
    expect(heldTotals([c({ sellerAddress: ME })], undefined).comingToYou).toEqual({});
  });
});

describe('formatTokenAmounts', () => {
  const format = (value: number) => `$${(value / 1e6).toFixed(2)}`;
  it('names each token, largest first', () => {
    expect(formatTokenAmounts({ USDT: 3_000_000, USDC: 5_000_000 }, format, '-')).toBe('$5.00 USDC + $3.00 USDT');
  });
  it('gives the zero text when there is nothing', () => {
    expect(formatTokenAmounts({}, format, '-')).toBe('-');
    expect(formatTokenAmounts({ USDC: 0 }, format, '-')).toBe('-');
  });
});
