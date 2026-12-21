import { NextApiRequest, NextApiResponse } from 'next';
import { readShopifyWebhook } from '@/lib/server/shopifyWebhook';
import { isShopDomain } from '@/lib/server/shopifyAdmin';
import { deleteMerchantSettings } from '@/lib/mongodb';

/**
 * app/uninstalled: the merchant removed the app. Forget the shop now: its payout wallet and its
 * access token (which Shopify has already revoked). shop/redact does the same two days later;
 * this is so a removed shop does not sit in our records until then.
 *
 * The shop is the one named in the signed body. The X-Shopify-Shop-Domain header is not signed.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhook = await readShopifyWebhook(req);
  if (!webhook.verified) {
    console.warn('Invalid HMAC on app/uninstalled webhook');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const shop = webhook.body.myshopify_domain;
  if (!isShopDomain(shop)) {
    console.warn('app/uninstalled webhook named no Shopify shop');
    return res.status(200).json({});
  }

  try {
    await deleteMerchantSettings(shop);
    console.log('App uninstalled; merchant settings deleted for shop:', shop);
  } catch (error) {
    // Not a 200: Shopify sends a webhook again when it is not acknowledged.
    console.error('app/uninstalled: could not delete merchant settings for', shop, error instanceof Error ? error.name : 'error');
    return res.status(500).json({ error: 'Try again' });
  }

  return res.status(200).json({});
}

// The signature is checked against the bytes as sent, so the handler reads the body itself.
export const config = {
  api: {
    bodyParser: false,
  },
};
