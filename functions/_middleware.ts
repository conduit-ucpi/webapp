/**
 * Cloudflare Pages middleware: logs each page load on stabledrop.me to Grafana Loki.
 *
 * `wrangler pages deploy out`, run from the repo root by the cloudflareRelease job, picks up
 * this folder. public/_routes.json keeps static files (/_next, images, scripts) from running it.
 *
 * ⚠️ THE PAGE ALWAYS WINS. The response is whatever the asset server returns, untouched, and
 *    the log is sent after it with waitUntil: the visitor never waits on Loki, and nothing
 *    about logging (missing secrets, Loki down, a bad line) can turn into an error page.
 *
 * ⚠️ SET "FAIL OPEN" ON THE PAGES PROJECT (Settings > Runtime). On the Workers Free plan every
 *    run counts toward 100,000 a day; past that, fail closed serves Cloudflare's error 1027
 *    instead of the site. Fail open serves the pages without this middleware.
 *
 * Reads the Pages project's own secrets LOKI_USER (the Grafana Cloud Loki user id) and LOKI_TOKEN
 * (a token that may only write logs). They are kept on GitHub's github-pages environment and
 * copied to the project by the cloudflareRelease job before it deploys (.github/workflows/
 * build.yml). Without them nothing is sent. LOKI_PUSH_URL is optional.
 */
import { DEFAULT_LOKI_PUSH_URL, lokiPushBody, pageLogEntry, shouldLog, type CfInfo } from '../lib/pageLog';

interface Env {
  LOKI_USER?: string;
  LOKI_TOKEN?: string;
  LOKI_PUSH_URL?: string;
}

/** The parts of Cloudflare's EventContext used here (no @cloudflare/workers-types dependency). */
export interface PagesContext {
  request: Request & { cf?: CfInfo };
  env: Env;
  next: () => Promise<Response>;
  waitUntil: (promise: Promise<unknown>) => void;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const started = Date.now();
  const response = await context.next();

  try {
    const { request, env } = context;
    if (env.LOKI_USER && env.LOKI_TOKEN && shouldLog(request.method, new URL(request.url).pathname)) {
      const entry = pageLogEntry(request, response.status, Date.now() - started);
      context.waitUntil(
        fetch(env.LOKI_PUSH_URL || DEFAULT_LOKI_PUSH_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${btoa(`${env.LOKI_USER}:${env.LOKI_TOKEN}`)}`,
          },
          body: JSON.stringify(lokiPushBody(entry, Date.now())),
        }).catch(() => undefined)
      );
    }
  } catch {
    // Logging is never worth a failed page.
  }

  return response;
}
