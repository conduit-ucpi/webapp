import fs from 'fs';
import path from 'path';
import { parseSiteContent, SITE_FILES, SiteContent } from './siteContent';

/**
 * The site-wide files (./siteContent.ts) read from the content checkout itself, for tests and
 * scripts. The app does not use this: it bundles the copies scripts/sync-site-content.js makes
 * (./site.ts), because the menu and the footers are drawn in the browser on every page.
 */

export { SITE_FILES };

/** Where the files are: site/ of the content checkout (content/, or CONTENT_DIR if set). */
export const contentSiteDir = (env: NodeJS.ProcessEnv = process.env): string =>
  path.join(env.CONTENT_DIR ? path.resolve(env.CONTENT_DIR) : path.join(process.cwd(), 'content'), 'site');

/** The site's words as they are in the checkout. Throws naming the file and the field that is wrong. */
export function loadSiteContent(dir: string = contentSiteDir()): SiteContent {
  if (!fs.existsSync(dir)) {
    throw new Error(`The site-wide content is not here (${dir}). It lives in conduit-ucpi/site-content: run "npm run content" to fetch it, or point CONTENT_DIR at a checkout.`);
  }
  const read = (name: string): unknown => {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) throw new Error(`site/${name}: is missing from the content checkout (${dir})`);
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      throw new Error(`site/${name}: the file is not valid JSON (${(e as Error).message})`);
    }
  };
  return parseSiteContent(Object.fromEntries(SITE_FILES.map((name) => [name, read(name)])) as Record<(typeof SITE_FILES)[number], unknown>);
}
