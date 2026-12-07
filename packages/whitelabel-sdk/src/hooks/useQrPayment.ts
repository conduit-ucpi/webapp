import { useState, useEffect, useCallback, useRef } from 'react';
import { reportFundingEvent } from '@/lib/reportFundingEvent';
import { nextPollDelay, startWatch, type PollPhase } from '@/lib/balanceWatch';

/**
 * QR-payment subsystem shared by /pay (and /contract-create, which renders it) and the
 * marketplace's offer funding.
 *
 * Owns the balance polling, the activation round-trip, and the EIP-681 URI helper. The
 * page-specific differences are injected:
 *   - `createContract`   the address the money is sent to (/pay: the escrow address ap2service
 *                        derived at prepare; marketplace: the offer vault). Returns the
 *                        address, or undefined/empty on failure.
 *   - `requiredAmount`   token-unit amount that must arrive before we mark the
 *                        payment detected (create: form amount; pay:
 *                        contract.amount / 1e6).
 *   - `requiredAmountMicro` micro amount embedded in the EIP-681 URI.
 *   - `activation`       how the funded address is activated (/pay: ap2service's
 *                        settle_escrow_payment, which deploys through chainservice's
 *                        deploy-and-activate; marketplace: fund-offer). Required: there is
 *                        no default, because the old default (chainservice's check-and-activate)
 *                        activated without the deploy-time sanctions check and was retired.
 *   - `onActivated`      what to do once the backend confirms activation.
 *
 * checkAndActivate reads the address's token balance before it will spend
 * anything — see the comment on the call itself. Both callers (the "I have
 * paid" button and the balance poll's automatic sweep) get that gate.
 */
/**
 * `refunded`: the payment arrived after the payout date, so the escrow could not start and the
 * backend returned the money to the buyer. Final: nothing more to pay, poll or press.
 */
export type QrActivationStatus = 'idle' | 'checking' | 'success' | 'waiting' | 'refunded';

/**
 * How often to look for the payment. Briskly while the payer is most likely mid-transfer,
 * tapering off, then not at all: after seven minutes the page waits for "I have paid".
 */
const INITIAL_POLL_SCHEDULE: readonly PollPhase[] = [
  { untilMs: 2 * 60_000, everyMs: 10_000 },
  { untilMs: 5 * 60_000, everyMs: 20_000 },
  { untilMs: 7 * 60_000, everyMs: 30_000 },
];

/**
 * After "I have paid" finds nothing yet. The payer has just said the money is on its way, so
 * keep looking for a couple of minutes — a transfer can be sent but not yet confirmed.
 */
const AFTER_PRESS_POLL_SCHEDULE: readonly PollPhase[] = [{ untilMs: 2 * 60_000, everyMs: 20_000 }];


interface PollRun {
  schedule: readonly PollPhase[];
  /** Read straight away. False after a button press, which has only just read. */
  pollFirst: boolean;
}

/**
 * Which backend call turns a funded address live, and what to send it.
 *
 * Defaults to the escrow's `checkAndActivate`. The marketplace overrides it with
 * `fund-offer` on an OfferVault, because the two flows are the same shape: money arrives by
 * direct transfer, and a permissionless call then observes the balance and flips the state.
 * Everything else in this hook — the balance poll, the "I have paid" gate —
 * is identical for both, and duplicating it is how one of them ends up without the
 * balance-before-gas check below.
 */
interface QrActivationTarget {
  /** Named in logs. For a POST target, the API path it is sent to. */
  endpoint: string;
  /** The request body, given the address the money was sent to. */
  buildBody?: (fundedAddress: string) => Record<string, unknown>;
  /**
   * Activate some other way than a POST expecting `{ success }` — /pay settles through
   * ap2service's MCP tool. Resolves true once activated. Runs behind the same balance gate.
   */
  run?: (fundedAddress: string) => Promise<boolean>;
}

interface UseQrPaymentParams {
  authenticatedFetch: ((url: string, init?: RequestInit) => Promise<Response>) | undefined;
  getTokenBalance: (address: string, tokenAddress: string) => Promise<string>;
  selectedTokenAddress: string | undefined;
  chainId: number | undefined;
  requiredAmount: number;
  requiredAmountMicro: number;
  createContract: () => Promise<string | undefined>;
  onActivated: (contractAddress: string) => void;
  activation: QrActivationTarget;
  /**
   * An escrow that already exists on chain. Supplied when the payer returns to
   * a request whose contract was deployed on an earlier visit — funds may
   * already be sitting in it, waiting to be swept — so there is nothing to
   * create and the balance poll should start against this address immediately.
   */
  existingContractAddress?: string | null;
  /**
   * The other stablecoins the payment could have been sent in by mistake (USDT to a USDC payment).
   * Read only for the log, and only when the token asked for is short at a moment that matters:
   * the buyer back from buying, the "I have paid" run, and the last check of a run.
   */
  otherTokens?: ReadonlyArray<{ address: string; symbol: string }>;
}

interface UseQrPaymentResult {
  qrContractAddress: string | null;
  qrPaymentDetected: boolean;
  qrActivationStatus: QrActivationStatus;
  isCreatingContract: boolean;
  /**
   * False until the first balance read for the current escrow has resolved.
   *
   * Callers should hold the panel back until this is true: an escrow that was
   * already funded sweeps itself the moment that read lands, so rendering
   * beforehand shows a payment screen for a payment that is about to complete
   * on its own.
   */
  hasCheckedBalance: boolean;
  /** Resolves the escrow address and also returns it, for callers that need to
   *  act on it immediately rather than wait for the state update. */
  createContract: () => Promise<string | undefined>;
  /** The "I have paid" button: checks now, and if nothing has arrived yet, polls every 20s
   *  for two minutes. */
  checkAndActivate: () => Promise<void>;
  /** Looks at the payment's address now and says how much is there (null if it cannot be read). */
  lookNow: () => Promise<number | null>;
  buildEip681Uri: () => string;
}

export function useQrPayment(params: UseQrPaymentParams): UseQrPaymentResult {
  const {
    authenticatedFetch,
    getTokenBalance,
    selectedTokenAddress,
    chainId,
    requiredAmount,
    requiredAmountMicro,
    createContract: createContractImpl,
    onActivated,
    activation,
    existingContractAddress = null,
    otherTokens,
  } = params;

  const [qrContractAddress, setQrContractAddress] = useState<string | null>(existingContractAddress);

  const [qrPaymentDetected, setQrPaymentDetected] = useState(false);
  const [qrActivationStatus, setQrActivationStatus] = useState<QrActivationStatus>('idle');

  /*
   * The address arrives with the contract fetch, which resolves after mount.
   *
   * ⚠️ AND IT CAN CHANGE, WHICH MUST REPLACE WHAT IS SHOWN. /pay prepares a new escrow when the
   *    terms change; keeping the first address meant the QR and copy button offered an escrow
   *    the page had moved on from, while "I have paid" checked the new one — so a buyer paid
   *    an address the page was no longer looking at. A changed address starts detection again.
   */
  const lastExistingRef = useRef<string | null>(null);
  useEffect(() => {
    if (!existingContractAddress) return;
    const previous = lastExistingRef.current;
    lastExistingRef.current = existingContractAddress;
    if (previous && previous.toLowerCase() !== existingContractAddress.toLowerCase()) {
      setQrContractAddress(existingContractAddress);
      setQrPaymentDetected(false);
      setQrActivationStatus('idle');
      autoActivatedRef.current = false;
      return;
    }
    setQrContractAddress((current) => current ?? existingContractAddress);
  }, [existingContractAddress]);
  const [hasCheckedBalance, setHasCheckedBalance] = useState(false);
  const [isCreatingContract, setIsCreatingContract] = useState(false);
  const [pollRun, setPollRun] = useState<PollRun>({ schedule: INITIAL_POLL_SCHEDULE, pollFirst: true });
  /** Stops this hook's watch, when it is the one running (lib/balanceWatch). */
  const stopWatchRef = useRef<() => void>(() => undefined);

  // getTokenBalance comes from useSimpleEthers, which returns a fresh object
  // each render. Held in a ref so activate below does not have to take
  // it as a dependency and change identity every render.
  const getTokenBalanceRef = useRef(getTokenBalance);
  useEffect(() => {
    getTokenBalanceRef.current = getTokenBalance;
  });

  const otherTokensRef = useRef(otherTokens);
  otherTokensRef.current = otherTokens;
  /**
   * What else is at the address, for the address-polled line: "; also holds 10.00 USDT", or
   * nothing. Only for the log: a token that cannot be read is left out, and nothing waits on it
   * failing.
   */
  const alsoHolds = useCallback(async (address: string): Promise<string> => {
    const others = otherTokensRef.current ?? [];
    const read = await Promise.all(
      others.map(async ({ address: token, symbol }) => {
        try {
          const held = parseFloat(await getTokenBalanceRef.current(address, token));
          return Number.isFinite(held) && held >= 0.005 ? `${held.toFixed(2)} ${symbol}` : null;
        } catch {
          return null;
        }
      })
    );
    const holds = read.filter((entry): entry is string => entry !== null);
    return holds.length ? `; also holds ${holds.join(', ')}` : '';
  }, []);

  // Same treatment, same reason: callers pass this as an object literal, so a fresh identity
  // every render would make activate unstable.
  const activationRef = useRef(activation);

  // Held in a ref for the same reason as getTokenBalance: naming it as a
  // dependency of the polling effect would rebuild the interval every render.
  const activateRef = useRef<() => Promise<boolean>>(async () => false);

  // Fires the sweep at most once per mounted verification, so a poll that keeps
  // seeing the same funded balance does not resubmit while the first is in flight.
  const autoActivatedRef = useRef(false);
  useEffect(() => {
    activationRef.current = activation;
  });

  /** How the last activation attempt ended, for the funding log ("I have paid" pressed). */
  const outcomeRef = useRef<'not-funded' | 'refunded' | 'activated' | 'not-activated' | 'failed'>('not-funded');

  /** Resolves true once the backend has activated the escrow. */
  const activate = useCallback(async (): Promise<boolean> => {
    if (!qrContractAddress || (!authenticatedFetch && !activationRef.current.run)) return false;
    outcomeRef.current = 'failed';

    setQrActivationStatus('checking');

    try {
      // The activation endpoint is NOT a read. chainservice signs and submits an on-chain
      // call — the escrow's deploy-and-activate, fund() on an OfferVault — and both revert
      // with InsufficientDirectPayment when the money has not arrived, burning gas on the
      // reverting transaction (gas estimation fails, but chainservice falls back to a
      // configured limit and sends anyway). balanceOf is free, so confirm the money is
      // actually there first. This gate is the reason both flows share this hook.
      const funded = await (async () => {
        if (!selectedTokenAddress || requiredAmount <= 0) return false;
        try {
          const balance = await getTokenBalanceRef.current(qrContractAddress, selectedTokenAddress);
          return parseFloat(balance) >= requiredAmount;
        } catch (error) {
          // An unreadable balance is not permission to spend gas on a guess.
          console.error('useQrPayment: balance read before activation failed:', error);
          return false;
        }
      })();

      if (!funded) {
        outcomeRef.current = 'not-funded';
        setQrActivationStatus('waiting');
        return false;
      }

      const target = activationRef.current;
      let refunded = false;
      const activated = target.run
        ? await target.run(qrContractAddress)
        : await (async () => {
            const body = await (
              await authenticatedFetch!(target.endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(target.buildBody?.(qrContractAddress) ?? {}),
              })
            ).json();
            // Paid after the payout date: the escrow refuses to start, so the backend returned
            // the money to the buyer instead. Not "not yet": nothing will ever activate here.
            refunded = body?.refunded === true;
            return body?.success === true;
          })();

      if (refunded) {
        outcomeRef.current = 'refunded';
        setQrActivationStatus('refunded');
        stopWatchRef.current();
        return false;
      }

      if (activated) {
        outcomeRef.current = 'activated';
        setQrActivationStatus('success');
        stopWatchRef.current();
        onActivated(qrContractAddress);
        return true;
      }
      outcomeRef.current = 'not-activated';
      setQrActivationStatus('waiting');
      return false;
    } catch (error) {
      console.error(`useQrPayment: ${activationRef.current.endpoint} failed:`, error);
      setQrActivationStatus('waiting');
      return false;
    }
  }, [qrContractAddress, authenticatedFetch, selectedTokenAddress, requiredAmount, onActivated]);

  // Keep the ref pointing at the current closure without making the polling
  // effect depend on it.
  useEffect(() => {
    activateRef.current = activate;
  }, [activate]);

  // A fresh object every press, so pressing again restarts the two minutes.
  const checkAndActivate = useCallback(async () => {
    const done = await activate();
    // The buyer saying they have paid, and what the payment's address showed when looked at.
    void reportFundingEvent('paid-pressed', {
      wallet: qrContractAddress ?? undefined,
      amount: String(requiredAmount),
      route: 'payment',
      detail: outcomeRef.current,
    });
    if (done) return;
    setPollRun({ schedule: AFTER_PRESS_POLL_SCHEDULE, pollFirst: false });
  }, [activate, qrContractAddress, requiredAmount]);

  // Returns the resolved escrow address as well as storing it, so a caller that
  // needs to act on it immediately — signing a transfer to it from the
  // connected wallet — does not have to wait for the state round-trip.
  const createContract = useCallback(async (): Promise<string | undefined> => {
    setIsCreatingContract(true);
    try {
      const resolved = await createContractImpl();
      if (resolved) {
        setQrContractAddress(resolved);
      }
      return resolved;
    } finally {
      setIsCreatingContract(false);
    }
  }, [createContractImpl]);

  // Hold the panel back until the first read for this escrow lands. Its own effect, so that a
  // button press restarting the poll below does not put the spinner back.
  useEffect(() => {
    setHasCheckedBalance(false);
  }, [qrContractAddress, selectedTokenAddress, requiredAmount]);

  /*
   * Balance polling, on the current run's schedule (INITIAL_POLL_SCHEDULE, or
   * AFTER_PRESS_POLL_SCHEDULE once "I have paid" has found nothing), then stop.
   *
   * ⚠️ THE ACTIVATION STATUS IS NOT A DEPENDENCY, only whether it has succeeded. Every status
   *    change used to restart this effect, and each restart reset hasCheckedBalance — which the
   *    panel reads as "hide everything behind a spinner". A hidden 4-minute countdown then
   *    re-fired checkAndActivate on every tick once it reached zero (each status change rebuilt
   *    it at 0), so after four minutes the QR code and the spinner swapped places every second
   *    for as long as the page was open. The countdown is gone: this poll already sweeps the
   *    moment the money lands, which is all the countdown was ever for.
   */
  const isActivated = qrActivationStatus === 'success';
  // Returned to the buyer: final, so the poll stops as it does once activated.
  const isRefunded = qrActivationStatus === 'refunded';
  useEffect(() => {
    if (!qrContractAddress || !selectedTokenAddress || isActivated || isRefunded) return;

    const startedAt = Date.now();
    // Each look at the payment's address, and what it found, goes to the log (address-polled):
    // a buyer who bought straight into the payment and is still waiting shows up there.
    let checks = 0;
    const when = pollRun.schedule === AFTER_PRESS_POLL_SCHEDULE ? 'after "I have paid"' : 'since opening';

    /** One look at the address: 'done' once the amount is there, which ends the watch. */
    const pollBalance = async (): Promise<'done' | 'again'> => {
      checks += 1;
      let found = 'read failed';
      let arrived = false;
      try {
        const balance = await getTokenBalance(qrContractAddress, selectedTokenAddress);
        const balanceNum = parseFloat(balance);
        arrived = balanceNum >= requiredAmount && requiredAmount > 0;
        found = `${balanceNum.toFixed(2)} of ${requiredAmount.toFixed(2)}, ${arrived ? 'arrived' : 'short'}`;
        // Sent in the wrong stablecoin? Looked at after "I have paid" and on a run's last check.
        if (!arrived && (pollRun.schedule === AFTER_PRESS_POLL_SCHEDULE || nextPollDelay(pollRun.schedule, Date.now() - startedAt) === null)) {
          found += await alsoHolds(qrContractAddress);
        }

        if (arrived) {
          console.log('useQrPayment: QR payment detected! Balance:', balance);
          setQrPaymentDetected(true);

          // The money is already in the escrow, so the only step left is the
          // sweep. Run it rather than asking the payer to confirm something the
          // chain has already told us — this is the case where someone arrives
          // at a contract funded on an earlier visit and would otherwise have to
          // press a button to claim funds they had already sent.
          //
          // activate re-reads the balance before spending any gas, so
          // there is no risk in calling it on the strength of this poll.
          if (!autoActivatedRef.current) {
            autoActivatedRef.current = true;
            void activateRef.current();
          }
        }
      } catch (error) {
        console.error('useQrPayment: Failed to poll contract balance:', error);
      } finally {
        // Resolved either way: an unreadable balance must not hold the panel
        // back forever, it just means we cannot skip it.
        setHasCheckedBalance(true);
        const last = nextPollDelay(pollRun.schedule, Date.now() - startedAt) === null && !found.endsWith('arrived');
        void reportFundingEvent('address-polled', {
          wallet: qrContractAddress,
          amount: String(requiredAmount),
          route: 'payment',
          detail: `check ${checks}, ${Math.round((Date.now() - startedAt) / 1000)}s ${when}: ${found}${last ? ', last check: waiting for "I have paid"' : ''}`,
        });
      }
      // The money is there: nothing more to look for (lib/balanceWatch).
      return arrived ? 'done' : 'again';
    };

    // Read from the page's one polling timer (lib/balanceWatch), beside the wallet's own watch.
    const stop = startWatch({ name: 'payment', schedule: pollRun.schedule, readFirst: pollRun.pollFirst, read: pollBalance });
    stopWatchRef.current = stop;
    return stop;
    // NOTE: getTokenBalance is intentionally NOT a dependency. useSimpleEthers
    // returns a fresh object each render, so including it re-creates the
    // polling interval (and immediately re-polls) on every render — a loop.
    // The primitive deps capture every input that should restart polling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrContractAddress, selectedTokenAddress, requiredAmount, isActivated, isRefunded, pollRun]);

  /**
   * Look at the payment's address now, and say what is there: for a buyer just back from buying
   * straight into it (useFundingTrouble), whose answer decides what the page says to them.
   * Money that has arrived is settled, as the poll would; otherwise the poll starts over, since
   * someone just back from a purchase is exactly who it is for. Null when it cannot be read.
   */
  const lookNow = useCallback(async (): Promise<number | null> => {
    if (!qrContractAddress || !selectedTokenAddress) return null;
    try {
      const held = parseFloat(await getTokenBalanceRef.current(qrContractAddress, selectedTokenAddress));
      if (!Number.isFinite(held)) return null;
      const arrived = held >= requiredAmount && requiredAmount > 0;
      const also = arrived ? '' : await alsoHolds(qrContractAddress);
      void reportFundingEvent('address-polled', {
        wallet: qrContractAddress,
        amount: String(requiredAmount),
        route: 'payment',
        detail: `on the buyer's return: ${held.toFixed(2)} of ${requiredAmount.toFixed(2)}, ${arrived ? 'arrived' : 'short'}${also}`,
      });
      if (arrived) {
        setQrPaymentDetected(true);
        if (!autoActivatedRef.current) {
          autoActivatedRef.current = true;
          void activateRef.current();
        }
      } else {
        setPollRun({ schedule: INITIAL_POLL_SCHEDULE, pollFirst: false });
      }
      return held;
    } catch {
      return null;
    }
  }, [qrContractAddress, selectedTokenAddress, requiredAmount, alsoHolds]);

  const buildEip681Uri = useCallback((): string => {
    if (!qrContractAddress || !selectedTokenAddress || chainId === undefined) return '';
    return `ethereum:${selectedTokenAddress}@${chainId}/transfer?address=${qrContractAddress}&uint256=${requiredAmountMicro}`;
  }, [qrContractAddress, selectedTokenAddress, chainId, requiredAmountMicro]);

  return {
    qrContractAddress,
    qrPaymentDetected,
    qrActivationStatus,
    isCreatingContract,
    hasCheckedBalance,
    createContract,
    checkAndActivate,
    lookNow,
    buildEip681Uri,
  };
}
