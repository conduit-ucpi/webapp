import { NextApiRequest, NextApiResponse } from 'next';
import { methodGuard } from '@/lib/server/serviceProxy';
import { clientAddress, rateLimiter } from '@/lib/server/publicFormLimit';
import { TRY_CHOICES, TRY_PLACES } from '@/lib/tryChoices';

/**
 * What a visitor chose from the "Try Stabledrop" dropdown (components/layout/TryMenu),
 * as one log line: `TRY CHOICE <choice>: place <place> page <path> country <cc> region <code>`.
 * The choice also decides where they go (lib/tryChoices: Checkout to /plugins, Liquidity to /liquidity, the rest to /dashboard).
 *
 * ⚠️ PUBLIC, AND IT PROVES LITTLE. Visitors are signed out, so there is no session and no
 *    identifier: a line is a claim from a browser, good for counting, never for a decision.
 *
 * Only values from a fixed list, or of a checked shape, reach the log, so a caller cannot forge
 * log lines. The location is Cloudflare's (cf-ipcountry, cf-region-code), which a browser cannot set.
 */

export const config = {
  api: { bodyParser: { sizeLimit: '1kb' } },
};

/** Past this, the page still gets its 204 and no line is written. Per address per hour. */
export const allow = rateLimiter(120, 60 * 60 * 1000);

const CHOICES = new Set<string>(TRY_CHOICES);
const PLACES = new Set<string>(TRY_PLACES);
const PAGE = /^\/[A-Za-z0-9/_.-]{0,100}$/;
const COUNTRY = /^[A-Z]{2}$/;
/** ISO 3166-2 subdivision code: TX, ENG, 75, ... */
const REGION = /^[A-Z0-9]{1,3}$/;

const header = (req: NextApiRequest, name: string): string | undefined => {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
};

const matching = (value: unknown, ok: (v: string) => boolean) =>
  typeof value === 'string' && ok(value) ? value : 'unknown';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!methodGuard(req, res, 'POST')) return;
  const { choice, place, page } = req.body ?? {};
  if (typeof choice !== 'string' || !CHOICES.has(choice)) {
    return res.status(400).json({ error: 'Unknown choice' });
  }
  if (allow(clientAddress(req))) {
    // Cloudflare's XX means "no country data".
    const country = matching(header(req, 'cf-ipcountry'), (v) => v !== 'XX' && COUNTRY.test(v));
    console.log(
      `TRY CHOICE ${choice}: place ${matching(place, (v) => PLACES.has(v))} ` +
        `page ${matching(page, (v) => PAGE.test(v))} ` +
        `country ${country} region ${matching(header(req, 'cf-region-code'), (v) => REGION.test(v))}`
    );
  }
  res.status(204).end();
}
