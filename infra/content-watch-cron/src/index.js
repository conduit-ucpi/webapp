/**
 * The timer for the content lane.
 *
 * Every ten minutes: are the pages on the site the pages on the content repository's main
 * branch? If not, start the Content watch workflow in the app repository, which decides whether
 * a publish is due and starts it (.github/workflows/content-watch.yml).
 *
 * WHY THIS EXISTS. That workflow has its own ten-minute schedule, and GitHub never ran it: not
 * once between 2 and 3 Dec 2026, with the workflow active and runs by hand working. GitHub gives
 * no reason and its forum has the same report from others with no fix. So the timer lives here,
 * where every run leaves a log line.
 *
 * It decides nothing about publishing. The checks, the "already asked for" memory, the build and
 * the approval rules all stay in the two workflows. If the comparison here cannot be made (the
 * site or GitHub did not answer) it starts the watcher anyway and lets that decide.
 *
 * ⚠️ GITHUB_TOKEN can start workflows in the app repository as its owner, and nothing else: no
 *    code, no secrets. A publish it started directly would be the owner's and so would wait for
 *    approval; only the watcher's own request publishes unapproved.
 */

const GITHUB = 'https://api.github.com';

function githubHeaders(env) {
  return {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'content-watch-cron',
  };
}

/** The id of the pages folder the live site was built from, or null if the site does not say. */
export async function livePages(env, fetcher = fetch) {
  const response = await fetcher(`${env.SITE}/version.json`, { cf: { cacheTtl: 0 }, headers: { 'Cache-Control': 'no-cache' } });
  if (!response.ok) throw new Error(`${env.SITE}/version.json answered ${response.status}`);
  const pages = (await response.json()).pages;
  return typeof pages === 'string' && /^[0-9a-f]{40}$/.test(pages) ? pages : null;
}

/** The id of the pages folder on the content repository's main branch. */
export async function latestPages(env, fetcher = fetch) {
  const response = await fetcher(`${GITHUB}/repos/${env.CONTENT_REPO}/git/trees/main`, { headers: githubHeaders(env) });
  if (!response.ok) throw new Error(`content tree answered ${response.status}`);
  const entry = ((await response.json()).tree || []).find((e) => e.path === 'pages' && e.type === 'tree');
  if (!entry) throw new Error('content repository has no pages folder');
  return entry.sha;
}

export async function startWatcher(env, fetcher = fetch) {
  const response = await fetcher(`${GITHUB}/repos/${env.APP_REPO}/actions/workflows/${env.WATCH_WORKFLOW}/dispatches`, {
    method: 'POST',
    headers: { ...githubHeaders(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (!response.ok) throw new Error(`starting ${env.WATCH_WORKFLOW} answered ${response.status}: ${(await response.text()).slice(0, 200)}`);
}

/** One tick. Returns the line it logged, for the tests. */
export async function tick(env, fetcher = fetch, log = console) {
  if (!env.GITHUB_TOKEN) {
    log.error('content-watch: GITHUB_TOKEN is not set; nothing can be started');
    return 'no-token';
  }
  let reason;
  try {
    const [live, latest] = await Promise.all([livePages(env, fetcher), latestPages(env, fetcher)]);
    if (live === latest) {
      log.log(`content-watch: up to date (pages ${latest.slice(0, 8)})`);
      return 'up-to-date';
    }
    reason = live ? `site has pages ${live.slice(0, 8)}, content repository has ${latest.slice(0, 8)}` : `site does not say what it was built from; content repository has ${latest.slice(0, 8)}`;
  } catch (error) {
    reason = `could not compare (${error.message}); letting the watcher decide`;
  }
  try {
    await startWatcher(env, fetcher);
    log.log(`content-watch: started the watcher: ${reason}`);
    return 'started';
  } catch (error) {
    log.error(`content-watch: FAILED to start the watcher (${error.message}); ${reason}`);
    throw error;
  }
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(tick(env));
  },
};
