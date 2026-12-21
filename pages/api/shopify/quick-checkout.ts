import { ShopStoreUnavailable, SHOP_STORE_UNAVAILABLE_ANSWER } from '@/lib/shopStoreUnavailable';
import type { NextApiRequest, NextApiResponse } from 'next';
import { ownOrigin } from '@/lib/server/ownOrigin';
import { getMerchantSettings } from '@/lib/mongodb';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { sitePage } from '@/lib/server/shopifyOwner';
import {
  centsAsAmount,
  formatLines,
  isShopDomain,
  parseLines,
  priceLines,
  shopifyLine,
  ShopifyLine,
  ShopifyRefusal,
} from '@/lib/server/shopifyAdmin';

/**
 * Shopify quick-checkout entry point: turns "this shop, these variants" into a payment page for
 * the shop's wallet, at Shopify's price.
 *
 * Reached through /shopify/quick-checkout on the site, which forwards here (the button and the
 * Liquid snippet open that address; see pages/shopify/quick-checkout.tsx).
 *
 * ⚠️ NOTHING ABOUT MONEY IS TAKEN FROM THE URL. The request says which shop and which variants
 *    (`variant_id` + `quantity`, or `items=variant:quantity,...` for a cart). The price is read
 *    from Shopify with the merchant's token (lib/server/shopifyAdmin.ts). Older copies of the
 *    button still send `price`, `title`, `image`, `return_url` and a whole `cart`: all ignored,
 *    except that a `cart` is read for its variants and quantities.
 *
 * ⚠️ THE BUYER CAN STILL EDIT THE PAYMENT PAGE'S ADDRESS, AND IT GAINS THEM NOTHING. The order is
 *    not created by arriving back with a paid amount: /api/shopify/create-order prices the lines
 *    again and creates the order only for a funded payment of exactly that, to this shop's wallet.
 *    That route is put on the payment as its webhook here, so the order is created when the
 *    payment is funded even if the buyer closes the page.
 */
const allow = rateLimiter(30, 60_000);

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** The lines asked for; null when the request names none or names them badly. */
function requestedLines(query: NextApiRequest['query']): ShopifyLine[] | null {
  const items = one(query.items);
  if (items) return parseLines(items);
  const cart = one(query.cart);
  if (cart) {
    try {
      const parsed = JSON.parse(cart);
      if (!Array.isArray(parsed?.items) || parsed.items.length === 0) return null;
      const lines = parsed.items.map((item: { variant_id?: unknown; quantity?: unknown }) => shopifyLine(item?.variant_id, item?.quantity));
      return lines.every((line: ShopifyLine | null) => line !== null) ? parseLines(formatLines(lines)) : null;
    } catch {
      return null;
    }
  }
  const line = shopifyLine(one(query.variant_id), one(query.quantity) ?? '1');
  return line ? [line] : null;
}

/**
 * The shop store (MongoDB) being unreachable is answered 503, in words, wherever in the work it
 * happens: a shop that cannot be looked up is not an unconfigured shop, and nothing here may act
 * as though it were.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    return await answer(req, res);
  } catch (error) {
    if (!(error instanceof ShopStoreUnavailable)) throw error;
    console.error(`Shopify quick-checkout: ${error.message}`);
    return res.status(503).json(SHOP_STORE_UNAVAILABLE_ANSWER);
  }
}

async function answer(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!allow(clientAddress(req))) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const shop = one(req.query.shop);
  if (!isShopDomain(shop)) {
    return res.status(404).json({ error: 'Not found' });
  }

  const merchantSettings = await getMerchantSettings(shop);
  if (!merchantSettings || !merchantSettings.walletAddress || !merchantSettings.accessToken) {
    return res.redirect(302, sitePage(`/shopify/setup-required?shop=${encodeURIComponent(shop)}`));
  }

  const lines = requestedLines(req.query);
  if (!lines) {
    return res.status(400).json({ error: 'Say what is being bought: variant_id and quantity, or items' });
  }

  let totalCents: number;
  try {
    totalCents = await priceLines(shop, merchantSettings.accessToken, lines);
  } catch (error) {
    if (error instanceof ShopifyRefusal) return res.status(422).json({ error: error.message });
    console.error(`Shopify quick-checkout: could not price an order for ${shop}:`, error instanceof Error ? error.message : error);
    return res.status(502).json({ error: 'The shop could not be asked for its prices. Please try again.' });
  }

  const orderId = `SHOP-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const epochExpiry = Math.floor(Date.now() / 1000) + merchantSettings.payoutDelayDays * 24 * 60 * 60;

  const payment = new URLSearchParams({
    seller: merchantSettings.walletAddress,
    amount: centsAsAmount(totalCents),
    description: `${shop} - Order ${orderId}`,
    order_id: orderId,
    epoch_expiry: String(epochExpiry),
    shop,
    variant_id: lines[0].variantId,
    quantity: String(lines[0].quantity),
    return: `https://${shop}`,
  });
  const origin = ownOrigin(req);
  if (origin) {
    payment.set('webhook_url', `${origin}/api/shopify/create-order?${new URLSearchParams({ shop, items: formatLines(lines) })}`);
  }

  return res.redirect(302, sitePage(`/contract-create?${payment}`));
}
