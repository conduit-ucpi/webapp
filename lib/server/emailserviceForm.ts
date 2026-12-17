import type { NextApiResponse } from 'next';

/**
 * Sending a public form's contents to emailservice, for the forms that email our own inbox
 * (/white-label, /communities/join). Each form has its own emailservice endpoint, which has no
 * recipient field and always delivers to us: that, not this code, is what makes a public form safe
 * to send from.
 *
 * ⚠️ NOT proxyToService. That helper forwards the visitor's cookies and this app's X_API_KEY;
 *    emailservice gets neither. It gets TO_EMAILSERVICE_API_KEY, which emailservice (as
 *    FROM_WEBAPP_API_KEY) accepts on these paths and no other.
 */

export interface EmailserviceTarget {
  base: string;
  key: string;
}

/** Where emailservice is and the key for it, or null when this deployment cannot send. */
export function emailserviceTarget(): EmailserviceTarget | null {
  const base = process.env.EMAIL_SERVICE_URL;
  const key = process.env.TO_EMAILSERVICE_API_KEY;
  return base && key ? { base, key } : null;
}

/**
 * POSTs the body to emailservice's endpoint and answers the visitor: 200 when sent, 400 with
 * emailservice's own reason when it refused the contents, 502 for anything else.
 */
export async function sendToEmailservice(res: NextApiResponse, target: EmailserviceTarget, endpoint: string, body: unknown): Promise<void> {
  const failed = 'The request could not be sent. Try again, or email us.';
  try {
    const response = await fetch(`${target.base.replace(/\/$/, '')}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': target.key },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let payload: Record<string, unknown> = {};
    try {
      payload = text ? JSON.parse(text) : {};
    } catch {
      payload = {};
    }
    if (response.ok) return void res.status(200).json({ sent: true });
    // emailservice states what was wrong with the request (400); anything else is ours.
    const message = typeof payload.message === 'string' ? payload.message : typeof payload.error === 'string' ? payload.error : null;
    return void res.status(response.status === 400 ? 400 : 502).json({ error: response.status === 400 && message ? message : failed });
  } catch {
    return void res.status(502).json({ error: failed });
  }
}
