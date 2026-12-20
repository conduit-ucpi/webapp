/**
 * Architecture test: the retired sign-in paths stay out of the client.
 *
 * Sign-in is SIWE and only SIWE: a Privy wallet or an external wallet signs an EIP-4361
 * message and /api/auth/siwe/verify opens the session. On 20 December 2026 the user service
 * removed every other way in, after two of them were used to log in to production as other
 * people:
 *
 *  - `signature_auth` tokens (a signature over any message, beside a timestamp the caller typed)
 *  - Dynamic tokens (`dynamic_jwt_auth`, `dynamic_embedded_auth`: the caller wrote their own email)
 *  - `/api/auth/update-email` (set any unclaimed email with no proof; an email now reaches a
 *    user only from Privy's answer for their wallet at sign-in, or the mailbox check)
 *
 * The client code that built those tokens and posted that email was dead or refused. This test
 * keeps it from coming back.
 */

import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '../../');

function sourceFiles(): string[] {
  const out: string[] = [];
  const scan = (dir: string) => {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '.next') continue;
        scan(rel);
      } else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name)) {
        out.push(rel);
      }
    }
  };
  ['pages', 'components', 'lib', 'hooks', 'utils', 'packages/whitelabel-sdk/src'].forEach(scan);
  return out;
}

const RETIRED: [string, RegExp][] = [
  ['a signature_auth token', /signature_auth/],
  ['a Dynamic sign-in token', /dynamic_jwt_auth|dynamic_embedded/],
  ['the update-email endpoint', /\/api\/auth\/update-email|\/api\/user\/update-email/],
  ['the token-login message', /buildAuthTokenMessage|generateSignatureAuthToken|signMessageForAuth/],
];

describe('Retired sign-in paths', () => {
  const files = sourceFiles();

  it('finds source files to check', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(RETIRED)('no source file mentions %s', (_what, pattern) => {
    const offenders = files.filter((f) => pattern.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('has no update-email API route', () => {
    expect(fs.existsSync(path.join(ROOT, 'pages/api/auth/update-email.ts'))).toBe(false);
  });
});
