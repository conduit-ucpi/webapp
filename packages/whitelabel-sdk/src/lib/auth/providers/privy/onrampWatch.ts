/**
 * What happened inside Privy's card purchase, watched without touching it.
 *
 * Privy's depositFunds says only "submitted" or "confirmed". Inside, Privy opens a session with a
 * card provider (POST …/onramp/fiat/provider_session_url) and asks how it stands every 2s
 * (GET …/onramp/fiat/status?session_id=…&provider=…). Two buyers (6 and 7 Dec 2026) came back
 * "submitted" with nothing ever arriving, and nobody could say which provider had their card.
 *
 * HOW, WITHOUT RISK. The browser keeps the address of every request the page makes. A
 * PerformanceObserver reads those records after the fact: it is not in the path of any request,
 * and Privy's own fetch (captured when its client was made) is never wrapped or replaced. After
 * the window closes, one read of the same status address Privy used, with the buyer's Privy token
 * from Privy's public getAccessToken, says how the session stands. If it is not final it is read
 * again at 2 and 10 minutes. Each read is one `privy-session` line.
 *
 * ⚠️ NOTHING HERE MAY CHANGE THE PURCHASE. depositFunds' answer or error is handed back as it
 *    came, the moment it comes. Everything else runs after, unawaited, and any failure in it
 *    (no observer, Privy moving its routes, a refused read, the log itself) ends as a log line
 *    or nothing, never a throw.
 *
 * ⚠️ THESE ROUTES ARE PRIVY'S OWN, NOT DOCUMENTED. If Privy renames them, the line says
 *    "no session seen" for every purchase: that, not a broken payment, is the sign to look here.
 */

const STATUS_PATH = '/api/v1/onramp/fiat/status';
const OPENED_PATH = '/api/v1/onramp/fiat/provider_session_url';
/** When the status is read, after the window closes: at once, then at 2 and 10 minutes. */
const READ_AT_MS = [0, 2 * 60_000, 10 * 60_000];
const FINAL = new Set(['completed', 'failed', 'cancelled', 'refunded']);

export interface OnrampWatchDeps {
  /** Writes one funding-event line. */
  report: (fields: { detail: string }) => void;
  appId: string;
  getAccessToken: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  Observer?: typeof PerformanceObserver;
}

interface Session {
  url: string;
  sessionId: string;
  provider: string;
  polls: number;
  firstAt: number;
  lastAt: number;
}

const minutes = (ms: number) => {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

/** Runs the purchase, watching what Privy asks about it, and logs what it learns once it is over. */
export async function watchPrivyOnramp<T>(purchase: () => Promise<T>, deps: OnrampWatchDeps): Promise<T> {
  const sessions = new Map<string, Session>();
  let opened = 0;
  let observer: PerformanceObserver | null = null;
  let cannotWatch: string | null = null;

  const take = (entries: ReadonlyArray<{ name: string; startTime: number }>) => {
    for (const entry of entries) {
      let url: URL;
      try {
        url = new URL(entry.name);
      } catch {
        continue;
      }
      if (url.pathname.endsWith(OPENED_PATH)) opened += 1;
      if (!url.pathname.endsWith(STATUS_PATH)) continue;
      const sessionId = url.searchParams.get('session_id');
      if (!sessionId) continue;
      const seen = sessions.get(sessionId);
      if (seen) {
        seen.polls += 1;
        seen.firstAt = Math.min(seen.firstAt, entry.startTime);
        seen.lastAt = Math.max(seen.lastAt, entry.startTime);
      } else {
        sessions.set(sessionId, {
          url: entry.name,
          sessionId,
          provider: url.searchParams.get('provider') ?? 'unknown',
          polls: 1,
          firstAt: entry.startTime,
          lastAt: entry.startTime,
        });
      }
    }
  };

  try {
    if (!deps.Observer) cannotWatch = 'no PerformanceObserver';
    else {
      observer = new deps.Observer((list) => {
        try {
          take(list.getEntries());
        } catch {
          // Only a log is lost.
        }
      });
      observer.observe({ type: 'resource' });
    }
  } catch (error) {
    observer = null;
    cannotWatch = error instanceof Error ? error.message : 'observer refused';
  }

  const finish = () => {
    try {
      if (observer) {
        take(observer.takeRecords() as unknown as ReadonlyArray<{ name: string; startTime: number }>);
        observer.disconnect();
      }
    } catch {
      // Only a log is lost.
    }
    void afterwards(sessions, opened, cannotWatch, deps).catch(() => undefined);
  };

  try {
    const result = await purchase();
    finish();
    return result;
  } catch (error) {
    finish();
    throw error;
  }
}

function say(deps: OnrampWatchDeps, detail: string) {
  try {
    deps.report({ detail });
  } catch {
    // The log is down; the purchase is not ours to disturb.
  }
}

async function afterwards(sessions: Map<string, Session>, opened: number, cannotWatch: string | null, deps: OnrampWatchDeps) {
  if (cannotWatch) return say(deps, `could not watch (${cannotWatch})`);
  if (sessions.size === 0) return say(deps, opened ? `${opened} opened, no status asked` : 'no session seen');
  await Promise.all(
    Array.from(sessions.values()).map(async (session) => {
      const watched = `${session.provider} session ${session.sessionId}, ${opened} opened, Privy polled ${session.polls} times over ${minutes(session.lastAt - session.firstAt)}`;
      for (let read = 0; read < READ_AT_MS.length; read++) {
        const wait = READ_AT_MS[read] - (read ? READ_AT_MS[read - 1] : 0);
        if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
        const { line, final } = await readStatus(session, deps);
        say(deps, `${watched}; ${line}${read || !final ? `, read ${read + 1}` : ''}`);
        if (final) return;
      }
    })
  );
}

async function readStatus(session: Session, deps: OnrampWatchDeps): Promise<{ line: string; final: boolean }> {
  try {
    const token = await deps.getAccessToken();
    if (!token) return { line: 'status unreadable (no token)', final: true };
    const response = await (deps.fetchImpl ?? fetch)(session.url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, 'privy-app-id': deps.appId, Accept: 'application/json' },
    });
    if (!response.ok) return { line: `status unreadable (HTTP ${response.status})`, final: true };
    const body = (await response.json()) as { status?: string; raw_status?: string; transaction_id?: string };
    const status = typeof body.status === 'string' ? body.status : 'unknown';
    const raw = typeof body.raw_status === 'string' ? ` (raw ${body.raw_status})` : '';
    const tx = typeof body.transaction_id === 'string' ? `, provider tx ${body.transaction_id}` : '';
    return { line: `status ${status}${raw}${tx}`, final: FINAL.has(status) };
  } catch (error) {
    return { line: `status unreadable (${error instanceof Error ? error.message : 'error'})`, final: true };
  }
}
