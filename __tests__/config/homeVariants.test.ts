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

  it('is not put behind a redirecting worker again', () => {
    const pub = path.join(__dirname, '..', '..', 'public');
    expect(fs.existsSync(path.join(pub, '_worker.js'))).toBe(false);
    expect(fs.existsSync(path.join(pub, '_routes.json'))).toBe(false);
  });
});
