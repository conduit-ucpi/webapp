import crypto from 'crypto';
import type { NextApiRequest } from 'next';

/**
 * Does this request carry Shopify's HMAC for its body, signed with our app secret?
 *
 * The comparison is constant-time, and a header of the wrong length is simply a wrong header:
 * crypto.timingSafeEqual throws on unequal lengths, which used to escape as a 500, so lengths
 * are checked first. The header is compared as text, not decoded: Node's base64 decoder stops
 * at the padding, so a decoded comparison would accept a right signature with junk after it.
 */
export function verifyShopifyWebhook(req: NextApiRequest): boolean {
  const hmacHeader = req.headers['x-shopify-hmac-sha256'];
  const secret = process.env.SHOPIFY_CLIENT_SECRET;
  if (typeof hmacHeader !== 'string' || !hmacHeader || !secret) return false;

  const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(body, 'utf8').digest('base64'));
  const given = Buffer.from(hmacHeader);

  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/** The most a webhook body may be. Shopify's compliance payloads are a few hundred bytes. */
const MAX_WEBHOOK_BYTES = 1024 * 1024;

export interface ShopifyWebhook {
  /** True only when the signature matches the bytes as sent and the body is JSON. */
  verified: boolean;
  /** The parsed body; an empty object when the webhook is not verified. */
  body: any;
}

const REFUSED: ShopifyWebhook = { verified: false, body: {} };

/**
 * Reads a webhook's raw body and checks Shopify's HMAC against those exact bytes.
 *
 * Shopify signs what it sends. A body that has been parsed and serialised again is not the
 * same text (spacing, escaped characters), so checking the signature against it refuses
 * genuine webhooks. A route using this must switch Next's body parser off
 * (`config.api.bodyParser = false`) so the stream is still there to read.
 *
 * Nothing in the body is trusted, or parsed, until the signature has matched.
 */
export async function readShopifyWebhook(req: NextApiRequest): Promise<ShopifyWebhook> {
  const hmacHeader = req.headers['x-shopify-hmac-sha256'];
  const secret = process.env.SHOPIFY_CLIENT_SECRET;

  const chunks: Buffer[] = [];
  let size = 0;
  try {
    for await (const chunk of req) {
      const piece = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : (chunk as Buffer);
      size += piece.length;
      if (size > MAX_WEBHOOK_BYTES) return REFUSED;
      chunks.push(piece);
    }
  } catch {
    return REFUSED;
  }
  if (typeof hmacHeader !== 'string' || !hmacHeader || !secret) return REFUSED;

  const raw = Buffer.concat(chunks);
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(raw).digest('base64'));
  const given = Buffer.from(hmacHeader);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return REFUSED;

  try {
    const body = JSON.parse(raw.toString('utf8'));
    if (body === null || typeof body !== 'object') return REFUSED;
    return { verified: true, body };
  } catch {
    return REFUSED;
  }
}
