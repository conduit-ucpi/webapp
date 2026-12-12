#!/usr/bin/env node
/*
 * Hands the site-wide content to the build.
 *
 * The homepage, the FAQ, the menu and the footers are not in this repository: they live in
 * conduit-ucpi/site-content under site/ (CONTENT_REPO_PLAN.md, step 5). The app bundles them, so
 * they have to sit where an import can find them whatever checkout they came from. This copies
 * site/*.json from the content checkout (content/, or CONTENT_DIR if set) into
 * lib/content/site-data/, which git ignores.
 *
 * Run by npm before dev, build, build:static, type-check, test and check-content (package.json),
 * so nobody runs it by hand. It only copies: lib/content/site.ts checks what it copied.
 *
 * SITE_DATA_DIR is for this script's own test.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const content = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, 'content');
const from = path.join(content, 'site');
const to = process.env.SITE_DATA_DIR ? path.resolve(process.env.SITE_DATA_DIR) : path.join(root, 'lib', 'content', 'site-data');

const files = fs.existsSync(from) ? fs.readdirSync(from).filter((name) => name.endsWith('.json')) : [];
if (files.length === 0) {
  console.error(
    `The site-wide content is not here (${from}). It lives in conduit-ucpi/site-content: ` +
      'run "npm run content" to fetch it, or point CONTENT_DIR at a checkout.'
  );
  process.exit(1);
}

fs.mkdirSync(to, { recursive: true });
for (const old of fs.readdirSync(to)) {
  if (!files.includes(old)) fs.rmSync(path.join(to, old), { recursive: true, force: true });
}
for (const name of files) {
  const next = fs.readFileSync(path.join(from, name));
  const target = path.join(to, name);
  // Left alone when unchanged, so a watching dev server is not told every file changed.
  if (!fs.existsSync(target) || !fs.readFileSync(target).equals(next)) fs.writeFileSync(target, next);
}
