/**
 * A payment as our records have it: resultservice's public lookup, the same one a merchant's
 * funded webhook tells them to check (CONTRACT_CREATE_API.md, "Checking the payment").
 *
 * ⚠️ THE ADDRESS IS OURS, FROM CONFIG, NEVER FROM THE REQUEST. Whoever chooses where the lookup
 *    goes chooses its answer. REPORT_SERVICE_URL is the name pages/api/results.ts already reads;
 *    with it unset this throws rather than guess.
 */
export interface PaymentRecord {
  contractid: string;
  sellerWalletId: string;
  /** In millionths of a token when `currency` starts with "micro". */
  amount: number;
  currency: string;
  state: string;
  /** Unix seconds; null until the payment is funded. */
  activatedAt: number | null;
}

export class PaymentLookupUnavailable extends Error {}

const CONTRACT_ID = /^[a-f0-9]{24}$/i;
export const isContractId = (id: unknown): id is string => typeof id === 'string' && CONTRACT_ID.test(id);

/** resultservice's address from config, without a trailing slash; null when it is not set. */
export const resultServiceBase = () => (process.env.REPORT_SERVICE_URL || '').trim().replace(/\/+$/, '') || null;

export async function lookupPayment(contractId: string): Promise<PaymentRecord | null> {
  const base = resultServiceBase();
  if (!base) throw new PaymentLookupUnavailable('REPORT_SERVICE_URL is not set: payments cannot be looked up');
  const answer = await fetch(`${base}/api/results`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contractid: contractId }),
  });
  if (!answer.ok) throw new PaymentLookupUnavailable(`The payment lookup answered ${answer.status}`);
  const body = await answer.json();
  const record = Array.isArray(body?.results) ? body.results.find((r: PaymentRecord) => r?.contractid === contractId) : null;
  return record ?? null;
}

/** resultservice's own rule (its README, "state"): funding is `activatedAt`, and these states are not paid. */
const NOT_PAID = ['NEVER_FUNDED', 'REFUNDED', 'ERROR', 'FAILED'];
export const isFunded = (record: PaymentRecord) =>
  record.activatedAt !== null && record.activatedAt !== undefined && !NOT_PAID.includes(record.state);

/** The paid amount in US cents; null when the record is not in millionths of a dollar token, or not whole cents. */
export function paidCents(record: PaymentRecord): number | null {
  if (typeof record.currency !== 'string' || !record.currency.startsWith('micro')) return null;
  const micro = Math.round(record.amount);
  return Number.isFinite(micro) && micro > 0 && micro % 10000 === 0 ? micro / 10000 : null;
}
