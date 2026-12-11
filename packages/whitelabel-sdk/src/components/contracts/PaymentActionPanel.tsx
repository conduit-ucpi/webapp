import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import SteadyHeight from '@/components/ui/SteadyHeight';
import ExchangeDirectory from '@/components/funding/ExchangeDirectory';
import WalletAddressBox from '@/components/funding/WalletAddressBox';
import FundingTrouble from '@/components/funding/FundingTrouble';
import { openCoinbaseOnramp } from '@/lib/coinbaseOnramp';
import { linkDelivers, linkOnrampUrl } from '@/lib/stripeLinkOnramp';
import { KRAKEN_MINIMUM_USD, krakenDelivers, krakenRampUrl } from '@/lib/krakenRamp';
import { canBuyToken } from '@/utils/buyableToken';
import { detectUserCurrency } from '@/utils/currencyDetection';
import { convertibleFrom, purchaseAmountFor } from '@/lib/stablecoinSwap';
import { useConfig } from '@/components/auth/ConfigProvider';
import { reportFundingEvent, type FundingRoute } from '@/lib/reportFundingEvent';
import { startWatch } from '@/lib/balanceWatch';
import { reportOnrampStatus } from '@/lib/reportOnrampStatus';
import { useOnrampMinimum } from '@/hooks/useOnrampMinimum';
import { useCoinbaseAvailability } from '@/hooks/useCoinbaseAvailability';
import { useLinkAvailability } from '@/hooks/useLinkAvailability';
import { useWalletFunding } from '@/hooks/useWalletFunding';
import { useT } from '../../i18n';
import ZipchatBuyQuestions from './ZipchatBuyQuestions';

/**
 * Paying with the other stablecoin in the wallet: the shortfall is converted, then paid as usual
 * (lib/stablecoinSwap). The page works this out; the panel only shows it.
 */
export interface PaymentConversion {
  fromSymbol: string;
  fromTokenAddress: string;
  fromTokenDecimals: number;
  fromBalance: number;
  /** What converting the shortfall costs right now, in fromSymbol; null while not known. */
  cost: number | null;
  /** ready: the wallet holds enough to convert. short: it does not. unavailable: no usable quote. */
  status: 'quoting' | 'ready' | 'short' | 'unavailable';
}

interface PaymentActionPanelProps {
  /** Formatted for display, e.g. "1.0000 USDC". */
  amountLabel: string;
  amountInTokens: number;
  balanceFloat: number;
  tokenSymbol: string;
  tokenAddress: string;
  tokenDecimals: number;
  chainId?: number;
  /** The connected wallet — embedded or external; both behave the same here. */
  walletAddress: string;
  networkName: string;
  isLoadingBalance: boolean;
  hasInsufficientBalance: boolean;
  isSameAddress: boolean;
  isPaymentInProgress: boolean;
  /**
   * The page is still doing the work that used to happen on the click — deriving the escrow
   * address, recording it, warming the gas estimate and topping the wallet up if it is short.
   *
   * ⚠️ DISABLED RATHER THAN SLOW. All of it finishes on its own in a moment, and a button that
   *    works but then stalls for several seconds is a worse experience than one that is
   *    briefly unavailable and then instant. Clicking early is not broken — the sequence does
   *    the work inline — it is just the wait we went to some trouble to remove.
   */
  isPreparing?: boolean;
  loadingMessage?: string;
  onPay: () => void;
  /** Switches to the direct-to-contract route (link + QR). */
  onPayFromExternalWallet: () => void;
  /** Where Coinbase should return the user; see FundingOptions. */
  addFundsReturnPath?: string;
  /**
   * Resolves (creating if needed) the contract address this payment funds. Present only where
   * paying straight into it makes sense; without it paying by card straight to the payment is
   * not offered.
   */
  resolveEscrowAddress?: () => Promise<string | null>;
  /**
   * The same address, when it is already known. Kraken and Link are given it on the clipboard, and
   * that has to happen during the click, before their tab opens: see copyForProvider.
   */
  escrowAddress?: string;
  /**
   * Re-reads the wallet's balance. Asked for when a funding route reports the money sent, when
   * the buyer comes back to this tab from a provider's, and when they press the button for it.
   * Without it the Pay button cannot light up after funds are added, short of a reload.
   */
  onRefreshBalance?: () => void;
  /**
   * Reads, now, how much of the token is where a purchase delivers: this wallet ('wallet') or the
   * payment's own address ('payment'). Null when it cannot be read. With it, a buyer back from
   * buying is only asked how it went when the money is not there (hooks/useFundingTrouble).
   */
  readHeld?: (route: FundingRoute) => Promise<number | null>;
  /** A seller's preview: everything is off, and the preview says so, so no reasons are given. */
  preview?: boolean;
  /** Present when the wallet's other stablecoin could pay this; see PaymentConversion. */
  conversion?: PaymentConversion;
  /**
   * The payment's contract address, its QR and "I have paid": where money sent straight to the
   * payment is checked for and settled. Absent when the payment cannot be paid from elsewhere
   * (PaymentOptions).
   */
  elsewherePanel?: ReactNode;
  /**
   * The same address and "I have paid" without the code to scan, shown after a card purchase sent
   * there: that buyer scans and sends nothing. Falls back to `elsewherePanel`.
   */
  paidCheckPanel?: ReactNode;
  /**
   * The same address with its code and what to send, WITHOUT "I have paid": step 1 of sending,
   * where pressing it comes next, in step 2. Falls back to `elsewherePanel`.
   */
  sendPanel?: ReactNode;
  /**
   * Show Zipchat's suggested questions under "Card or bank" while the wallet is short: the buyer
   * has to buy stablecoins to pay, and is the one most likely to have questions. /contract-pay.
   */
  buyQuestions?: boolean;
}

/**
 * One way of paying by card or bank. Each company is listed ONCE, and where its purchase is
 * delivered is chosen for the buyer, not by them.
 */
/** How each company's option is named in the funding log. */
const LOGGED_NAME: Record<CardRow['id'], string> = { card: 'Privy', coinbase: 'Coinbase', kraken: 'Kraken', link: 'Link' };

interface CardRow {
  id: 'card' | 'coinbase' | 'kraken' | 'link';
  name: string;
  /** The one line under its name: what it takes, what it needs, and what to do over there. */
  fact: string;
  /**
   * payment: delivered to the payment's contract address; the page sees it arrive and settles.
   * wallet: delivered to the connected wallet; the buyer then presses Pay.
   */
  route: 'payment' | 'wallet';
  /** Known not to complete for some buyers (said in `fact`). Still offered, after those with no warning. */
  caution?: boolean;
  /** Why it cannot take this payment at all; absent when it can. */
  unavailable?: string;
  /** "Not in this country?", under one ruled out by the country we see. */
  overrule?: { label: string; onClick: () => void };
  busy?: boolean;
  onChoose: () => void;
}

/**
 * The connected wallet and how to pay from here. Two cases, and the screen is one or the other.
 *
 * 1. THE WALLET CAN PAY. One button. Pressing it has the wallet sign a transfer into the
 *    payment's contract address, and the screen says so.
 *
 * 2. IT CANNOT. The screen asks "How do you want to pay?" and gives two answers (2026-11-23,
 *    replacing three sections that listed Coinbase, Kraken and Link twice each and left the buyer
 *    to work out the difference):
 *
 *    a. Card or bank, for someone with no crypto. One row per company. Where each delivers is
 *       decided here: straight to the payment where the company can (nothing passes through this
 *       wallet and nothing is signed), and into this wallet where it cannot (under its minimum,
 *       or the wallet provider's own card window, which only funds the wallet), after which the
 *       buyer presses Pay. Once one is opened, what to do on coming back is shown beneath.
 *    b. Crypto I already have. The contract address, its QR code and "I have paid"; and, more
 *       quietly, this wallet's address for someone who would sooner top it up and pay from it.
 *
 * ⚠️ EVERYTHING THAT IS A WAY OF BUYING IS UNDER (a), AND NOTHING THAT IS ONE IS UNDER (b). The
 *    answer "Crypto I already have" is for someone who has it. A buyer who does not must never
 *    have to choose it to find where to get some.
 *
 * ⚠️ TWO ADDRESSES, NEVER ON SCREEN TOGETHER UNLABELLED. Money at the contract address is this
 *    payment. Money in the wallet is the buyer's until they press Pay. Each is shown only under
 *    the route that uses it, with the network.
 *
 * A token nobody sells for card or bank here (USDT on Base) is paid for by buying the one that
 * converts into it (USDC) into the wallet: one button then swaps and pays.
 *
 * Whichever route is taken, the signed-in wallet remains the contract's buyer,
 * so dispute rights and refunds are unaffected and no further sign-in is needed.
 */
/** How often, and how many times, the wallet's balance is read once a purchase into it is under way: half an hour. */
const PROCESSING_POLL_MS = 30_000;
const PROCESSING_POLL_LIMIT = 60;
/** The wallet's poll, as one phase of the page's single balance watcher (lib/balanceWatch). */
const WALLET_POLL_SCHEDULE = [{ untilMs: PROCESSING_POLL_MS * PROCESSING_POLL_LIMIT, everyMs: PROCESSING_POLL_MS }];
/** Where Link is listed, counting from 0, for a visitor known to be outside the United States: third. */
const LINK_PLACE_OUTSIDE_US = 2;
/** The waiting timer stops when the page stops checking. */
const WAITING_LIMIT_MS = PROCESSING_POLL_MS * PROCESSING_POLL_LIMIT;
/** A length of time as minutes and seconds: 3:42. */
const clock = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export default function PaymentActionPanel({
  amountLabel,
  amountInTokens,
  balanceFloat,
  tokenSymbol,
  tokenAddress,
  tokenDecimals,
  chainId,
  walletAddress,
  networkName,
  isLoadingBalance,
  hasInsufficientBalance,
  isSameAddress,
  isPaymentInProgress,
  isPreparing = false,
  loadingMessage,
  onPay,
  onPayFromExternalWallet,
  addFundsReturnPath,
  resolveEscrowAddress,
  escrowAddress: knownEscrowAddress,
  onRefreshBalance,
  readHeld,
  preview = false,
  conversion,
  elsewherePanel,
  paidCheckPanel,
  sendPanel,
  buyQuestions = false,
}: PaymentActionPanelProps) {
  const t = useT();
  const { config } = useConfig();
  // No project id, no Coinbase.
  const showCoinbasePay = !!config?.coinbaseProjectId;
  const [copied, setCopied] = useState(false);

  const shortfall = Math.max(amountInTokens - balanceFloat, 0);

  // The exchange refuses less than its minimum. Into the contract that rules the route out, since
  // the escrow takes the exact amount; into the wallet they buy the minimum and pay from it.
  // No onramp delivers this token (utils/buyableToken): paying by card is greyed out, and that
  // reason replaces the exchange's own, which say nothing to a buyer it cannot serve at all.
  const buyable = canBuyToken(tokenSymbol);
  // A token nobody sells is funded by buying the one that converts into it. What is bought is
  // what the conversion costs, plus a margin, less what the wallet already holds of it.
  const converting = !!conversion && hasInsufficientBalance;
  const viaConversion = !buyable && !!conversion && canBuyToken(conversion.fromSymbol);
  const fundingSymbol = viaConversion ? conversion.fromSymbol : tokenSymbol;
  const fundingShortfall = viaConversion
    ? Math.max(purchaseAmountFor(conversion.cost ?? shortfall) - conversion.fromBalance, 0)
    : shortfall;
  const minimum = useOnrampMinimum(fundingSymbol, showCoinbasePay);
  const minimumLabel = minimum ? `${minimum.amount} ${minimum.currency}` : '';
  const coinbase = useCoinbaseAvailability(showCoinbasePay);
  // Coinbase's minimum says nothing to a buyer it cannot serve.
  const belowMinimumForWallet =
    (buyable || viaConversion) && !!minimum && !coinbase.unavailable && fundingShortfall > 0 && fundingShortfall < minimum.inTokens;
  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : '';

  // The address is truncated for layout, so offer the full value — it is what
  // someone would paste into a block explorer or another wallet.
  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the truncated address stays on screen.
    }
  };

  // Balance gates both wallet-dependent actions, in opposite directions.
  const canConvertAndPay = converting && conversion.status === 'ready';
  // A step completing moves the buyer on: whatever they had opened to look at gives way to it.
  useEffect(() => {
    setFlowView(null);
  }, [canConvertAndPay]);
  const canPayFromThisWallet =
    (!hasInsufficientBalance || canConvertAndPay) && !isSameAddress && !isLoadingBalance && !isPreparing;
  // Rounded up, so the figure on the button is never less than what leaves the wallet.
  // (Less a hair first: 20.01 * 100 is 2001.0000000000002 in floating point, and must not become 20.02.)
  const upToCent = (value: number) => (Math.ceil(value * 100 - 1e-7) / 100).toFixed(2);
  const costLabel = conversion?.cost != null ? upToCent(conversion.cost) : '';
  const cannotBuyReason = t('addFunds.cannotBuyToken', { token: tokenSymbol });

  const coinbaseUnavailableReason = t('paymentActionPanel.whyNoCoinbase', { country: coinbase.countryName ?? '' });


  const actionButton = 'w-full rounded-lg justify-center';
  const twoLineButton = `${actionButton} h-auto flex-col gap-1 py-3 text-center`;
  const secondLine = 'text-xs font-normal leading-snug text-secondary-500 dark:text-secondary-400';
  // py-2: a line of underlined text is 20px high, and a thumb needs about twice that to hit it.
  const quietLink = 'py-2 text-sm underline text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-white disabled:opacity-50 disabled:no-underline';

  const belowMinimumForContract = !!minimum && amountInTokens < minimum.inTokens;
  // Into the contract address: only what a provider has been seen to deliver, and never below
  // its minimum, since that address takes the exact amount.
  const krakenCanDeliver = krakenDelivers(tokenSymbol, chainId);
  const belowKrakenMinimum = amountInTokens < KRAKEN_MINIMUM_USD;
  const linkCanDeliver = linkDelivers(tokenSymbol, chainId);

  /** Which answer to "How do you want to pay?" is open. Null until chosen, when the default shows. */
  type Choice = 'card' | 'crypto';
  const [chosen, setChosen] = useState<Choice | null>(null);
  /** Which step of the three-step flow the buyer has opened to look at; null shows the one they are on. */
  const [flowView, setFlowView] = useState<1 | 2 | 3 | null>(null);
  /** The same, for the two flows of a token that can be bought: buying it, and sending it. */
  const [buyView, setBuyView] = useState<1 | 2 | 3 | null>(null);
  const [sendView, setSendView] = useState<1 | 2 | 3 | null>(null);
  /**
   * For a token paid by converting another: which of the two the buyer says they hold. 'asked' is
   * the token of the request, sent to the payment; 'other' is the one that converts, sent to this
   * wallet and then converted and paid.
   */
  const [holds, setHolds] = useState<'asked' | 'other'>('asked');
  /** A company has been opened: what to do on coming back is now the next thing on screen. */
  const [started, setStarted] = useState<{ id: CardRow['id']; route: CardRow['route'] } | null>(null);
  /**
   * The last way of buying the buyer opened, by the name it is logged under: what a rise in the
   * balance is put down to (wallet-funded). Only what the page saw opened; the buyer may have
   * bought somewhere else entirely.
   */
  const lastOpened = useRef<string | null>(null);
  /** The balance last read in full, to see it rise. Null until the first read. */
  const settledBalance = useRef<number | null>(null);
  useEffect(() => {
    if (preview || isLoadingBalance) return;
    const before = settledBalance.current;
    settledBalance.current = balanceFloat;
    if (before === null || balanceFloat - before < 0.005) return;
    void reportFundingEvent('wallet-funded', {
      wallet: walletAddress,
      amount: (balanceFloat - before).toFixed(2),
      provider: lastOpened.current ?? undefined,
      detail: `balance ${before.toFixed(2)} -> ${balanceFloat.toFixed(2)} ${tokenSymbol}, needs ${amountInTokens.toFixed(2)}`,
    });
  }, [preview, isLoadingBalance, balanceFloat, walletAddress, tokenSymbol, amountInTokens]);
  /** Which company a purchase straight to the payment was started with, for cardSent. */
  const cardSent = (id: CardRow['id'] = 'coinbase') => {
    setStarted({ id, route: 'payment' });
    // On to step 2, whatever step the buyer had opened to look at.
    setBuyView(null);
    setChosen('card');
    onPayFromExternalWallet();
  };
  const [cbPayLoading, setCbPayLoading] = useState(false);
  const [cbPayError, setCbPayError] = useState<string | null>(null);

  /**
   * Buy the stablecoin and have Coinbase send it straight to the escrow.
   *
   * Labelled for what the payer does, not for who processes it. Beside "Pay from
   * external wallet" the pair explains itself: someone holding no crypto can see
   * at a glance which one is theirs. Coinbase is the processor and appears when
   * the window opens — leading with its name signals "this needs crypto", which
   * is the fear this route exists to remove.
   *
   * Distinct from "Add from Coinbase", which tops up the user's own wallet by
   * the shortfall: this funds the contract with the whole amount, because the
   * payer's wallet balance is not part of the journey at all. The escrow takes
   * a plain transfer, which the "I have paid" panel then sweeps in — the same
   * settlement the QR route uses.
   */
  const handlePayWithCoinbase = async () => {
    if (!resolveEscrowAddress) return;
    setCbPayError(null);
    setCbPayLoading(true);
    try {
      // The escrow has to exist before Coinbase can send to it.
      const escrowAddress = await resolveEscrowAddress();
      if (!escrowAddress) throw new Error(t('paymentActionPanel.couldNotPrepare'));

      const cbAmount = Math.ceil(amountInTokens * 100) / 100;
      lastOpened.current = 'Coinbase';
      walletFunding.trouble.opened({ logged: 'Coinbase', name: 'Coinbase', route: 'payment', reopen: () => void handlePayWithCoinbase() });
      await openCoinbaseOnramp({
        destinationAddress: escrowAddress,
        purpose: 'pay-by-card',
        asset: tokenSymbol,
        // The full amount owed, not a shortfall — nothing is coming from the
        // payer's wallet. Rounded up to the cent so the panel's >= balance
        // check cannot fail on dust.
        presetCryptoAmount: cbAmount,
        returnPath: addFundsReturnPath,
        // Desktop: the popup closing is the signal, not Coinbase's redirect —
        // that needs the domain allowlisted and never fires if the window is
        // closed by hand. Either way the money may have landed, so show the
        // panel that can check the balance and sweep.
        onPopupClosed: () => {
          void reportFundingEvent('coinbase-closed', { wallet: escrowAddress, amount: String(cbAmount), provider: 'Coinbase', route: 'payment' });
          void reportOnrampStatus('closed');
          cardSent('coinbase');
        },
      });
      void reportFundingEvent('coinbase-opened', { wallet: escrowAddress, amount: String(cbAmount), provider: 'Coinbase', route: 'payment' });
    } catch (e) {
      walletFunding.trouble.notOpened();
      setCbPayError(e instanceof Error ? e.message : t('addFunds.couldNotOpenCoinbase'));
    } finally {
      setCbPayLoading(false);
    }
  };
  /**
   * Puts the payment address on the clipboard for a provider that will ask for it.
   *
   * ⚠️ NEVER AWAITED. A browser writes to the clipboard only for the page in front, and the
   *    provider's tab is in front from the moment it opens. Awaited after that, the write neither
   *    succeeded nor failed (seen 2026-11-23 in Chrome): the handler stopped there and the buyer
   *    was left looking at a blank tab. So it is asked for before the tab opens when the address
   *    is already known, and otherwise tried once and left; the address is on screen either way.
   */
  const copyForProvider = (address: string) => {
    try {
      void navigator.clipboard.writeText(address).catch(() => undefined);
    } catch {
      // No clipboard here; the address is on screen in the panel a provider opens.
    }
  };

  /**
   * Buy the stablecoin on Kraken and have it sent straight to the payment address: Kraken's
   * counterpart to handlePayWithCoinbase, settled the same way, by the "I have paid" panel.
   *
   * ⚠️ THE TAB IS OPENED BEFORE THE ADDRESS IS KNOWN, AND POINTED AT KRAKEN AFTER. Resolving the
   *    address is asynchronous, and a browser only lets a click open a window while it is still
   *    handling that click: opened afterwards, it is blocked as a popup.
   */
  const handlePayWithKraken = async () => {
    if (!resolveEscrowAddress) return;
    setCbPayError(null);
    // Kraken's page drops the address we send it and asks the buyer for one after they sign in.
    if (knownEscrowAddress) copyForProvider(knownEscrowAddress);
    const tab = window.open('', '_blank');
    try {
      const escrowAddress = await resolveEscrowAddress();
      // The whole amount owed, in tokens, rounded up to the cent as the Coinbase route is.
      const url = escrowAddress
        ? krakenRampUrl({
            walletAddress: escrowAddress,
            tokenSymbol,
            chainId,
            amount: Math.ceil(amountInTokens * 100) / 100,
            fiatCurrency: detectUserCurrency(),
          })
        : null;
      if (!url) throw new Error(t('paymentActionPanel.couldNotPrepare'));
      if (escrowAddress && !knownEscrowAddress) copyForProvider(escrowAddress);
      lastOpened.current = 'Kraken';
      void reportFundingEvent('kraken-opened', { wallet: escrowAddress ?? undefined, amount: String(amountInTokens), provider: 'Kraken', route: 'payment' });
      walletFunding.trouble.opened({ logged: 'Kraken', name: 'Kraken', route: 'payment', reopen: () => void handlePayWithKraken() });
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      // Kraken has no way back here that we know of: show the address and "I have paid" now,
      // as the Coinbase route does when its window closes.
      cardSent('kraken');
    } catch (e) {
      tab?.close();
      setCbPayError(e instanceof Error ? e.message : t('paymentActionPanel.couldNotPrepare'));
    }
  };
  /**
   * Buy on Stripe's Link page and have it sent to the payment address. Link takes no address
   * from us, so it is copied for the buyer to paste there, and the panel this opens shows it.
   * The tab is opened during the click, for the reason given on handlePayWithKraken.
   */
  const handlePayWithLink = async () => {
    if (!resolveEscrowAddress) return;
    setCbPayError(null);
    if (knownEscrowAddress) copyForProvider(knownEscrowAddress);
    const tab = window.open('', '_blank');
    try {
      const escrowAddress = await resolveEscrowAddress();
      const url = escrowAddress
        ? linkOnrampUrl({ tokenSymbol, chainId, amount: Math.ceil(amountInTokens * 100) / 100 })
        : null;
      if (!escrowAddress || !url) throw new Error(t('paymentActionPanel.couldNotPrepare'));
      lastOpened.current = 'Link';
      void reportFundingEvent('link-opened', { wallet: escrowAddress, amount: String(amountInTokens), provider: 'Link', route: 'payment' });
      walletFunding.trouble.opened({ logged: 'Link', name: 'Link by Stripe', route: 'payment', reopen: () => void handlePayWithLink() });
      if (!knownEscrowAddress) copyForProvider(escrowAddress);
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      cardSent('link');
    } catch (e) {
      tab?.close();
      setCbPayError(e instanceof Error ? e.message : t('paymentActionPanel.couldNotPrepare'));
    }
  };

  // What a seller's preview shows as bought, where the token itself is not sold.
  const previewOther = preview && !buyable ? convertibleFrom(chainId, tokenSymbol) : null;

  // Paid by buying the token that converts into it: shown as three steps (see flowBlock).
  const flow = viaConversion || (preview && !!previewOther);

  // The three ways on, and whether each exists for this payment.
  const offerCard = !!resolveEscrowAddress && buyable;
  const offerElsewhere = !!elsewherePanel;
  // Topping up buys the token itself, or, for one nobody sells, the one that converts into it,
  // once a price says the wallet holds too little of that as well.
  const buysOther = viaConversion && conversion.status === 'short';
  const offerTopUp = preview ? buyable || !!previewOther : buyable || buysOther;

  /**
   * Whether the wallet is short and the ways on are shown.
   *
   * ⚠️ THEY STAY UP WHILE THE BALANCE IS RE-READ. Re-reading is what happens when the buyer comes
   *    back from a provider, and the sections vanishing and returning under them, with the one
   *    they had open closed, reads as the page breaking.
   */
  const shortNow = hasInsufficientBalance && !isSameAddress && !canConvertAndPay;
  const [wasShort, setWasShort] = useState(false);
  useEffect(() => {
    if (!isLoadingBalance) setWasShort(shortNow);
  }, [isLoadingBalance, shortNow]);
  const isShort = preview || (!isPaymentInProgress && (isLoadingBalance ? wasShort && shortNow : shortNow));
  const showWays = isShort && (offerCard || offerElsewhere || offerTopUp);
  // No greyed-out pay button above the ways on, except while a conversion is still being priced
  // or cannot be made, when that button is what says so.
  // ⚠️ ONE ROW OF STEPS ON SCREEN AT A TIME. While a token nobody sells cannot yet be converted
  //    (the price still being read, or none usable), its three steps belong under "Card or bank"
  //    with the other answer beside it, not above the question as a second row (2026-11-23).
  const showPayButton = !preview && !(showWays && (buyable ? conversion?.status !== 'quoting' : buysOther || flow));

  // The buyer has been away at a provider or an exchange: coming back is the moment to look
  // again. Not on a timer, which would spend the RPC's rate limit on a page left open.
  useEffect(() => {
    if (!showWays || preview || !onRefreshBalance) return;
    let last = 0;
    const refresh = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 5000) return;
      last = Date.now();
      onRefreshBalance();
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [showWays, preview, onRefreshBalance]);

  /** Topping the wallet up buys this: the token itself, or the one that converts into it. */
  const walletToken = previewOther ?? fundingSymbol;
  // The routes that deliver into this wallet, shared with the "add funds" list.
  /** A purchase into the wallet being watched for, and by which company; see the poll below. */
  const [watching, setWatching] = useState<{ provider: string | undefined; run: number } | null>(null);
  const thirdPartySaysSent = useCallback(() => {
    onRefreshBalance?.();
    if (!preview) setWatching((current) => ({ provider: lastOpened.current ?? 'unknown', run: (current?.run ?? 0) + 1 }));
  }, [onRefreshBalance, preview]);
  const walletFunding = useWalletFunding({
    walletAddress,
    tokenSymbol: walletToken,
    tokenAddress: viaConversion ? conversion.fromTokenAddress : previewOther ? undefined : tokenAddress,
    chainId,
    // Already the shortfall: it counts what converting the wallet's other token would cover.
    // Up to the cent, less a hair first: 20.19 - 5 is 15.190000000000001 in floating point, and
    // must not become 15.20 when each route rounds it up again.
    shortfall: Math.max(Math.ceil((preview ? amountInTokens : fundingShortfall) * 100 - 1e-7) / 100, 0),
    minimumPurchase: minimum?.inTokens,
    returnPath: addFundsReturnPath,
    // A company saying the money is sent (Privy "completed", Coinbase's window coming back)
    // proves nothing: read now, and watch until a read shows it.
    onFunded: thirdPartySaysSent,
    // Not on "not short" alone, which is also what a balance not yet read looks like.
    funded: !hasInsufficientBalance && !isLoadingBalance && balanceFloat > 0,
    troubleOff: preview,
    // What the wallet must hold is the amount, except where what is bought is converted into
    // the token that is paid: that needs a quote, so there anything arriving counts as arrived
    // and the conversion step takes it from there. The page's own reader is for the token paid,
    // so it is not used there either: the wallet is read for the token bought.
    needed: viaConversion ? undefined : amountInTokens,
    readHeld: viaConversion ? undefined : readHeld,
  });

  /*
   * ⚠️ A PURCHASE INTO THE WALLET IS WATCHED BY THE CLOCK, NOT ONLY BY THE BUYER COMING BACK.
   *    Once the buyer has opened a way of buying into this wallet (Privy, Coinbase or Kraken into
   *    the wallet, or any company in the lists; Privy once it says "processing" or "completed",
   *    since its own screen reports a cancel), the page reads the balance every 30 seconds until
   *    the wallet can pay, for half an hour at most. It is also watched from page open while it is
   *    short. What a company says (cancelled, completed) ends nothing: only a read does. It runs
   *    on the page's one polling timer (lib/balanceWatch), beside the look at the payment's address. Coming back to the tab (the refresh
   *    effect above) misses a purchase that lands after they came back, and Privy's screen sits
   *    over this one so it never changes focus at all. Opening another starts the half hour again.
   *    Purchases straight into the payment are watched by useQrPayment instead.
   *
   *    Each read is the buyer's own browser asking the public RPC in config (rpcUrl), never our
   *    server. Each one, and what it found, is logged (balance-polled), so a buyer stuck between
   *    buying and paying can be seen in the logs; a rise is also logged as wallet-funded.
   */
  const watchWallet = (provider: string | undefined) => {
    if (!preview) setWatching((current) => ({ provider, run: (current?.run ?? 0) + 1 }));
  };
  const cardProcessing = walletFunding.card.processing;
  useEffect(() => {
    if (cardProcessing && !preview) setWatching((current) => ({ provider: 'Privy', run: (current?.run ?? 0) + 1 }));
  }, [cardProcessing, preview]);
  const covered = !hasInsufficientBalance;
  /** The wallet can pay: it holds the amount, or, for a token paid by converting, enough to convert. */
  const canPayNow = flow ? canConvertAndPay : covered;
  // Able to pay, however it was seen: watching ends, or paying (which lowers the balance) would restart it.
  useEffect(() => {
    if (canPayNow) setWatching(null);
  }, [canPayNow]);
  /*
   * Watched from page open while it is short: money can arrive from anywhere, not only from a
   * company opened here. Once per visit: after paying the balance is short again, and that is not
   * a purchase to wait for.
   */
  const watchedFromOpen = useRef(false);
  const shortHere = !preview && !isSameAddress && !isLoadingBalance && !canPayNow;
  useEffect(() => {
    if (!shortHere || watchedFromOpen.current) return;
    watchedFromOpen.current = true;
    setWatching((current) => current ?? { provider: undefined, run: 1 });
  }, [shortHere]);

  /*
   * ⚠️ HOW LONG THE BUYER HAS BEEN WAITING FOR A PURCHASE INTO THE WALLET, SHOWN AS A TIMER.
   *    From when they opened a way of buying into this wallet (a company in step 1, or one from the
   *    lists) until the wallet can pay, the purchase is cancelled or fails, or half an hour has gone
   *    and the page stops checking. Opening another starts it again. On the page only: a reload
   *    loses it. Shown above step 2's "Add … more" button, and logged with what the buyer did.
   */
  const [waitingSince, setWaitingSince] = useState<number | null>(null);
  const waitingSinceRef = useRef<number | null>(null);
  waitingSinceRef.current = waitingSince;
  const startWaiting = () => {
    if (!preview) setWaitingSince(Date.now());
  };
  /**
   * The wallet's poll ran its half hour without the money arriving, and stopped. Shown in place of
   * the timer after a purchase; "check my balance" starts the poll, and the timer, again.
   */
  const [pollOver, setPollOver] = useState(false);
  const pollOverRef = useRef(false);
  pollOverRef.current = pollOver;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (waitingSince === null || pollOver) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [waitingSince, pollOver]);
  const waitedMs = waitingSince === null ? null : Math.max(now - waitingSince, 0);
  const waitingShown = waitedMs !== null && !pollOver;
  const stoppedShown = waitedMs !== null && pollOver;
  /** The timer as it reads now, for a log line: "timer 3:42", "checking stopped after 31:00", or "no timer". */
  const timerNow = () => {
    const since = waitingSinceRef.current;
    if (since === null) return 'no timer';
    return pollOverRef.current ? `checking stopped after ${clock(Date.now() - since)}` : `timer ${clock(Date.now() - since)}`;
  };
  const pollCount = useRef(0);
  const pollPending = useRef(false);
  const watchRun = watching?.run;
  // Read from the page's one polling timer (lib/balanceWatch), beside its look at the payment's
  // address. Ends only when the wallet can pay (the canPayNow effect) or its half hour is up.
  useEffect(() => {
    if (watchRun === undefined || !onRefreshBalance) return;
    pollCount.current = 0;
    setPollOver(false);
    const stop = startWatch({
      name: 'wallet',
      schedule: WALLET_POLL_SCHEDULE,
      readFirst: false,
      read: () => {
        pollCount.current += 1;
        pollPending.current = true;
        onRefreshBalance();
        // Whether it is there comes back as props; the canPayNow effect above ends the watch.
        return 'again';
      },
      // Its half hour is up: say so, and let "check my balance" start it again.
      onEnd: (why) => {
        if (why === 'schedule-over') setPollOver(true);
      },
    });
    return stop;
  }, [watchRun, onRefreshBalance]);
  const watchedProvider = watching?.provider;
  useEffect(() => {
    if (!pollPending.current || isLoadingBalance) return;
    pollPending.current = false;
    const outcome = canPayNow ? 'covered' : pollCount.current >= PROCESSING_POLL_LIMIT ? 'short, giving up' : 'short';
    void reportFundingEvent('balance-polled', {
      wallet: walletAddress,
      amount: balanceFloat.toFixed(2),
      provider: watchedProvider,
      route: 'wallet',
      detail: `check ${pollCount.current} of ${PROCESSING_POLL_LIMIT}: ${balanceFloat.toFixed(2)} ${walletToken}, needs ${amountInTokens.toFixed(2)}, ${outcome}`,
    });
  }, [isLoadingBalance, balanceFloat, canPayNow, walletAddress, walletToken, amountInTokens, watchedProvider]);

  /*
   * ⚠️ A PURCHASE THAT DID NOT GO THROUGH IS SAID, AND ANSWERED, WHICHEVER COMPANY IT WAS WITH
   *    (hooks/useFundingTrouble, drawn by <FundingTrouble> over the steps). Until 2026-11-26 a
   *    buyer who closed the card window, or whose purchase failed in it, was left on step 2 with
   *    step 1 ticked and a greyed "finish the payment" button, the error back on step 1 out of
   *    sight. Four buyers in two days stopped there and none wrote in.
   *
   *    The hook knows what went wrong; this is only what the steps do about it: a cancelled or
   *    failed card window puts the buyer back on step 1, not ticked.
   */
  const troubleKind = walletFunding.trouble.current?.kind;
  useEffect(() => {
    if (troubleKind !== 'cancelled' && troubleKind !== 'failed') return;
    setStarted((current) => (current?.id === 'card' ? null : current));
    setWaitingSince(null);
    setBuyView(null);
    setFlowView(null);
  }, [troubleKind]);

  // True only when the visitor is known to be outside the United States, and has not said otherwise.
  const linkCountry = useLinkAvailability();
  const outsideUs = linkCountry.unavailable;
  // Known to be in it. Not the opposite of outsideUs: an unknown country is neither.
  const inUs = linkCountry.inUs;

  const startWalletRoute = (id: CardRow['id'], start: () => void) => () => {
    setStarted({ id, route: 'wallet' });
    startWaiting();
    lastOpened.current = LOGGED_NAME[id];
    // Every company, Privy's card window too: what it later says (cancelled, processing,
    // completed) does not decide whether the wallet is read. Only the balance does.
    watchWallet(LOGGED_NAME[id]);
    // On to step 2 in whichever flow this is: where the purchase lands and what is pressed next.
    setBuyView(null);
    setFlowView(2);
    start();
  };
  const cents = (value: number) => (Math.ceil(value * 100 - 1e-7) / 100).toFixed(2);
  const needsAccount = (name: string) => t('paymentActionPanel.needsAccount', { name });
  const pasteNote = t('paymentActionPanel.pasteAddress');
  const minimumOf = (label: string) => t('paymentActionPanel.minimumNote', { minimum: label });
  /** A row's one line: the sentences that apply, in the order they matter. */
  const line = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

  /**
   * ⚠️ WHERE EACH COMPANY DELIVERS IS DECIDED HERE, ONCE, SO IT IS LISTED ONCE.
   *
   *    Straight to the payment where it can: the buyer comes back to a payment that finishes by
   *    itself. Into the wallet where it cannot: under the company's minimum (the contract address
   *    takes the exact amount, the wallet takes more), a token only its convertible is sold for,
   *    or the wallet provider's own card window, which funds this wallet and nothing else.
   *
   *    COINBASE BY COUNTRY: into the contract address it completes for United States accounts
   *    only, into a wallet it serves most countries. So a visitor known to be elsewhere gets the
   *    wallet route, which works for them, and everyone else the direct one with the warning. The
   *    country is the visitor's and not their account's: a US account holder abroad pays in two
   *    steps instead of one, and can say "Not in X?" to get the direct route back.
   *
   *    LINK is offered to everyone: it sells in the United States, and one we guessed wrong is
   *    not blocked.
   *
   *    A VISITOR KNOWN TO BE IN THE UNITED STATES gets Link then Coinbase first, with no word about
   *    the United States. Everyone else is warned. Link is still first where the country is
   *    unknown, and third for a visitor known to be elsewhere; Coinbase, warned about, is last.
   *    Until 2026-12-10 Americans were warned too, so the two companies that serve them were at
   *    the bottom, and until 2026-12-11 an American of unknown country still saw Link last.
   *
   * ⚠️ ONE LINE EACH, AND ONLY WHAT DECIDES THE CHOICE OR IS NEEDED OVER THERE: what it takes,
   *    whether it needs an account, where it will not work, and anything the buyer has to do on
   *    the company's own page (they cannot read this one while they are on it). Where the
   *    purchase is delivered is NOT said here: it changes nothing about which to choose, and it is
   *    said, as what to do next, in the box that opens when one is chosen. Each row had three or
   *    four lines saying all of it at once, and nobody could tell the companies apart for words.
   */
  const rows: CardRow[] = [];
  if (offerTopUp && walletFunding.card.available) {
    rows.push({
      id: 'card',
      name: t('paymentActionPanel.rowCard'),
      fact: line(
        t('paymentActionPanel.rowCardFact'),
        t('paymentActionPanel.cardCheck', { amount: cents(Math.max(fundingShortfall, minimum?.inTokens ?? 0)), token: walletToken })
      ),
      route: 'wallet',
      busy: walletFunding.card.busy,
      onChoose: startWalletRoute('card', walletFunding.card.start),
    });
  }
  {
    const direct = offerCard && krakenCanDeliver && !belowKrakenMinimum;
    const viaWallet = offerTopUp && walletFunding.kraken.delivers;
    const base = { id: 'kraken' as const, name: 'Kraken' };
    const how = line(t('paymentActionPanel.byCard'), needsAccount('Kraken'));
    if (direct) {
      rows.push({ ...base, fact: line(how, pasteNote), route: 'payment', onChoose: handlePayWithKraken });
    } else if (viaWallet) {
      rows.push({
        ...base,
        fact: line(how, fundingShortfall < KRAKEN_MINIMUM_USD && minimumOf(`${KRAKEN_MINIMUM_USD} USD`), pasteNote),
        route: 'wallet',
        onChoose: startWalletRoute('kraken', walletFunding.kraken.start),
      });
    } else if (offerCard || offerTopUp) {
      rows.push({
        ...base,
        fact: how,
        route: 'payment',
        unavailable: !krakenCanDeliver
          ? t('addFunds.krakenCannotDeliver', { token: tokenSymbol, network: networkName })
          : t('payByCardModal.krakenBelowMinimum', { minimum: KRAKEN_MINIMUM_USD }),
        onChoose: () => undefined,
      });
    }
  }
  if (showCoinbasePay && (offerCard || offerTopUp)) {
    const direct = offerCard && !belowMinimumForContract;
    const base = { id: 'coinbase' as const, name: 'Coinbase' };
    const method = t('paymentActionPanel.byCardOrBank');
    if (coinbase.unavailable) {
      rows.push({
        ...base,
        fact: method,
        route: 'wallet',
        unavailable: coinbaseUnavailableReason,
        overrule: { label: t('paymentActionPanel.notInCountry', { country: coinbase.countryName ?? '' }), onClick: coinbase.overrule },
        onChoose: () => undefined,
      });
    } else if (direct && !(outsideUs && offerTopUp)) {
      rows.push({
        ...base,
        fact: line(method, inUs ? needsAccount('Coinbase') : t('paymentActionPanel.coinbaseUsOnly')),
        route: 'payment',
        caution: !inUs,
        busy: cbPayLoading,
        onChoose: handlePayWithCoinbase,
      });
    } else if (offerTopUp) {
      rows.push({
        ...base,
        fact: line(method, needsAccount('Coinbase'), belowMinimumForWallet && minimumOf(minimumLabel)),
        route: 'wallet',
        busy: walletFunding.coinbase.busy,
        onChoose: startWalletRoute('coinbase', walletFunding.coinbase.start),
      });
    } else {
      rows.push({
        ...base,
        fact: method,
        route: 'payment',
        unavailable: t('payByCardModal.coinbaseBelowMinimum', { minimum: minimumLabel }),
        onChoose: () => undefined,
      });
    }
  }
  {
    const base = { id: 'link' as const, name: 'Link by Stripe' };
    const how = line(t('paymentActionPanel.byCard'), !inUs && t('paymentActionPanel.linkUsOnly'), pasteNote);
    if (offerCard && linkCanDeliver) {
      rows.push({ ...base, fact: how, route: 'payment', caution: !inUs, onChoose: handlePayWithLink });
    } else if (offerTopUp && walletFunding.link.delivers) {
      rows.push({ ...base, fact: how, route: 'wallet', caution: !inUs, onChoose: startWalletRoute('link', walletFunding.link.start) });
    } else if (offerCard || offerTopUp) {
      rows.push({
        ...base,
        fact: t('paymentActionPanel.byCard'),
        route: 'payment',
        unavailable: t('addFunds.linkCannotDeliver', { token: tokenSymbol, network: networkName }),
        onChoose: () => undefined,
      });
    }
  }
  /*
   * The order they are most likely to complete in. Link is first unless the visitor is known to be
   * outside the United States: a buyer there whose country could not be read was shown it last,
   * under the wallet provider's card window, and did not finish (2026-12-11). Known to be
   * elsewhere, it is third, a choice made on purpose and not a fallback. Coinbase is second for a
   * visitor known to be in the United States. The rest: nothing to warn about first.
   */
  const rank = (row: CardRow) => (inUs && row.id === 'coinbase' ? 0 : 1 + Number(!!row.caution));
  const able = rows.filter((row) => !row.unavailable);
  const ableRows = able.filter((row) => row.id !== 'link').sort((a, b) => rank(a) - rank(b));
  const linkRow = able.find((row) => row.id === 'link');
  if (linkRow) ableRows.splice(outsideUs ? LINK_PLACE_OUTSIDE_US : 0, 0, linkRow);
  const unableRows = rows.filter((row) => row.unavailable);

  // The two answers, and whether each exists for this payment.
  const hasCard = offerCard || offerTopUp || flow;
  const hasCrypto = offerElsewhere || offerTopUp;
  // Card is open to begin with: it is the answer for a buyer who holds no crypto, which is who
  // arrives here short. Choosing is a selection, not a toggle: one is always open.
  const shownChoice: Choice | null = chosen ?? (hasCard ? 'card' : hasCrypto ? 'crypto' : null);
  const choose = (choice: Choice) => {
    if (choice === shownChoice) return;
    setChosen(choice);
    // A seller looking is not a buyer choosing: nothing is recorded or started.
    if (preview) return;
    void reportFundingEvent('choice-opened', { wallet: walletAddress, provider: choice });
    if (choice !== 'crypto' || !offerElsewhere) return;
    void reportFundingEvent('other-wallet-opened', { wallet: walletAddress });
    onPayFromExternalWallet();
  };

  const tile = (selected: boolean) =>
    `flex-1 min-w-0 text-left rounded-xl border p-3 sm:p-4 transition-colors disabled:opacity-50 ${
      selected
        ? 'border-secondary-900 dark:border-white bg-secondary-50 dark:bg-secondary-700/40'
        : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-500'
    }`;
  const tileTitle = 'block font-semibold text-secondary-900 dark:text-white';
  const tileFact = 'block mt-1 text-sm text-secondary-500 dark:text-secondary-400';
  const rowBox = 'rounded-xl border border-secondary-200 dark:border-secondary-700 p-4';
  const small = 'text-xs text-secondary-500 dark:text-secondary-400';
  const onNetwork = 'rounded-md border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 p-3 text-xs font-medium text-yellow-800 dark:text-yellow-300';
  // In a seller's preview everything inside is off.
  const shown = (content: ReactNode) =>
    preview ? <fieldset disabled className="min-w-0 border-0 p-0">{content}</fieldset> : content;

  const reason = (text: string) =>
    !preview && !isLoadingBalance && !isPaymentInProgress ? (
      <p className="-mt-2 text-xs text-secondary-500 dark:text-secondary-400">{text}</p>
    ) : null;

  // The icon is 16px; its padding (cancelled by the margin) is what a thumb lands on.
  const copyButton = (
    <button
      type="button"
      onClick={handleCopyAddress}
      disabled={!walletAddress}
      aria-label={t('paymentActionPanel.copyFullWalletAddress')}
      className="p-3 -m-3 text-secondary-400 hover:text-secondary-900 dark:hover:text-white transition-colors disabled:opacity-40"
    >
      {copied ? (
        <span className="text-xs font-medium text-green-600 dark:text-green-400">{t('paymentActionPanel.copied')}</span>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75"
          />
        </svg>
      )}
    </button>
  );

  /** This wallet's address, to send to or to check against, with the way back to paying from it. */
  const walletDestination = (
    <>
      <p className="text-sm font-medium text-secondary-900 dark:text-white">
        {t('paymentActionPanel.walletOnNetwork', { network: networkName })}
      </p>
      <WalletAddressBox walletAddress={walletAddress} />
    </>
  );
  const checkBalance =
    !preview && onRefreshBalance ? (
      <button
        type="button"
        onClick={() => {
          void reportFundingEvent('balance-checked', {
            wallet: walletAddress,
            amount: String(balanceFloat),
            provider: lastOpened.current ?? undefined,
          });
          if (lastOpened.current === 'Coinbase') void reportOnrampStatus('balance-checked');
          onRefreshBalance();
          // And keep looking for another half hour: the poll may have run out (or never started).
          if (!canPayNow) watchWallet(lastOpened.current ?? undefined);
        }}
        disabled={isLoadingBalance}
        className={quietLink}
      >
        {isLoadingBalance ? t('paymentActionPanel.loading') : t('paymentActionPanel.checkBalance')}
      </button>
    ) : null;
  const thenPay = viaConversion
    ? t('paymentActionPanel.topUpThenConvert', { token: tokenSymbol, from: conversion.fromSymbol })
    : t('paymentActionPanel.topUpThen');

  /*
   * ⚠️ EVERY WAY OF PAYING THAT TAKES MORE THAN ONE ACTION IS SHOWN AS THREE STEPS IN A ROW, with
   *    the one the buyer is on opened beneath (2026-11-23). The buyer used to set off on the first
   *    action having to trust that the next would be revealed. Pressing a step opens it, whether
   *    or not it can be done yet: a later step shows exactly what it will be, with anything that
   *    cannot be pressed yet greyed, and why.
   */
  type StepNumber = 1 | 2 | 3;
  /** Which three steps are on screen: buying the token, buying one to convert, or sending crypto. */
  type FlowName = 'buy' | 'convert' | 'send';
  /** The step on screen and when it was opened, for how long the buyer spent on it (step-opened). */
  const stepShownSince = useRef<{ key: string; since: number } | null>(null);
  const openStepLogged = (flowName: FlowName, n: StepNumber, left: StepNumber, onOpen: (n: StepNumber) => void) => {
    const since = stepShownSince.current?.since;
    if (!preview) {
      void reportFundingEvent('step-opened', {
        wallet: walletAddress,
        detail: `${flowName} flow, step ${n}, left step ${left}${since === undefined ? '' : ` after ${clock(Date.now() - since)}`}`,
      });
    }
    onOpen(n);
  };
  const stepRow = (
    flowName: FlowName,
    steps: { n: StepNumber; title: string; done?: boolean }[],
    current: StepNumber,
    open: StepNumber,
    onOpen: (n: StepNumber) => void
  ) => (
    <ol className="flex items-stretch gap-2" aria-label={t('paymentActionPanel.flowLabel')}>
      {steps.map((step, index) => (
        <li key={step.n} className="flex-1 min-w-0 flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => openStepLogged(flowName, step.n, open, onOpen)}
            aria-expanded={open === step.n}
            aria-current={current === step.n ? 'step' : undefined}
            className={`flex-1 min-w-0 rounded-xl border p-3 text-left transition-colors ${
              open === step.n
                ? 'border-secondary-900 dark:border-white bg-secondary-50 dark:bg-secondary-700/40'
                : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-500'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-6 h-6 rounded-full grid place-items-center text-xs font-semibold ${
                step.done || current === step.n
                  ? 'bg-secondary-900 text-white dark:bg-white dark:text-secondary-900'
                  : 'border border-secondary-300 dark:border-secondary-600 text-secondary-700 dark:text-secondary-200'
              }`}
            >
              {step.done ? '✓' : step.n}
            </span>
            <span className="sr-only">{t('paymentActionPanel.flowStep', { n: step.n })} </span>
            <span className="mt-2 block text-sm font-semibold leading-snug text-secondary-900 dark:text-white">{step.title}</span>
          </button>
          {index < steps.length - 1 && (
            <span aria-hidden="true" className="self-center text-secondary-400">→</span>
          )}
        </li>
      ))}
    </ol>
  );
  const stepHint = 'text-sm text-secondary-700 dark:text-secondary-200';
  /** A further way of buying, under its own heading below the companies. */
  const sectionBreak = 'pt-4 border-t border-secondary-200 dark:border-secondary-700 space-y-3';
  const sectionTitle = 'text-base font-semibold text-secondary-900 dark:text-white';
  const cardProcessingNote =
    'text-sm rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-100 px-3 py-2';

  /** A company opened from the lists below: it delivers to this wallet, in a tab of its own. */
  const openedFromList = (name: string, url: string) => {
    lastOpened.current = name;
    watchWallet(name);
    startWaiting();
    walletFunding.trouble.opened({ logged: name, name, route: 'wallet', reopen: () => window.open(url, '_blank', 'noopener,noreferrer') });
  };

  /** What to do when a purchase did not go through: over the steps, whichever is open. */
  const troubled = walletFunding.trouble.current?.provider;
  const troubleBox = !covered && (
    <FundingTrouble
      trouble={walletFunding.trouble}
      walletAddress={walletAddress}
      token={walletToken}
      ways={ableRows.map((row) => ({ logged: LOGGED_NAME[row.id], name: row.name, onChoose: row.onChoose }))}
      purchasedNote={
        troubled?.route === 'payment'
          ? t('fundingTrouble.purchased.payment')
          : t('fundingTrouble.purchased.watched', { token: walletToken })
      }
      onPurchased={() => {
        if (!troubled) return;
        // On to step 2 for the company it was bought from, where that is one of the rows.
        const id = (Object.keys(LOGGED_NAME) as CardRow['id'][]).find((key) => LOGGED_NAME[key] === troubled.logged);
        if (id) setStarted({ id, route: troubled.route });
        if (troubled.route !== 'wallet') return;
        // Into the wallet: looked for by the clock from now.
        watchWallet(troubled.logged);
        onRefreshBalance?.();
      }}
    />
  );

  /** The companies to buy from, and under them the quiet links to more. */
  const cardBody = (
    <>
              {ableRows.length > 0 && <p className={small}>{t('paymentActionPanel.feesNote')}</p>}
              {shown(
                <ul className="space-y-3">
                  {ableRows.map((row) => (
                    <li key={row.id} className={rowBox}>
                      {/* On a phone the button goes under the line, full width: beside it, the line
                          was squeezed into a column four or five lines tall. */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-secondary-900 dark:text-white">{row.name}</p>
                          <p className="mt-1 text-sm text-secondary-600 dark:text-secondary-300">{row.fact}</p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={row.onChoose}
                          disabled={preview || isPaymentInProgress || row.busy}
                          aria-label={t('payByCardModal.continueWith', { name: row.name })}
                          className="rounded-lg w-full sm:w-auto justify-center"
                        >
                          {row.busy ? t('addFunds.opening') : t('paymentActionPanel.continue')}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {ableRows.length === 0 && (
                <p className="text-sm text-secondary-700 dark:text-secondary-200">{t('payByCardModal.none')}</p>
              )}
              {(cbPayError || walletFunding.error) && <p role="alert" className="text-sm text-red-600">{cbPayError || walletFunding.error}</p>}

              {unableRows.length > 0 && (
                <div className="pt-2 border-t border-secondary-200 dark:border-secondary-700">
                  <p className="text-xs font-medium text-secondary-600 dark:text-secondary-300">{t('payByCardModal.notAvailable')}</p>
                  <ul className="mt-1 space-y-1">
                    {unableRows.map((row) => (
                      <li key={row.id} className={small}>
                        {row.name}: {row.unavailable}{' '}
                        {row.overrule && (
                          <button type="button" onClick={row.overrule.onClick} className="underline hover:text-secondary-900 dark:hover:text-white">
                            {row.overrule.label}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* ⚠️ ITS OWN SECTION UNDER A HEADING, NOT ANOTHER BOX IN THE LIST. In the same box as
                  Kraken and Coinbase it read as a fifth company. It is the way on for someone none
                  of them serve: only the card services (the exchanges are the next section, for
                  someone with an exchange account), and said first, that these deliver to the
                  wallet here.
                  ⚠️ OPEN, NOT A DROPDOWN. Behind a quiet link (2026-11-25) a buyer with no crypto
                  never found these: every way of buying is on screen, spelled out. */}
              {offerTopUp && (
                <section className={sectionBreak}>
                  <h4 className={sectionTitle}>{t('paymentActionPanel.moreCardServices')}</h4>
                  <div className={`${rowBox} space-y-3`}>
                    <p className="text-sm font-medium text-secondary-900 dark:text-white">
                      {viaConversion || previewOther
                        ? t('paymentActionPanel.routeWalletConvert', { from: walletToken, token: tokenSymbol })
                        : t('paymentActionPanel.moreCardServicesLead', { token: walletToken })}
                    </p>
                    <ExchangeDirectory
                      show="card-services"
                      tokenSymbol={walletToken}
                      networkName={networkName}
                      walletAddress={walletAddress || undefined}
                      preview={preview}
                      chainId={chainId}
                      amount={fundingShortfall > 0 ? Number(cents(fundingShortfall)) : undefined}
                      onOpened={openedFromList}
                    />
                    {checkBalance}
                  </div>
                </section>
              )}
              {/* ⚠️ UNDER "CARD OR BANK", WITH THE OTHER WAYS OF BUYING. It was put under "Crypto I
                  already have" for a day (2026-11-23), which sent a buyer with no crypto to the
                  answer that says they have some in order to find where to buy it. An exchange is
                  a place to buy with a card or a bank transfer: it is this answer. */}
              {offerTopUp && (
                <section className={sectionBreak}>
                  <h4 className={sectionTitle}>{t('paymentActionPanel.exchangeYouUse', { token: walletToken })}</h4>
                  <div className={`${rowBox} space-y-3`}>
                    <p className="text-sm font-medium text-secondary-900 dark:text-white">
                      {viaConversion || previewOther
                        ? t('paymentActionPanel.routeWalletConvert', { from: walletToken, token: tokenSymbol })
                        : t('paymentActionPanel.moreCardServicesLead', { token: walletToken })}
                    </p>
                    <ExchangeDirectory
                      show="exchanges"
                      ownRegionFirst
                      tokenSymbol={walletToken}
                      networkName={networkName}
                      walletAddress={walletAddress || undefined}
                      preview={preview}
                      chainId={chainId}
                      amount={fundingShortfall > 0 ? Number(cents(fundingShortfall)) : undefined}
                      onOpened={openedFromList}
                    />
                    {checkBalance}
                  </div>
                </section>
              )}
    </>
  );

  /*
   * ⚠️ A TOKEN NOBODY SELLS (USDT) IS PAID IN TWO STEPS, AND BOTH ARE ON SCREEN FROM THE START.
   *    The buyer buys the token that converts into it, then one button converts and pays. The
   *    second step used to be a sentence until the money arrived, so the buyer set off having to
   *    trust that the next thing would be revealed (2026-11-23). Now the whole way is shown:
   *    1 buy, 2 convert and pay (the real button), 3 protected.
   *
   *    EVERY STEP CAN BE PRESSED. One that is not ready says which step to finish first, rather
   *    than sitting greyed out and silent. A wallet already holding enough lands with step 1
   *    ticked and step 2 live.
   */
  const flowFrom = conversion?.fromSymbol ?? previewOther ?? '';
  const step1Done = canConvertAndPay;
  /** Short of what converting costs, and that cost known: step 2 can say how much more to buy. */
  const convertShort = !preview && converting && conversion.status === 'short';

  /*
   * ⚠️ STEP 2'S MAIN BUTTON IS NEVER A DEAD END WHILE THE WALLET IS SHORT. It was a greyed Pay
   *    saying "Finish step 1 first" under a step 1 already ticked, and a buyer who had bought a
   *    little too little had no way on but to notice the step 1 box could be pressed (2026-12-07).
   *    Now it says what is missing, "Add 0.62 USDC more", and opens step 1 to buy it. While a
   *    purchase is on its way the line above says so, with the timer; it stays pressable then too,
   *    and the "still waiting" help above the steps warns against buying twice. Once the wallet can
   *    pay, the button is Pay. Shown, pressed and paid-after are each logged (add-more-shown,
   *    add-more-pressed, pay-ready), with the timer as it read.
   */
  const addMore = (flowName: FlowName, openStep1: () => void) => (
    <>
      {waitingShown && (
        <p className={stepHint}>{t('paymentActionPanel.waitingToArrive', { token: walletToken, elapsed: clock(waitedMs ?? 0) })}</p>
      )}
      {stoppedShown && (
        <p className={stepHint}>{t('paymentActionPanel.stoppedChecking', { token: walletToken, minutes: WAITING_LIMIT_MS / 60_000 })}</p>
      )}
      <Button
        type="button"
        size="lg"
        onClick={() => {
          void reportFundingEvent('add-more-pressed', {
            wallet: walletAddress,
            amount: cents(fundingShortfall),
            provider: lastOpened.current ?? undefined,
            route: 'wallet',
            detail: `${flowName} flow, ${timerNow()}`,
          });
          openStep1();
        }}
        disabled={isPaymentInProgress}
        className={actionButton}
      >
        {t('paymentActionPanel.addMore', { amount: cents(fundingShortfall), token: walletToken })}
      </Button>
    </>
  );
  /*
   * ⚠️ THE THREE STEPS ARE ONE ROW ACROSS THE TOP, AND ONE OF THEM IS OPENED BENEATH.
   *    First built as three boxes down the page, with the companies inside the first: that list
   *    is long, so steps 2 and 3 were below the bottom of the screen and the buyer still set off
   *    seeing only step 1 (2026-11-23).
   *
   * ⚠️ PRESSING A STEP OPENS IT, WHETHER OR NOT IT CAN BE DONE YET. The step the buyer is on is
   *    open to begin with. A later one opens to show exactly what it will be (step 2 is the real
   *    button, greyed and not pressable, with what it is waiting for), so the whole way can be
   *    looked at before any of it is done. It follows the buyer on when a step completes.
   */
  const currentStep: 1 | 2 = step1Done ? 2 : 1;
  const openStep = flowView ?? currentStep;
  // Why step 2 cannot be done yet, which is not always the purchase.
  const waitingFor =
    conversion?.status === 'quoting'
      ? t('paymentActionPanel.convertQuoting', { from: flowFrom })
      : conversion?.status === 'unavailable'
        ? t('paymentActionPanel.convertUnavailable', { from: flowFrom, token: tokenSymbol })
        : t('paymentActionPanel.flowNeedBuy', { from: flowFrom });
  const flowSteps: { n: StepNumber; title: string; done: boolean }[] = [
    { n: 1, title: t('paymentActionPanel.flowBuy', { from: flowFrom }), done: step1Done },
    { n: 2, title: t('paymentActionPanel.flowConvert'), done: false },
    { n: 3, title: t('paymentActionPanel.flowProtected'), done: false },
  ];
  const flowBlock = (
    <div className="space-y-4">
      {troubleBox}
      <p className={small}>
        {t('paymentActionPanel.flowWhy', { token: tokenSymbol, from: flowFrom, network: networkName })}
      </p>
      {stepRow('convert', flowSteps, currentStep, openStep, setFlowView)}

      {openStep === 1 &&
        (step1Done ? (
          <p className={stepHint}>
            {t('paymentActionPanel.flowHave', { amount: (conversion?.fromBalance ?? 0).toFixed(2), from: flowFrom })}
          </p>
        ) : conversion?.status === 'quoting' || conversion?.status === 'unavailable' ? (
          <p className={stepHint}>{waitingFor}</p>
        ) : (
          <div className="space-y-3">
            {/* How much is bought: what converting costs, less what the wallet already holds. */}
            {!preview && viaConversion && (
              <p className={stepHint}>
                {belowMinimumForWallet
                  ? t('paymentActionPanel.buyOtherAndPayMinimum', { minimum: minimumLabel, token: tokenSymbol })
                  : t('paymentActionPanel.buyOtherAndPayNote', { amount: upToCent(fundingShortfall), from: flowFrom, token: tokenSymbol })}
              </p>
            )}
            {cardBody}
            {checkBalance}
          </div>
        ))}

      {openStep === 2 && convertShort && (
        <div className="space-y-3">
          {/* Short of what converting costs: the button says how much more, and opens step 1 to buy it. */}
          {addMore('convert', () => setFlowView(1))}
          {/* Where the purchase has to land, to check against at the company, and the way to look again. */}
          {walletDestination}
          <p className={onNetwork}>{t('addFunds.sendOnly', { token: walletToken, network: networkName })}</p>
          {checkBalance}
        </div>
      )}

      {openStep === 2 && !convertShort && (
        <div className="space-y-3">
          {/* The real button, shown as it will be. Greyed and not pressable until step 1 is done:
              here, while the price is being checked or the conversion cannot be made. */}
          <Button
            type="button"
            size="lg"
            onClick={onPay}
            disabled={preview || !step1Done || !canPayFromThisWallet || isPaymentInProgress}
            className={twoLineButton}
          >
            {isPaymentInProgress ? (
              <span className="flex items-center justify-center">
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {loadingMessage || t('pay.processing')}
              </span>
            ) : step1Done && isPreparing ? (
              <span className="flex items-center justify-center">
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {t('pay.preparing')}
              </span>
            ) : (
              <>
                <span className="font-medium">{t('pay.payWithOther', { amount: amountLabel, from: flowFrom })}</span>
                <span className="text-xs font-normal leading-snug opacity-80">
                  {step1Done && costLabel
                    ? t('pay.payWithOtherNote', { cost: costLabel, from: flowFrom })
                    : t('paymentActionPanel.flowConvertNote', { from: flowFrom })}
                </span>
              </>
            )}
          </Button>
          {step1Done
            ? canPayFromThisWallet && !isPaymentInProgress && (
                <p className="text-xs text-center text-secondary-500 dark:text-secondary-400">{t('paymentActionPanel.signNote')}</p>
              )
            : !preview && (
                <>
                  <p role="status" className={stepHint}>{waitingFor}</p>
                  {/* Where the purchase has to land, to check against at the company, and the way to look again. */}
                  {walletDestination}
                  <p className={onNetwork}>{t('addFunds.sendOnly', { token: walletToken, network: networkName })}</p>
                  {checkBalance}
                </>
              )}
        </div>
      )}

      {openStep === 3 && <p className={stepHint}>{t('paymentActionPanel.flowNeedPay')}</p>}
    </div>
  );

  /*
   * Card or bank, for a token that can be bought: 1 buy it, 2 finish the payment, 3 protected.
   *
   * ⚠️ STEP 2 IS WHATEVER THE CHOSEN COMPANY'S ROUTE NEEDS, AND IT IS ALWAYS ONE PRESS ON THIS
   *    PAGE. Delivered to the payment: check the address and press "I have paid". Delivered to
   *    the wallet: press Pay. Which it is was decided with the company (see `rows`), so the buyer
   *    is not asked. Before a company is chosen it opens on a greyed button saying to choose one.
   *    Choosing a company moves the buyer on to it.
   */
  const buyCurrent: StepNumber = started ? 2 : 1;
  const buyOpen = buyView ?? buyCurrent;
  const greyedPayFromWallet = (
    <>
      <Button type="button" size="lg" disabled className={actionButton}>
        {t('pay.payFromThisWallet', { amount: amountLabel })}
      </Button>
      {!preview && (
        <p role="status" className={stepHint}>{t('paymentActionPanel.flowNeedBuy', { from: walletToken })}</p>
      )}
    </>
  );
  const buyFlowBlock = (
    <div className="space-y-4">
      {troubleBox}
      {stepRow(
        'buy',
        [
          // Into the payment, buying is done once the company has it. Into the wallet, only once
          // the wallet can pay, and then this row is gone: step 1 is never ticked while still short.
          { n: 1, title: t('paymentActionPanel.flowBuy', { from: walletToken }), done: started?.route === 'payment' },
          { n: 2, title: t('paymentActionPanel.flowFinish') },
          { n: 3, title: t('paymentActionPanel.flowProtected') },
        ],
        buyCurrent,
        buyOpen,
        setBuyView
      )}

      {buyOpen === 1 && <div className="space-y-3">{cardBody}</div>}

      {buyOpen === 2 && (
        <div className="space-y-3">
          {preview ? (
            <Button type="button" size="lg" disabled className={actionButton}>
              {t('paymentActionPanel.flowFinish')}
            </Button>
          ) : !started ? (
            // No company chosen yet: the button says how much is missing and opens step 1 to buy it.
            addMore('buy', () => setBuyView(1))
          ) : started.route === 'payment' ? (
            <>
              <p className={stepHint}>{t('paymentActionPanel.afterCard')}</p>
              {paidCheckPanel ?? elsewherePanel}
            </>
          ) : (
            <>
              {started.id === 'card' && walletFunding.card.processing && (
                <p role="status" className={cardProcessingNote}>{t('addFunds.cardProcessing', { token: walletToken })}</p>
              )}
              <p className={stepHint}>{thenPay}</p>
              {addMore('buy', () => setBuyView(1))}
              {walletDestination}
              <p className={onNetwork}>{t('addFunds.sendOnly', { token: walletToken, network: networkName })}</p>
              {checkBalance}
            </>
          )}
        </div>
      )}

      {buyOpen === 3 && <p className={stepHint}>{t('paymentActionPanel.flowNeedPay')}</p>}
    </div>
  );

  /*
   * Crypto I already have: 1 send it, 2 "I have paid", 3 protected.
   *
   * Step 1 is the payment's own address (code, wallet link), or more quietly this wallet's, for
   * someone who would sooner top it up. Step 2 is the button that has the page look for the money
   * and settle; it can be pressed at any time, since looking costs nothing.
   */
  const sendOpen = sendView ?? 1;
  /*
   * ⚠️ A REQUEST IN A TOKEN PAID BY CONVERTING ANOTHER (USDT, FROM USDC) CAN BE PAID WITH EITHER,
   *    AND BOTH ARE OFFERED IN PLAIN SIGHT. Someone holding USDC elsewhere sends it to this wallet
   *    and then converts and pays; that was a collapsed line under "send USDT", and a buyer with
   *    USDC and no USDT was shown nothing they could do (2026-11-23). Step 1 asks which they hold.
   */
  const eitherToken = flow;
  const sendingOther = eitherToken && holds === 'other';
  const holdOption = (selected: boolean) =>
    `flex-1 min-w-0 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
      selected
        ? 'border-secondary-900 dark:border-white bg-secondary-50 dark:bg-secondary-700/40 text-secondary-900 dark:text-white'
        : 'border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-200 hover:border-primary-500'
    }`;
  /** This wallet's address and code, to send the token that lands here. */
  const walletToSendTo = (
    <>
      {/* The seller's own wallet means nothing in a preview of their customer's screen. */}
      {!preview && (
        <>
          {walletDestination}
          <div className="flex justify-center">
            <div className="bg-white p-3 rounded-lg border border-secondary-200">
              <QRCodeSVG value={walletAddress} size={160} level="M" marginSize={4} />
            </div>
          </div>
        </>
      )}
      <p className={onNetwork}>{t('addFunds.sendOnly', { token: walletToken, network: networkName })}</p>
    </>
  );
  const sendFlowBlock = (
    <div className="space-y-4">
      {stepRow(
        'send',
        [
          {
            n: 1,
            title: eitherToken
              ? t('paymentActionPanel.flowSendEither', { token: tokenSymbol, from: flowFrom })
              : t('paymentActionPanel.flowSend', { token: tokenSymbol }),
          },
          { n: 2, title: sendingOther ? t('paymentActionPanel.flowConvert') : t('paymentActionPanel.flowConfirm') },
          { n: 3, title: t('paymentActionPanel.flowProtected') },
        ],
        1,
        sendOpen,
        setSendView
      )}

      {sendOpen === 1 && (
        <div className="space-y-3">
          {eitherToken && (
            <div role="group" aria-label={t('paymentActionPanel.holdWhich')} className="space-y-2">
              <p className="text-sm font-medium text-secondary-900 dark:text-white">{t('paymentActionPanel.holdWhich')}</p>
              <div className="flex gap-2">
                <button type="button" aria-pressed={holds === 'asked'} onClick={() => setHolds('asked')} className={holdOption(holds === 'asked')}>
                  {tokenSymbol}
                </button>
                <button type="button" aria-pressed={holds === 'other'} onClick={() => setHolds('other')} className={holdOption(holds === 'other')}>
                  {flowFrom}
                </button>
              </div>
            </div>
          )}

          {sendingOther ? (
            <>
              <p className="text-sm text-secondary-600 dark:text-secondary-300">
                {!preview && viaConversion && conversion.cost != null && fundingShortfall > 0
                  ? t('paymentActionPanel.sendOtherLead', { amount: upToCent(fundingShortfall), from: flowFrom, token: tokenSymbol })
                  : t('paymentActionPanel.sendOtherLeadAny', { from: flowFrom, token: tokenSymbol })}
              </p>
              {walletToSendTo}
            </>
          ) : (
            <>
              {offerElsewhere && (
                <>
                  {/* The network and the exact amount are said once, by the panel itself, beside the address. */}
                  <p className="text-sm text-secondary-600 dark:text-secondary-300">{t('pay.elsewhereLead')}</p>
                  {shown(sendPanel ?? elsewherePanel)}
                </>
              )}
              {/* Where either token can be sent, sending the other one is the option above, not this line. */}
              {offerTopUp && !eitherToken && (
                // Open, not a dropdown: the other way of sending, spelled out like the first.
                <section className={rowBox}>
                  <h4 className="font-semibold text-secondary-900 dark:text-white">
                    {t('paymentActionPanel.orAddToWallet', { token: walletToken })}
                  </h4>
                  <div className="mt-3 space-y-3">
                    {walletToSendTo}
                    {!preview && <p className="text-sm text-secondary-600 dark:text-secondary-300">{thenPay}</p>}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {sendOpen === 2 && (
        <div className="space-y-3">
          {sendingOther ? (
            <>
              {/* The real button, as it will be: greyed until the token that converts is in the wallet. */}
              <Button type="button" size="lg" disabled className={twoLineButton}>
                <span className="font-medium">{t('pay.payWithOther', { amount: amountLabel, from: flowFrom })}</span>
                <span className="text-xs font-normal leading-snug opacity-80">
                  {t('paymentActionPanel.flowConvertNote', { from: flowFrom })}
                </span>
              </Button>
              {!preview && (
                <>
                  <p role="status" className={stepHint}>{waitingFor}</p>
                  {checkBalance}
                </>
              )}
            </>
          ) : (
            <>
              {offerElsewhere ? shown(paidCheckPanel ?? elsewherePanel) : greyedPayFromWallet}
              {/* For whoever sent it to this wallet instead: the balance is what to look at. */}
              {offerTopUp && !eitherToken && !preview && (
                <p className={`${small} flex flex-wrap items-center gap-x-2`}>
                  {offerElsewhere && <span>{t('paymentActionPanel.flowWalletInstead')}</span>}
                  {checkBalance}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {sendOpen === 3 && <p className={stepHint}>{t('paymentActionPanel.flowNeedPay')}</p>}
    </div>
  );

  /*
   * What the buyer is shown and does on the steps, logged because this is where buyers get stuck.
   * The step on screen, from when it was opened (step-opened says how long they stayed); the
   * shortfall button appearing (add-more-shown, once each time it appears); and the wallet becoming
   * able to pay after it was shown (pay-ready, with how long the wait was).
   */
  const shownStepKey =
    shownChoice === 'card' ? (flow ? `convert ${openStep}` : `buy ${buyOpen}`) : shownChoice === 'crypto' ? `send ${sendOpen}` : 'none';
  useEffect(() => {
    stepShownSince.current = { key: shownStepKey, since: Date.now() };
  }, [shownStepKey]);
  const addMoreFlow: FlowName | null =
    preview || !showWays || shownChoice !== 'card'
      ? null
      : flow
        ? openStep === 2 && convertShort
          ? 'convert'
          : null
        : buyOpen === 2 && (!started || started.route === 'wallet')
          ? 'buy'
          : null;
  /** The flow the shortfall button was last shown in, until the wallet can pay. */
  const addMoreSeen = useRef<FlowName | null>(null);
  // Logged as it appears, with what it offered then: not again for the amount or timer changing.
  const addMoreLine = useRef({ amount: '', provider: undefined as string | undefined });
  addMoreLine.current = { amount: cents(fundingShortfall), provider: lastOpened.current ?? undefined };
  useEffect(() => {
    if (!addMoreFlow) return;
    addMoreSeen.current = addMoreFlow;
    void reportFundingEvent('add-more-shown', {
      wallet: walletAddress,
      amount: addMoreLine.current.amount,
      provider: addMoreLine.current.provider,
      route: 'wallet',
      detail: `${addMoreFlow} flow, ${timerNow()}`,
    });
  }, [addMoreFlow]); // eslint-disable-line react-hooks/exhaustive-deps
  const paidWith = flow ? (conversion?.fromBalance ?? 0) : balanceFloat;
  useEffect(() => {
    if (!canPayNow) return;
    const seen = addMoreSeen.current;
    const since = waitingSinceRef.current;
    if (seen) {
      void reportFundingEvent('pay-ready', {
        wallet: walletAddress,
        amount: paidWith.toFixed(2),
        provider: lastOpened.current ?? undefined,
        route: 'wallet',
        detail: `${seen} flow, ${since === null ? 'no timer' : `after ${clock(Date.now() - since)} waiting`}`,
      });
    }
    addMoreSeen.current = null;
    setWaitingSince(null);
  }, [canPayNow]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 p-5">
      {/* The wallet and balance are the buyer's own. A seller looking at a preview would be shown
          theirs, which means nothing here and reads as if it did. */}
      {preview && (
        <p className="text-sm text-secondary-600 dark:text-secondary-300">{t('paymentActionPanel.previewWallet')}</p>
      )}
      {/* At the top only while the wallet is what pays. Short, it is one line at the foot: a red
          "99.9999 USDC short" as the first thing told a buyer with no crypto that something had
          gone wrong, before it told them anything they could do. */}
      {!preview && !showWays && (
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-secondary-900 dark:text-white">{t('paymentActionPanel.connectedWallet')}</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-sm font-mono text-secondary-500 dark:text-secondary-400">
              {shortAddress}
            </p>
            {copyButton}
          </div>
        </div>
        <div className="text-right">
          {/* ⚠️ THE BALANCE OF THE TOKEN ASKED FOR IS ALWAYS SHOWN: it is what the payment is in, and
              the first thing a buyer checks. The other stablecoin is listed only when the wallet
              holds some and it can go towards this payment; otherwise it has nothing to do with
              it. Red, and "short", only while the wallet cannot pay by either means. */}
          <p
            className={`text-lg font-bold ${
              hasInsufficientBalance && !canConvertAndPay
                ? 'text-red-600 dark:text-red-400'
                : 'text-green-600 dark:text-green-400'
            }`}
          >
            {isLoadingBalance ? (
              <span className="animate-pulse text-secondary-500">{t('paymentActionPanel.loading')}</span>
            ) : (
              `${balanceFloat.toFixed(4)} ${tokenSymbol}`
            )}
          </p>
          {!isLoadingBalance && hasInsufficientBalance && !canConvertAndPay && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {t('paymentActionPanel.short', { amount: shortfall.toFixed(4), token: tokenSymbol })}
            </p>
          )}
          {!isLoadingBalance && converting && conversion.fromBalance > 0 && (
            <p className="mt-1 text-sm text-secondary-600 dark:text-secondary-300">
              {`${conversion.fromBalance.toFixed(4)} ${conversion.fromSymbol}`}
            </p>
          )}
        </div>
      </div>
      )}

      {isSameAddress && (
        <p className="mt-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-400">
          {t('paymentActionPanel.sameAddress')}
        </p>
      )}

      {(showPayButton || (isShort && !buyable && !viaConversion) || (converting && !isSameAddress && conversion.status === 'unavailable')) && (
      <div className={`${showWays ? '' : 'mt-5 '}space-y-3`}>
        {showPayButton && flow && <SteadyHeight>{flowBlock}</SteadyHeight>}
        {showPayButton && !flow && (
          <Button
            type="button"
            onClick={onPay}
            size="lg"
            disabled={!canPayFromThisWallet || isPaymentInProgress}
            className={canConvertAndPay && !isPaymentInProgress && !isPreparing ? twoLineButton : actionButton}
          >
            {isPaymentInProgress ? (
              <>
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {loadingMessage || t('pay.processing')}
              </>
            ) : isPreparing ? (
              // Named rather than spinning on its own: a disabled button with no explanation
              // reads as broken, and this one is unavailable for about a second.
              <>
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {t('pay.preparing')}
              </>
            ) : canConvertAndPay ? (
              <>
                <span className="font-medium">{t('pay.payWithOther', { amount: amountLabel, from: conversion.fromSymbol })}</span>
                <span className="text-xs font-normal leading-snug opacity-80">
                  {t('pay.payWithOtherNote', { cost: costLabel, from: conversion.fromSymbol })}
                </span>
              </>
            ) : converting && conversion.status === 'quoting' ? (
              t('paymentActionPanel.convertQuoting', { from: conversion.fromSymbol })
            ) : (
              t('pay.payFromThisWallet', { amount: amountLabel })
            )}
          </Button>
        )}
        {!flow && converting && !isSameAddress && conversion.status === 'unavailable' &&
          reason(t('paymentActionPanel.convertUnavailable', { from: conversion.fromSymbol, token: tokenSymbol }))}

        {/* Paying from this wallet is a transfer the wallet signs: said before it asks. */}
        {showPayButton && !flow && canPayFromThisWallet && !isPaymentInProgress && (
          <p className="text-xs text-center text-secondary-500 dark:text-secondary-400">{t('paymentActionPanel.signNote')}</p>
        )}
        {isShort && !buyable && !viaConversion && reason(cannotBuyReason)}
      </div>
      )}

      {showWays && (
        <div className={`${showPayButton || preview ? 'mt-5 ' : ''}space-y-4`}>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">{t('paymentActionPanel.howToPay')}</h3>
          {preview && <p className="text-sm text-secondary-600 dark:text-secondary-300">{t('paymentActionPanel.previewFunding')}</p>}

          {/* Side by side on a phone too: stacked, the two answers filled the screen and pushed
              every way of paying below it. */}
          {hasCard && hasCrypto && (
            <div className="flex gap-3">
              <button type="button" aria-pressed={shownChoice === 'card'} onClick={() => choose('card')} disabled={isPaymentInProgress} className={tile(shownChoice === 'card')}>
                <span className={tileTitle}>{t('paymentActionPanel.choiceCard')}</span>
                <span className={tileFact}>{t('paymentActionPanel.choiceCardFact')}</span>
              </button>
              <button type="button" aria-pressed={shownChoice === 'crypto'} onClick={() => choose('crypto')} disabled={isPaymentInProgress} className={tile(shownChoice === 'crypto')}>
                <span className={tileTitle}>{t('paymentActionPanel.choiceCrypto')}</span>
                <span className={tileFact}>
                  {flow
                    ? t('paymentActionPanel.choiceCryptoFactEither', { token: tokenSymbol, from: conversion?.fromSymbol ?? previewOther ?? '', network: networkName })
                    : t('paymentActionPanel.choiceCryptoFact', { token: tokenSymbol, network: networkName })}
                </span>
              </button>
            </div>
          )}

          {/* ⚠️ THE PAGE DOES NOT GET SHORTER AS A STEP OR AN ANSWER IS PRESSED. The steps differ
              hugely in height (a list of companies, then one line), and each press that opened a
              shorter one pulled the page up under the buyer's finger (seen 2026-11-23). The space
              the tallest took is kept, so the row of steps stays where it was pressed. */}
          <SteadyHeight>
            {shownChoice === 'card' && (
              <section aria-label={t('paymentActionPanel.choiceCard')} className="space-y-3">
                {flow ? flowBlock : buyFlowBlock}
                {buyQuestions && !preview && <ZipchatBuyQuestions />}
              </section>
            )}

            {shownChoice === 'crypto' && (
              <section aria-label={t('paymentActionPanel.choiceCrypto')} className="space-y-3">
                {sendFlowBlock}
              </section>
            )}
          </SteadyHeight>

          {/* The wallet, said once and quietly: it is where a top-up lands and what Pay spends. */}
          {!preview && (
            <p className="pt-3 border-t border-secondary-200 dark:border-secondary-700 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary-500 dark:text-secondary-400">
              <span>{t('paymentActionPanel.walletLine')}</span>
              <span className="font-mono">{shortAddress}</span>
              {copyButton}
              <span aria-hidden="true">·</span>
              <span>
                {isLoadingBalance ? t('paymentActionPanel.loading') : `${balanceFloat.toFixed(4)} ${tokenSymbol}`}
                {!isLoadingBalance && converting && conversion.fromBalance > 0 && `, ${conversion.fromBalance.toFixed(4)} ${conversion.fromSymbol}`}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
