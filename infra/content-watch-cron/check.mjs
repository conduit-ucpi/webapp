// node check.mjs — the worker's decisions, with the network faked.
import assert from 'node:assert/strict';
import { tick } from './src/index.js';

const env = { SITE: 'https://site.example', APP_REPO: 'o/app', CONTENT_REPO: 'o/content', WATCH_WORKFLOW: 'content-watch.yml', GITHUB_TOKEN: 't' };
const A = 'a'.repeat(40), B = 'b'.repeat(40);
const quiet = { log() {}, error() {} };
const json = (status, body) => ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) });
function net({ live, latest, latestSite, dispatch = 204 }) {
  const calls = [];
  const fetcher = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', auth: init.headers?.Authorization, body: init.body });
    if (url.endsWith('/version.json')) return typeof live === 'number' ? json(live, {}) : json(200, live);
    if (url.includes('/git/trees/main')) return typeof latest === 'number' ? json(latest, {}) : json(200, { tree: [{ path: 'README.md', type: 'blob', sha: 'x' }, { path: 'pages', type: 'tree', sha: latest }, ...(latestSite ? [{ path: 'site', type: 'tree', sha: latestSite }] : [])] });
    if (url.endsWith('/dispatches')) return json(dispatch, {});
    throw new Error('unexpected ' + url);
  };
  return { fetcher, calls, dispatched: () => calls.filter((c) => c.method === 'POST') };
}

{ const n = net({ live: { pages: A }, latest: A });
  assert.equal(await tick(env, n.fetcher, quiet), 'up-to-date'); assert.equal(n.dispatched().length, 0); }

{ const n = net({ live: { pages: A }, latest: B });
  assert.equal(await tick(env, n.fetcher, quiet), 'started');
  const [d] = n.dispatched();
  assert.equal(d.url, 'https://api.github.com/repos/o/app/actions/workflows/content-watch.yml/dispatches');
  assert.equal(d.body, '{"ref":"main"}'); assert.equal(d.auth, 'Bearer t'); }

// The site does not say (an app release from before the lane), or cannot be reached: the watcher decides.
{ const n = net({ live: { app: 'x' }, latest: B }); assert.equal(await tick(env, n.fetcher, quiet), 'started'); }
{ const n = net({ live: 503, latest: B }); assert.equal(await tick(env, n.fetcher, quiet), 'started'); assert.equal(n.dispatched().length, 1); }
{ const n = net({ live: { pages: A }, latest: 403 }); assert.equal(await tick(env, n.fetcher, quiet), 'started'); }

// The site-wide files (site/: homepage, FAQ, menu, footers) count as well as the pages, once the
// live app is one that draws them and so says which it was built from.
{ const n = net({ live: { pages: A, site: A }, latest: A, latestSite: A }); assert.equal(await tick(env, n.fetcher, quiet), 'up-to-date'); }
{ const n = net({ live: { pages: A, site: A }, latest: A, latestSite: B }); assert.equal(await tick(env, n.fetcher, quiet), 'started'); assert.equal(n.dispatched().length, 1); }
// An app released before it drew them names no site folder: a change to them is nothing to publish.
{ const n = net({ live: { pages: A }, latest: A, latestSite: B }); assert.equal(await tick(env, n.fetcher, quiet), 'up-to-date'); assert.equal(n.dispatched().length, 0); }
// The live app draws them and the content repository has lost them: the watcher decides.
{ const n = net({ live: { pages: A, site: A }, latest: A }); assert.equal(await tick(env, n.fetcher, quiet), 'started'); }

// The site's token is never sent to the site, only to GitHub.
{ const n = net({ live: { pages: A }, latest: A }); await tick(env, n.fetcher, quiet);
  assert.equal(n.calls.find((c) => c.url.endsWith('/version.json')).auth, undefined); }

// A refused start is an error (so Cloudflare records the run as failed), and no token does nothing.
{ const n = net({ live: { pages: A }, latest: B, dispatch: 403 }); await assert.rejects(tick(env, n.fetcher, quiet), /answered 403/); }
{ const n = net({ live: { pages: A }, latest: B }); assert.equal(await tick({ ...env, GITHUB_TOKEN: '' }, n.fetcher, quiet), 'no-token'); assert.equal(n.calls.length, 0); }

console.log('ok');
