/**
 * ⚠️ ONE BALANCE WATCHER FOR THE PAGE: ONE TIMER, NEVER A SECOND POLLING LOOP.
 *
 * The pay screen looks for money in two places: the buyer's wallet (PaymentActionPanel) and the
 * payment's own address (useQrPayment). Until 2026-12-07 each ran its own timer. Now each starts a
 * named watch here, and this module runs every watch from a single timer, reading each when its
 * own schedule says it is due.
 *
 * A watch stops only when:
 *   - its read says the money is there ('done'), or
 *   - its schedule has run out (it has gone on long enough), or
 *   - it is stopped (the page or panel that started it has gone).
 * Starting a watch of the same name again starts its clock again, in place of the old one. A third
 * party saying the money is sent, or that the purchase was cancelled, ends nothing: only a read does.
 *
 * Never add a setInterval or setTimeout loop that reads a balance: start a watch.
 * Each tab has its own copy of this module, so this is one watcher per page.
 */

/** Poll every `everyMs` until `untilMs` after the watch started. */
export interface PollPhase {
  untilMs: number;
  everyMs: number;
}

/** The wait before the next read, or null when the schedule has run out. */
export function nextPollDelay(schedule: readonly PollPhase[], elapsedMs: number): number | null {
  const phase = schedule.find((p) => elapsedMs + p.everyMs <= p.untilMs);
  return phase ? phase.everyMs : null;
}

export type WatchEnd = 'done' | 'schedule-over' | 'stopped' | 'replaced';

export interface BalanceWatch {
  /** What is watched: 'wallet' or 'payment'. One watch per name. */
  name: string;
  schedule: readonly PollPhase[];
  /** Read straight away, before the first wait. */
  readFirst: boolean;
  /** One read. 'done' once the money is there; a read that throws counts as 'again'. */
  read: () => 'done' | 'again' | Promise<'done' | 'again'>;
  onEnd?: (why: WatchEnd) => void;
}

interface Run {
  watch: BalanceWatch;
  startedAt: number;
  /** When it is next due; null while a read is in flight or once it has ended. */
  nextAt: number | null;
}

const runs = new Map<string, Run>();
let timer: ReturnType<typeof setTimeout> | null = null;

/** Sets the one timer for whichever watch is due soonest. */
function arm() {
  if (timer !== null) clearTimeout(timer);
  timer = null;
  let soonest = Infinity;
  runs.forEach((run) => {
    if (run.nextAt !== null) soonest = Math.min(soonest, run.nextAt);
  });
  if (soonest !== Infinity) timer = setTimeout(fire, Math.max(soonest - Date.now(), 0));
}

function fire() {
  timer = null;
  const now = Date.now();
  Array.from(runs.values())
    .filter((run) => run.nextAt !== null && run.nextAt <= now)
    .forEach(read);
  arm();
}

function end(run: Run, why: WatchEnd) {
  run.nextAt = null;
  if (runs.get(run.watch.name) === run) runs.delete(run.watch.name);
  arm();
  run.watch.onEnd?.(why);
}

function after(run: Run, result: 'done' | 'again') {
  // Replaced or stopped while reading: it is no longer this watch.
  if (runs.get(run.watch.name) !== run) return;
  if (result === 'done') return end(run, 'done');
  const delay = nextPollDelay(run.watch.schedule, Date.now() - run.startedAt);
  if (delay === null) return end(run, 'schedule-over');
  run.nextAt = Date.now() + delay;
  arm();
}

// A read that answers at once is followed at once: its next wait starts in the same tick.
function read(run: Run) {
  run.nextAt = null;
  let result: 'done' | 'again' | Promise<'done' | 'again'>;
  try {
    result = run.watch.read();
  } catch {
    result = 'again';
  }
  if (typeof result === 'string') return after(run, result);
  result.then(
    (value) => after(run, value),
    () => after(run, 'again')
  );
}

/** Starts a watch, in place of any of the same name. Returns its stop. */
export function startWatch(watch: BalanceWatch): () => void {
  const old = runs.get(watch.name);
  if (old) end(old, 'replaced');
  const run: Run = { watch, startedAt: Date.now(), nextAt: null };
  runs.set(watch.name, run);
  if (watch.readFirst) read(run);
  else after(run, 'again');
  return () => {
    if (runs.get(watch.name) === run) end(run, 'stopped');
  };
}

/** The names of the watches running now. */
export function watching(): string[] {
  return Array.from(runs.keys());
}
