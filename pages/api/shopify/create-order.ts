import { ShopStoreUnavailable, SHOP_STORE_UNAVAILABLE_ANSWER } from '@/lib/shopStoreUnavailable';
import { NextApiRequest, NextApiResponse } from 'next';
import { claimShopifyOrder, getMerchantSettings, releaseShopifyOrder } from '@/lib/mongodb';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { isContractId, isFunded, lookupPayment, paidCents, PaymentLookupUnavailable } from '@/lib/server/paymentLookup';
import { createPaidOrder, isShopDomain, parseLines, priceLines, shopifyLine, ShopifyLine, ShopifyRefusal } from '@/lib/server/shopifyAdmin';

/**
 * Records a paid order at a Shopify shop, for a payment our records show.
 *
 * ⚠️ THE CALLER IS BELIEVED ABOUT NOTHING. Until 2026-12-18 this route took the shop, price and
 *    "contract id" from whoever called it and created an order marked paid with the merchant's
 *    token: no session, no check. Now a call only says WHERE TO LOOK:
 *
 *      1. the payment is looked up by its id at resultservice (lib/server/paymentLookup.ts);
 *      2. it must be funded, and paid to this shop's payout wallet;
 *      3. the lines are priced at Shopify now, and the paid amount must be exactly that;
 *      4. one order per payment, ever (claimShopifyOrder: a unique record, taken before the order
 *         is created and given back if Shopify refuses it).
 *
 *    The order's lines carry only variant and quantity, so its titles and prices are Shopify's.
 *
 * Two callers, one rule:
 *  - contractservice's `payment_funded` webhook, which /api/shopify/quick-checkout put on the
 *    payment: the id is `record_id`, and the shop and lines are in this address's query. It is
 *    sent when the payment is funded whether or not the buyer's page is still open, and tried
 *    again on any answer that is not 2xx.
 *  - the payment page once paid (ContractCreatePage): `shop`, `contractId`, `variantId`,
 *    `quantity` in the body. Its `price`, `title`, `productId` and `orderId` are ignored.
 *
 * No session is asked for, because neither caller could give a useful one (the webhook has none,
 * and a buyer's proves nothing about the shop). What stands in for it is the payment itself.
 */
const allow = rateLimiter(30, 60_000);

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const EMAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,255}$/;
const TX_HASH = /^0x[0-9a-fA-F]{64}$/;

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
    console.error(`Shopify create-order: ${error.message}`);
    return res.status(503).json(SHOP_STORE_UNAVAILABLE_ANSWER);
  }
}

async function answer(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!allow(clientAddress(req))) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const shop = one(req.query.shop) ?? body.shop;
  const contractId = body.contractId ?? body.record_id;
  const items = one(req.query.items);
  const lines: ShopifyLine[] | null = items
    ? parseLines(items)
    : [shopifyLine(body.variantId, body.quantity)].filter((line): line is ShopifyLine => line !== null);

  if (!isShopDomain(shop) || !isContractId(contractId) || !lines || lines.length === 0) {
    return res.status(400).json({ error: 'A shop, a payment id and the lines bought are required' });
  }

  const merchantSettings = await getMerchantSettings(shop);
  if (!merchantSettings || !merchantSettings.accessToken || !merchantSettings.walletAddress) {
    return res.status(400).json({ error: 'Merchant not configured' });
  }

  let totalCents: number;
  try {
    const payment = await lookupPayment(contractId);
    if (!payment || !isFunded(payment)) {
      return res.status(409).json({ error: 'No funded payment with that id is on record yet' });
    }
    if (String(payment.sellerWalletId).toLowerCase() !== merchantSettings.walletAddress.toLowerCase()) {
      console.warn(`Shopify order refused: payment ${contractId} was not paid to ${shop}`);
      return res.status(403).json({ error: 'That payment was not made to this shop' });
    }
    totalCents = await priceLines(shop, merchantSettings.accessToken, lines);
    if (paidCents(payment) !== totalCents) {
      console.warn(`Shopify order refused: payment ${contractId} is not the price of the lines at ${shop}`);
      return res.status(409).json({ error: 'The amount paid is not the price of this order' });
    }
  } catch (error) {
    if (error instanceof ShopifyRefusal) return res.status(422).json({ error: error.message });
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Shopify order for ${shop}, payment ${contractId}: could not be checked:`, message);
    return res.status(error instanceof PaymentLookupUnavailable ? 503 : 502).json({ error: 'The payment could not be checked. Try again.' });
  }

  if (!(await claimShopifyOrder(contractId, shop))) {
    return res.status(200).json({ success: true, paymentProcessed: true, shopifyOrderCreated: false, alreadyCreated: true });
  }

  try {
    const order = await createPaidOrder(shop, merchantSettings.accessToken, {
      lines,
      totalCents,
      contractId,
      transactionHash: typeof body.transactionHash === 'string' && TX_HASH.test(body.transactionHash) ? body.transactionHash : undefined,
      buyerEmail: typeof body.buyerEmail === 'string' && EMAIL.test(body.buyerEmail) ? body.buyerEmail : undefined,
    });
    console.log(`Shopify order ${order.id} created at ${shop} for payment ${contractId}`);
    return res.status(200).json({
      success: true,
      paymentProcessed: true,
      shopifyOrderCreated: true,
      shopifyOrderId: order.id,
      shopifyOrderNumber: order.number,
    });
  } catch (error) {
    // Given back so the webhook's next attempt (or the page's) can create it.
    await releaseShopifyOrder(contractId);
    console.error(`Shopify order for ${shop}, payment ${contractId}: not created:`, error instanceof Error ? error.message : error);
    return res.status(502).json({ error: 'Shopify did not take the order. It will be tried again.' });
  }
}
