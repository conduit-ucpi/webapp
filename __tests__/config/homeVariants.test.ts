import fs from 'fs';
import path from 'path';
import { isHomePath } from '@/config/homeVariants';

/*
 * There is one homepage, served at / itself. It used to be split between two variants by a
 * Cloudflare worker that answered / with a redirect; a visitor, and a search engine, never got
 * the homepage at its own address.
 */
describe('the homepage has one address', () => {
  it('is / and nothing else', () => {
    expect(isHomePath('/')).toBe(true);
    for (const p of ['/a', '/b', '/landing_old', '/landing_simple', '/pricing']) expect(isHomePath(p)).toBe(false);
  });

  // The worker was public/_worker.js with a _routes.json sending / to it. A _routes.json is
  // back (15 Dec 2026), for the request-logging middleware in functions/, which hands every page
  // through untouched: __tests__/functions/middleware.test.ts holds it to that for /. So: no
  // _worker.js, and no Pages Function in functions/ but that middleware (no route handler for /).
  it('is not put behind a redirecting worker again', () => {
    const root = path.join(__dirname, '..', '..');
    expect(fs.existsSync(path.join(root, 'public', '_worker.js'))).toBe(false);
    const functions = fs.readdirSync(path.join(root, 'functions')).filter((f) => /\.(t|j)s$/.test(f));
    expect(functions).toEqual(['_middleware.ts']);
  });
});
