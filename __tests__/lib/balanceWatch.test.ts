/**
 * One balance watcher for the page: one timer, never a second polling loop. Each watch (the wallet,
 * the payment's address) reads on its own schedule from that one timer, and stops only when its
 * read says the money is there or its time is up. Starting a watch of the same name again starts
 * its clock again; nothing else ends it but being stopped (the page going away).
 */
import { nextPollDelay, startWatch, watching, type PollPhase } from '@/lib/balanceWatch';

const EVERY_10S: readonly PollPhase[] = [{ untilMs: 60_000, everyMs: 10_000 }];
const EVERY_30S: readonly PollPhase[] = [{ untilMs: 120_000, everyMs: 30_000 }];

const stops: (() => void)[] = [];
const start = (...args: Parameters<typeof startWatch>) => {
  const stop = startWatch(...args);
  stops.push(stop);
  return stop;
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  stops.splice(0).forEach((stop) => stop());
  jest.clearAllTimers();
  jest.useRealTimers();
});

const settle = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
const pass = async (ms: number) => {
  await jest.advanceTimersByTimeAsync(ms);
  await settle();
};

describe('nextPollDelay', () => {
  it('follows the phase the elapsed time is in, and is null once the schedule has run out', () => {
    const schedule = [
      { untilMs: 20_000, everyMs: 10_000 },
      { untilMs: 60_000, everyMs: 20_000 },
    ];
    expect(nextPollDelay(schedule, 0)).toBe(10_000);
    expect(nextPollDelay(schedule, 15_000)).toBe(20_000);
    expect(nextPollDelay(schedule, 45_000)).toBeNull();
  });
});

describe('startWatch', () => {
  it('reads on its schedule, first straight away when asked, and stops when its time is up', async () => {
    const read = jest.fn(() => 'again' as const);
    const onEnd = jest.fn();
    start({ name: 'wallet', schedule: EVERY_10S, readFirst: true, read, onEnd });
    expect(read).toHaveBeenCalledTimes(1);
    await pass(60_000);
    expect(read).toHaveBeenCalledTimes(7);
    expect(onEnd).toHaveBeenCalledWith('schedule-over');
    expect(watching()).toEqual([]);
  });

  it('stops as soon as a read says the money is there', async () => {
    const read = jest.fn().mockReturnValueOnce('again').mockReturnValueOnce('done');
    const onEnd = jest.fn();
    start({ name: 'wallet', schedule: EVERY_10S, readFirst: false, read, onEnd });
    await pass(20_000);
    expect(read).toHaveBeenCalledTimes(2);
    expect(onEnd).toHaveBeenCalledWith('done');
    await pass(60_000);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('runs the wallet and the payment address from one timer, each on its own schedule, neither ending the other', async () => {
    const wallet = jest.fn(() => 'again' as const);
    const address = jest.fn(() => 'again' as const);
    start({ name: 'wallet', schedule: EVERY_30S, readFirst: false, read: wallet });
    start({ name: 'payment', schedule: EVERY_10S, readFirst: false, read: address });
    expect(watching()).toEqual(['wallet', 'payment']);
    // Only ever one timer pending, however many watches.
    expect(jest.getTimerCount()).toBe(1);
    await pass(60_000);
    expect(address).toHaveBeenCalledTimes(6);
    expect(wallet).toHaveBeenCalledTimes(2);
    expect(jest.getTimerCount()).toBe(1);
    await pass(60_000);
    expect(wallet).toHaveBeenCalledTimes(4);
    expect(address).toHaveBeenCalledTimes(6);
  });

  it('starting a watch of the same name again starts its clock again, in place of the old', async () => {
    const first = jest.fn(() => 'again' as const);
    const firstEnded = jest.fn();
    start({ name: 'wallet', schedule: EVERY_10S, readFirst: false, read: first, onEnd: firstEnded });
    await pass(50_000);
    const second = jest.fn(() => 'again' as const);
    start({ name: 'wallet', schedule: EVERY_10S, readFirst: false, read: second });
    expect(firstEnded).toHaveBeenCalledWith('replaced');
    await pass(60_000);
    expect(first).toHaveBeenCalledTimes(5);
    expect(second).toHaveBeenCalledTimes(6);
  });

  it('stops when its own stop is called, and a stale stop does nothing to the watch that replaced it', async () => {
    const stale = start({ name: 'wallet', schedule: EVERY_10S, readFirst: false, read: () => 'again' });
    const read = jest.fn(() => 'again' as const);
    const stop = start({ name: 'wallet', schedule: EVERY_10S, readFirst: false, read });
    stale();
    expect(watching()).toEqual(['wallet']);
    stop();
    expect(watching()).toEqual([]);
    expect(jest.getTimerCount()).toBe(0);
    await pass(30_000);
    expect(read).not.toHaveBeenCalled();
  });

  it('waits for a slow read before that watch reads again, and a read that fails is tried again on schedule', async () => {
    let resolve: (value: 'again') => void = () => undefined;
    const read = jest
      .fn()
      .mockImplementationOnce(() => new Promise((r) => (resolve = r)))
      .mockImplementationOnce(() => Promise.reject(new Error('rpc down')))
      .mockImplementation(() => 'again');
    start({ name: 'payment', schedule: EVERY_10S, readFirst: true, read });
    await pass(30_000);
    expect(read).toHaveBeenCalledTimes(1);
    resolve('again');
    await settle();
    await pass(10_000);
    expect(read).toHaveBeenCalledTimes(2);
    await pass(10_000);
    expect(read).toHaveBeenCalledTimes(3);
  });
});
