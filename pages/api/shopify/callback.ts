import { NextApiRequest, NextApiResponse } from 'next';
import { shopifyApi, ApiVersion } from '@shopify/shopify-api';
import { getMerchantSettings, saveMerchantSettings } from '@/lib/mongodb';
import { shopifyUser, signInToConnect } from '@/lib/server/shopifyOwner';
import '@shopify/shopify-api/adapters/node';

const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_CLIENT_ID!,
  apiSecretKey: process.env.SHOPIFY_CLIENT_SECRET!,
  scopes: (process.env.SHOPIFY_SCOPES || 'read_products,write_orders').split(','),
  hostName: process.env.NEXT_PUBLIC_APP_URL?.replace(/https?:\/\//, '') || 'localhost:3000',
  apiVersion: ApiVersion.October22,
  isEmbeddedApp: false,
  isCustomStoreApp: false,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('Shopify callback called with query:', req.query);
  console.log('Environment variables check:', {
    hasClientId: !!process.env.SHOPIFY_CLIENT_ID,
    hasClientSecret: !!process.env.SHOPIFY_CLIENT_SECRET,
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
  });

  try {
    // Complete OAuth callback
    const callbackResponse = await shopify.auth.callback({
      rawRequest: req,
      rawResponse: res,
    });

    console.log('Callback response received:', callbackResponse);

    const { session } = callbackResponse;

    if (!session?.shop || !session?.accessToken) {
      console.error('Invalid session data:', { session });
      throw new Error('Invalid session data from Shopify');
    }

    console.log('Valid session received for shop:', session.shop);

    // Whose shop this is. Shopify has just vouched that the person in this browser controls the
    // shop, and the account they are signed in to here is the one it belongs to from now on.
    //
    // ⚠️ NO SESSION, NO RECORD. /api/shopify/auth already refuses to start without one, so
    //    this is the session having ended (or been dropped) during the trip to Shopify. An
    //    ownerless record is exactly what must not exist, so nothing is saved and they are
    //    sent to sign in and connect again. Reconnecting replaces the record, owner included.
    const owner = await shopifyUser(req);
    if (!owner) {
      console.warn('Shopify callback with no Stabledrop session; nothing saved for', session.shop);
      return res.redirect(302, signInToConnect(session.shop));
    }

    // Connecting again must not wipe what the merchant has already set. Until 2026-12-21 this
    // saved a blank wallet every time, so a reconnect stopped the shop taking payments until
    // the wallet was typed in again.
    //
    // ⚠️ KEPT ONLY FOR THE SAME ACCOUNT. If the shop was connected by a different Stabledrop
    //    account (or by nobody: an ownerless record from before owners existed), the wallet on
    //    record is not this person's, and the new owner's sales must never be paid to it by
    //    default. They start blank.
    //
    // A failed lookup throws and nothing is saved: better no change than a blanked wallet.
    const before = await getMerchantSettings(session.shop);
    const theirs = before && before.ownerUserId && before.ownerUserId === owner.userId ? before : null;

    await saveMerchantSettings({
      ownerUserId: owner.userId,
      shop: session.shop,
      walletAddress: theirs?.walletAddress || '', // set by the merchant on the settings page
      payoutDelayDays: theirs?.payoutDelayDays ?? 14,
      isActive: true,
      createdAt: theirs?.createdAt || new Date(),
      updatedAt: new Date(),
      accessToken: session.accessToken,
    });

    console.log('Merchant settings saved for shop:', session.shop);

    // Back to the app inside the shop's own admin, which is where Shopify requires an embedded
    // app to land after its permissions are accepted. That page (/shopify/embedded) asks
    // /api/shopify/status and, the shop having no payout wallet yet, offers the settings page.
    const appInAdmin = `https://${session.shop}/admin/apps/${process.env.SHOPIFY_CLIENT_ID}`;
    console.log('Redirecting to the app in the admin of', session.shop);
    res.redirect(appInAdmin);
  } catch (error) {
    console.error('Shopify callback error:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined,
    });
    res.status(500).json({
      error: 'Failed to complete OAuth flow',
      details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
}