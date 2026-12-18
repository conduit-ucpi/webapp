/**
 * What we ask a Shopify shop, with the merchant's own token: what its variants cost, and to record
 * a paid order. The rest of the app knows nothing about Shopify's API; it uses these.
 *
 * ⚠️ THE PRICE IS SHOPIFY'S, READ HERE, EVERY TIME. Until 2026-12-18 the amount came from the
 *    buyer's URL (scraped off the product page by the button's script), so a buyer could edit it.
 *    Nothing the browser says about price, title or total is used anywhere now.
 *
 * Not covered, on purpose, because Shopify only works these out in its own checkout: discount
 * codes, automatic discounts, selling plans, shipping and tax. The buyer pays the variant's price.
 */

/** The Admin API version, as pages/api/shopify/create-order.ts already called it. */
const API_VERSION = '2023-10';

/** A shop is named by its myshopify.com domain: what Shopify.shop gives and OAuth records. */
const SHOP_DOMAIN = /^[a-z0-9][a-z0-9-]{0,59}\.myshopify\.com$/;
export const isShopDomain = (shop: unknown): shop is string => typeof shop === 'string' && SHOP_DOMAIN.test(shop);

export interface ShopifyLine {
  variantId: string;
  quantity: number;
}

const MAX_LINES = 50;
const MAX_QUANTITY = 9999;

/** One line from separate values; null unless the variant is an id and the quantity a whole number in range. */
export function shopifyLine(variantId: unknown, quantity: unknown): ShopifyLine | null {
  const id = typeof variantId === 'number' ? String(variantId) : variantId;
  const count = typeof quantity === 'number' ? String(quantity) : quantity;
  if (typeof id !== 'string' || !/^\d{1,20}$/.test(id)) return null;
  if (typeof count !== 'string' || !/^\d{1,4}$/.test(count)) return null;
  const n = Number(count);
  return n >= 1 && n <= MAX_QUANTITY ? { variantId: id, quantity: n } : null;
}

/** Lines as they travel in an address: `variant:quantity,variant:quantity`. Null if any part is not that. */
export function parseLines(items: unknown): ShopifyLine[] | null {
  if (typeof items !== 'string' || !items) return null;
  const parts = items.split(',');
  if (parts.length > MAX_LINES) return null;
  const lines = parts.map((part) => {
    const [variantId, quantity, ...rest] = part.split(':');
    return rest.length ? null : shopifyLine(variantId, quantity);
  });
  return lines.every((line): line is ShopifyLine => line !== null) ? lines : null;
}

export const formatLines = (lines: ShopifyLine[]) => lines.map((l) => `${l.variantId}:${l.quantity}`).join(',');

/** A checkout we will not take, with the reason: the shop is not in US dollars, a variant is unknown. */
export class ShopifyRefusal extends Error {}

async function admin(shop: string, accessToken: string, path: string, init: { method?: string; body?: string } = {}) {
  if (!isShopDomain(shop)) throw new ShopifyRefusal('Not a Shopify shop');
  return fetch(`https://${shop}/admin/api/${API_VERSION}/${path}`, {
    ...init,
    headers: { 'X-Shopify-Access-Token': accessToken, 'Content-Type': 'application/json' },
  });
}

/** "19.99" as 1999. Exact: a price is never put through floating point. Null if it is not a price. */
function cents(price: unknown): number | null {
  const match = typeof price === 'string' ? price.match(/^(\d{1,9})(?:\.(\d{1,2}))?$/) : null;
  return match ? Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0')) : null;
}

export const centsAsAmount = (total: number) => `${Math.floor(total / 100)}.${String(total % 100).padStart(2, '0')}`;

/**
 * What the lines cost at the shop now, in US cents.
 *
 * A stablecoin payment is a number of dollars, so a shop priced in anything else is refused: the
 * same number in another currency is a different amount of money.
 */
export async function priceLines(shop: string, accessToken: string, lines: ShopifyLine[]): Promise<number> {
  const shopAnswer = await admin(shop, accessToken, 'shop.json');
  if (!shopAnswer.ok) throw new Error(`Shopify answered ${shopAnswer.status} for the shop`);
  const currency = (await shopAnswer.json())?.shop?.currency;
  if (currency !== 'USD') throw new ShopifyRefusal('This shop does not price in US dollars, so it cannot be paid in dollar stablecoins here');

  let total = 0;
  for (const line of lines) {
    const answer = await admin(shop, accessToken, `variants/${line.variantId}.json`);
    if (answer.status === 404) throw new ShopifyRefusal('This shop does not sell that item');
    if (!answer.ok) throw new Error(`Shopify answered ${answer.status} for a variant`);
    const each = cents((await answer.json())?.variant?.price);
    if (each === null) throw new Error('Shopify gave no price for a variant');
    total += each * line.quantity;
  }
  if (total <= 0) throw new ShopifyRefusal('There is nothing to pay for');
  return total;
}

export interface PaidOrder {
  lines: ShopifyLine[];
  /** US cents: what our record says was paid, which the caller has checked is Shopify's price. */
  totalCents: number;
  contractId: string;
  transactionHash?: string;
  buyerEmail?: string;
}

/** Records a paid order at the shop. Shopify fills each line's title and price from the variant. */
export async function createPaidOrder(shop: string, accessToken: string, paid: PaidOrder) {
  const amount = centsAsAmount(paid.totalCents);
  const answer = await admin(shop, accessToken, 'orders.json', {
    method: 'POST',
    body: JSON.stringify({
      order: {
        line_items: paid.lines.map((l) => ({ variant_id: Number(l.variantId), quantity: l.quantity })),
        customer: paid.buyerEmail ? { email: paid.buyerEmail } : undefined,
        financial_status: 'paid',
        transactions: [{ kind: 'sale', status: 'success', amount, gateway: 'Stabledrop USDC' }],
        note: `Paid with USDC via Stabledrop. Contract ID: ${paid.contractId}`,
        note_attributes: [
          { name: 'Payment Method', value: 'USDC via Stabledrop' },
          { name: 'Contract ID', value: paid.contractId },
          { name: 'Transaction Hash', value: paid.transactionHash || '' },
        ],
        tags: 'stabledrop, usdc-payment',
        source_name: 'stabledrop',
      },
    }),
  });
  if (!answer.ok) throw new Error(`Shopify answered ${answer.status} to the order`);
  const order = (await answer.json())?.order;
  return { id: order?.id as number, number: order?.order_number as number };
}
