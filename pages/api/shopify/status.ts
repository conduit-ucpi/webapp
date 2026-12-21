import { NextApiRequest, NextApiResponse } from 'next';
import { getMerchantSettings } from '@/lib/mongodb';
import { isShopDomain } from '@/lib/server/shopifyAdmin';
import { ShopStoreUnavailable, SHOP_STORE_UNAVAILABLE_ANSWER } from '@/lib/shopStoreUnavailable';

/**
 * Is this shop connected to a Stabledrop account, and has it a payout wallet?
 *
 * Asked by /shopify/embedded, the page Shopify opens inside its admin, which has no Stabledrop
 * session of its own (it is in a frame on another site). A merchant who installs from Shopify's
 * side lands there before our server has heard of the shop, and the page has to know that to
 * send them to connect it.
 *
 * ⚠️ TWO BOOLEANS, NOTHING ELSE, NO SIGN-IN. Never the wallet, the token or the owner: those
 *    are /api/shopify/settings, for the owner only. Whether a shop takes payments through us is
 *    not a secret: its own product pages show the button, and the checkout says so.
 *
 * Connected means what the rest of the code needs to act for the shop: a token to ask Shopify
 * with, and an owner who may change its settings. A record missing either has to be connected
 * again, so it is reported as not connected.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { shop } = req.query;
  if (!isShopDomain(shop)) {
    return res.status(400).json({ error: 'Not a Shopify shop' });
  }

  try {
    const settings = await getMerchantSettings(shop);
    const connected = !!(settings && settings.accessToken && settings.ownerUserId);
    return res.status(200).json({ connected, configured: connected && !!settings?.walletAddress });
  } catch (error) {
    if (error instanceof ShopStoreUnavailable) return res.status(503).json(SHOP_STORE_UNAVAILABLE_ANSWER);
    console.error('Shopify status: could not read the shop', error instanceof Error ? error.name : 'error');
    return res.status(500).json({ error: 'This shop cannot be looked up just now. Try again in a few minutes.' });
  }
}
