/**
 * The public preview of a payment request: what a buyer opening its link sees before signing in.
 *
 * contractservice answers `GET /api/contracts/{id}/preview` only while nobody has claimed the
 * request (no buyer wallet, no buyer email) and 404s everything else alike
 * (docs/handoffs/contractservice-request-preview.md). The webapp's route and the page both pass
 * what it says through `previewFromBody`, so whatever arrives, only these fields go on, and the
 * emails are partly hidden even if they came unhidden (decided by the owner, 16 Dec 2026).
 */

export interface RequestPreview {
  id: string;
  /** Base units, as PendingContract.amount. */
  amount: number;
  currencySymbol: string;
  description: string;
  expiryTimestamp: number;
  deliveryDisputeWindow: number;
  sellerAddress: string;
  /** Partly hidden: `ch***@gmail.com`. */
  sellerEmail?: string;
  arbiterAddress?: string;
  /** Partly hidden. */
  arbiterEmail?: string;
  brandId?: string;
}

/** contractservice's stand-ins for "no email" (its PlaceholderEmails): never shown. */
const PLACEHOLDER_EMAIL = /^(createdempty@conduit-ucpi\.com|noemail@notsupplied\.com|noemail@notprovided\.com|no-email@placeholder\.com)$/i;

/**
 * `charlie@gmail.com` → `ch***@gmail.com`: the form the log shipper uses. Already hidden stays
 * as it is. Not an email, or a placeholder → undefined.
 */
export function maskEmail(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const email = value.trim();
  if (!email || PLACEHOLDER_EMAIL.test(email)) return undefined;
  const at = email.lastIndexOf('@');
  if (at < 1 || at === email.length - 1) return undefined;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.includes('***')) return `${local}@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

const text = (value: unknown, max: number) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined);
const whole = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined);
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/** The preview, or null when the body is not one. Unknown fields are dropped. */
export function previewFromBody(body: unknown): RequestPreview | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const id = text(b.id, 64);
  const amount = whole(b.amount);
  const expiryTimestamp = whole(b.expiryTimestamp);
  const sellerAddress = typeof b.sellerAddress === 'string' && ADDRESS.test(b.sellerAddress) ? b.sellerAddress : undefined;
  if (!id || amount === undefined || expiryTimestamp === undefined || !sellerAddress) return null;
  const arbiterAddress = typeof b.arbiterAddress === 'string' && ADDRESS.test(b.arbiterAddress) ? b.arbiterAddress : undefined;
  const sellerEmail = maskEmail(b.sellerEmail);
  const arbiterEmail = maskEmail(b.arbiterEmail);
  const brandId = text(b.brandId, 64);
  return {
    id,
    amount,
    currencySymbol: text(b.currencySymbol, 12) ?? 'USDC',
    description: typeof b.description === 'string' ? b.description.slice(0, 2000) : '',
    expiryTimestamp,
    deliveryDisputeWindow: whole(b.deliveryDisputeWindow) ?? 0,
    sellerAddress,
    ...(sellerEmail ? { sellerEmail } : {}),
    ...(arbiterAddress ? { arbiterAddress } : {}),
    ...(arbiterEmail ? { arbiterEmail } : {}),
    ...(brandId ? { brandId } : {}),
  };
}
