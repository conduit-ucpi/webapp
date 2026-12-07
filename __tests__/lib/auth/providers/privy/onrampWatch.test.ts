/**
 * What happened inside Privy's card purchase, watched without touching it.
 *
 * Privy's depositFunds tells us only "submitted" or "confirmed". Privy itself opens a session with
 * a card provider and asks GET /api/v1/onramp/fiat/status?session_id=…&provider=… every 2s. Two
 * buyers (6 and 7 Dec 2026) came back "submitted" and nothing ever arrived, and nobody could say
 * which provider had their card or how it ended. The browser keeps the address of every request a
 * page makes; a PerformanceObserver reads those afterwards without being in the way of any of them.
 * When the window closes, one read of that same address of our own says how the session stands.
 *
 * ⚠️ NOTHING HERE MAY CHANGE THE PURCHASE. depositFunds' answer, or its error, is handed back as it
 *    came, at once; everything else happens after, and a failure in it is a log line, never a throw.
 */
import { watchPrivyOnramp, type OnrampWatchDeps } from '@/lib/auth/providers/privy/onrampWatch';

const STATUS = 'https://auth.privy.io/api/v1/onramp/fiat/status?session_id=sess_123&provider=meld';
const OPENED = 'https://auth.privy.io/api/v1/onramp/fiat/provider_session_url';

/** A stand-in for the browser's PerformanceObserver: `requested` is the page making a request. */
class FakeObserver {
  static current: FakeObserver | null = null;
  pending: Array<{ name: string; startTime: number }> = [];
  observing = false;
  constructor(private readonly callback: (list: { getEntries: () => Array<{ name: string; startTime: number }> }) => void) {
    FakeObserver.current = this;
  }
  observe() {
    this.observing = true;
  }
  disconnect() {
    this.observing = false;
  }
  takeRecords() {
    const taken = this.pending;
    this.pending = [];
    return taken;
  }
  /** Delivered later, in a batch, as the browser does. */
  requested(name: string, startTime: number) {
    if (!this.observing) return;
    this.pending.push({ name, startTime });
  }
  flush() {
    const batch = this.takeRecords();
    this.callback({ getEntries: () => batch });
  }
}

const answer = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as unknown as Response;

let report: jest.Mock;
let fetchImpl: jest.Mock;
let deps: OnrampWatchDeps;

beforeEach(() => {
  jest.useFakeTimers();
  FakeObserver.current = null;
  report = jest.fn();
  fetchImpl = jest.fn().mockResolvedValue(answer(200, { session_id: 'sess_123', status: 'completed', raw_status: 'SETTLED', transaction_id: 'tx_9' }));
  deps = {
    report,
    appId: 'app-abc',
    getAccessToken: jest.fn().mockResolvedValue('privy-token'),
    fetchImpl: fetchImpl as unknown as typeof fetch,
    Observer: FakeObserver as unknown as typeof PerformanceObserver,
  };
});
afterEach(() => jest.useRealTimers());

/** A purchase in which Privy opened a session and polled its status `polls` times, 2s apart. */
const purchase = <T,>(outcome: () => Promise<T>, polls = 3) => async () => {
  FakeObserver.current!.requested(OPENED, 1000);
  for (let i = 0; i < polls; i++) FakeObserver.current!.requested(STATUS, 5000 + i * 2000);
  return outcome();
};
const settle = async () => {
  await jest.advanceTimersByTimeAsync(0);
};

it("hands back depositFunds' answer as it came, the same object", async () => {
  const result = { status: 'processing', detail: 'submitted' };
  await expect(watchPrivyOnramp(purchase(async () => result), deps)).resolves.toBe(result);
});

it("hands back depositFunds' error as it came", async () => {
  const error = new Error('Could not confirm payment status yet.');
  await expect(watchPrivyOnramp(purchase(async () => Promise.reject(error)), deps)).rejects.toBe(error);
  await settle();
  expect(report).toHaveBeenCalled();
});

it('logs the provider, the session, how long Privy watched it, and how it stands, read from the same address', async () => {
  await watchPrivyOnramp(purchase(async () => ({ status: 'processing' }), 3), deps);
  await settle();

  expect(fetchImpl).toHaveBeenCalledTimes(1);
  const [url, init] = fetchImpl.mock.calls[0];
  expect(url).toBe(STATUS);
  expect(init.method).toBe('GET');
  expect(init.headers).toMatchObject({ Authorization: 'Bearer privy-token', 'privy-app-id': 'app-abc' });
  expect(report).toHaveBeenCalledWith({
    detail: 'meld session sess_123, 1 opened, Privy polled 3 times over 0:04; status completed (raw SETTLED), provider tx tx_9',
  });
});

it('also takes what the browser had seen but not yet delivered', async () => {
  await watchPrivyOnramp(async () => {
    FakeObserver.current!.requested(STATUS, 1000);
    FakeObserver.current!.flush();
    FakeObserver.current!.requested(STATUS, 3000);
    return { status: 'processing' };
  }, deps);
  await settle();
  expect(report.mock.calls[0][0].detail).toContain('Privy polled 2 times over 0:02');
});

it('says when no session was opened at all, and reads nothing', async () => {
  await watchPrivyOnramp(async () => ({ status: 'cancelled' }), deps);
  await settle();
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(report).toHaveBeenCalledWith({ detail: 'no session seen' });
});

it('reads again at 2 and 10 minutes while it is not final, and stops once it is', async () => {
  fetchImpl
    .mockResolvedValueOnce(answer(200, { session_id: 'sess_123', status: 'processing', raw_status: 'PENDING' }))
    .mockResolvedValueOnce(answer(200, { session_id: 'sess_123', status: 'failed', raw_status: 'DECLINED' }));
  await watchPrivyOnramp(purchase(async () => ({ status: 'processing' })), deps);
  await settle();
  expect(report.mock.calls.at(-1)[0].detail).toMatch(/status processing \(raw PENDING\), read 1$/);

  await jest.advanceTimersByTimeAsync(2 * 60_000);
  expect(report.mock.calls.at(-1)[0].detail).toMatch(/status failed \(raw DECLINED\), read 2$/);

  await jest.advanceTimersByTimeAsync(10 * 60_000);
  expect(fetchImpl).toHaveBeenCalledTimes(2);
});

it('stops after the 10-minute read even if it is still not final', async () => {
  fetchImpl.mockResolvedValue(answer(200, { session_id: 'sess_123', status: 'pending', raw_status: 'WAITING' }));
  await watchPrivyOnramp(purchase(async () => ({ status: 'processing' })), deps);
  await jest.advanceTimersByTimeAsync(60 * 60_000);
  expect(fetchImpl).toHaveBeenCalledTimes(3);
  expect(report.mock.calls.at(-1)[0].detail).toMatch(/, read 3$/);
});

it('logs a status it could not read, and never throws', async () => {
  fetchImpl.mockResolvedValue(answer(401, { error: 'unauthorized' }));
  await expect(watchPrivyOnramp(purchase(async () => ({ status: 'processing' })), deps)).resolves.toEqual({ status: 'processing' });
  await settle();
  expect(report.mock.calls[0][0].detail).toMatch(/; status unreadable \(HTTP 401\)/);

  fetchImpl.mockRejectedValue(new Error('network'));
  report.mockClear();
  await watchPrivyOnramp(purchase(async () => ({ status: 'processing' })), deps);
  await settle();
  expect(report.mock.calls[0][0].detail).toMatch(/; status unreadable \(network\)/);
});

it('reads nothing without a Privy token, and says so', async () => {
  (deps.getAccessToken as jest.Mock).mockResolvedValue(null);
  await watchPrivyOnramp(purchase(async () => ({ status: 'processing' })), deps);
  await settle();
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(report.mock.calls[0][0].detail).toMatch(/; status unreadable \(no token\)/);
});

it('still hands back the answer when the browser cannot watch, and says it could not', async () => {
  const result = { status: 'completed' };
  await expect(watchPrivyOnramp(async () => result, { ...deps, Observer: undefined })).resolves.toBe(result);
  await settle();
  expect(report).toHaveBeenCalledWith({ detail: 'could not watch (no PerformanceObserver)' });

  const Broken = jest.fn(() => {
    throw new Error('nope');
  }) as unknown as typeof PerformanceObserver;
  await expect(watchPrivyOnramp(async () => result, { ...deps, Observer: Broken })).resolves.toBe(result);
});

it('never lets a failing log line reach the purchase', async () => {
  report.mockImplementation(() => {
    throw new Error('log down');
  });
  const result = { status: 'processing' };
  await expect(watchPrivyOnramp(purchase(async () => result), deps)).resolves.toBe(result);
  await settle();
});

it('ignores every other request the page makes', async () => {
  await watchPrivyOnramp(async () => {
    FakeObserver.current!.requested('https://auth.privy.io/api/v1/users/me', 1000);
    FakeObserver.current!.requested('https://example.com/api/v1/onramp/fiat/status-page', 1000);
    return { status: 'cancelled' };
  }, deps);
  await settle();
  expect(report).toHaveBeenCalledWith({ detail: 'no session seen' });
});
