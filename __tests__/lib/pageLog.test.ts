/** What a page load on the static site logs, and what it never logs. */
import fs from 'fs';
import path from 'path';
import { lokiPushBody, maskIp, pageLogEntry, shouldLog } from '@/lib/pageLog';

const request = (url: string, headers: Record<string, string> = {}, cf?: object) => ({
  method: 'GET',
  url,
  headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
  cf,
});

describe('which requests are page loads', () => {
  it.each(['/', '/es/faq/', '/pay', '/robots.txt', '/sitemap.xml', '/llms.txt', '/.well-known/farcaster.json.html'])('logs %s', (p) => {
    expect(shouldLog('GET', p)).toBe(true);
  });

  it.each(['/_next/static/chunks/main.js', '/favicon.ico', '/icon.png', '/conduit-checkout.js', '/fonts/a.woff2'])('skips %s', (p) => {
    expect(shouldLog('GET', p)).toBe(false);
  });

  it('skips preflights', () => expect(shouldLog('OPTIONS', '/')).toBe(false));
});

describe('masking the address', () => {
  it.each([
    ['203.0.113.42', '203.0.x.x'],
    ['2001:db8:85a3:8d3:1319:8a2e:370:7348', '2001:db8:85a3::x'],
    ['2a06:98c0:3600::103', '2a06:98c0:3600::x'],
    ['', null],
    [null, null],
    ['not an ip', null],
  ])('%p → %p', (ip, masked) => expect(maskIp(ip)).toBe(masked));
});

describe('the line', () => {
  const entry = pageLogEntry(
    request(
      'https://stabledrop.me/pay?contract=abc123&code=sd_access_secret&code=again',
      {
        'cf-connecting-ip': '83.99.206.232',
        referer: 'https://www.google.com/search?q=private+words',
        'user-agent': 'Mozilla/5.0',
        'accept-language': 'es-ES,es;q=0.9',
        'sec-fetch-dest': 'document',
        'cf-ray': 'a6a1-LHR',
        cookie: 'session=secret',
      },
      { country: 'LV', city: 'Riga', asn: 12578, asOrganization: 'Tet', colo: 'RIX' }
    ),
    200,
    12
  );

  it('keeps what tells visitors and crawlers apart', () => {
    expect(entry).toEqual({
      method: 'GET',
      host: 'stabledrop.me',
      path: '/pay',
      query: 'contract=abc123&code=sd_access_secret&code=again',
      status: 200,
      duration_ms: 12,
      ip: '83.99.x.x',
      country: 'LV',
      city: 'Riga',
      asn: 12578,
      as_org: 'Tet',
      colo: 'RIX',
      referrer: 'https://www.google.com/search',
      user_agent: 'Mozilla/5.0',
      lang: 'es-ES',
      fetch_dest: 'document',
      ray: 'a6a1-LHR',
    });
  });

  it("never carries cookies, the full address, or another site's referrer query", () => {
    const line = JSON.stringify(entry);
    for (const kept of ['session=secret', '206.232', 'private']) expect(line).not.toContain(kept);
  });

  it('caps a very long query string', () => {
    const long = pageLogEntry(request(`https://stabledrop.me/pay?d=${'x'.repeat(5000)}`), 200, 1);
    expect(long.query).toHaveLength(2000);
  });

  it('goes to Loki as one JSON line under the cloudflare-pages label, in nanoseconds', () => {
    expect(lokiPushBody({ a: 1 }, 1797300000123)).toEqual({
      streams: [{ stream: { container: 'cloudflare-pages', env: 'production' }, values: [['1797300000123000000', '{"a":1}']] }],
    });
  });
});

describe('public/_routes.json', () => {
  const routes = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/_routes.json'), 'utf8'));

  it('is within Cloudflare limits (at least one include, at most 100 rules of 100 characters)', () => {
    expect(routes.version).toBe(1);
    expect(routes.include.length).toBeGreaterThan(0);
    expect(routes.include.length + routes.exclude.length).toBeLessThanOrEqual(100);
    for (const rule of [...routes.include, ...routes.exclude]) expect(rule.length).toBeLessThanOrEqual(100);
  });

  it('keeps every static file in public/ away from the middleware, so it is not counted against the quota', () => {
    const files = fs.readdirSync(path.join(__dirname, '../../public'))
      // Cloudflare's own config files (_headers, _routes.json) are never served.
      .filter((f) => !f.startsWith('_') && !shouldLog('GET', `/${f}`));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect(routes.exclude).toContain(`/${file}`);
  });
});
