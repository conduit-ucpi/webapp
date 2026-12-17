/**
 * Signing a group up with communitiesservice, for the public /communities/join form.
 *
 * ⚠️ NOT proxyToService. That helper forwards the visitor's cookies and this app's X_API_KEY;
 *    communitiesservice gets neither here. It gets TO_COMMUNITIESSERVICE_API_KEY, which it accepts
 *    (as its FROM_WEBAPP_API_KEY) on POST /api/communities and nowhere else.
 */

export interface CommunitiesTarget {
  base: string;
  key: string;
}


/** Where communitiesservice is and the key for it, or null when this deployment cannot sign groups up. */
export function communitiesTarget(): CommunitiesTarget | null {
  const base = process.env.COMMUNITIES_SERVICE_URL;
  const key = process.env.TO_COMMUNITIESSERVICE_API_KEY;
  return base && key ? { base: base.replace(/\/$/, ''), key } : null;
}

/**
 * POSTs the signup. { ok: true } when the group is signed up and its link emailed to the admin;
 * { ok: false, status, error } otherwise: 400 with communitiesservice's own reason, 502 for
 * anything else (including an email that could not be sent, which communitiesservice undoes).
 *
 * ⚠️ NOTHING OF THE LINK COMES BACK. It goes only to the admin's email: reading that inbox is the
 *    proof that they own the address their group's report is tied to.
 */
export async function signUpGroup(
  target: CommunitiesTarget,
  signup: unknown
): Promise<{ ok: true } | { ok: false; status: 400 | 502; error: string }> {
  const failed = 'We could not email your link just now, so nothing was kept. Try again in a minute.';
  try {
    const response = await fetch(`${target.base}/api/communities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': target.key },
      body: JSON.stringify(signup),
    });
    const text = await response.text();
    let body: Record<string, unknown> = {};
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = {};
    }
    if (response.ok) return { ok: true };
    if (response.status === 400 && typeof body.message === 'string') return { ok: false, status: 400, error: body.message };
    return { ok: false, status: 502, error: failed };
  } catch {
    return { ok: false, status: 502, error: failed };
  }
}
