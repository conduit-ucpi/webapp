import DeliveryStatus from './DeliveryStatus';
import { payoutTimeOf } from '@/lib/deliveryMode';
import Link from 'next/link';
import { contractStatusDisplay, isInstantPayment } from '@/utils/contractStatusDisplay';
import { Contract, PendingContract } from '@/types';
import { formatWalletAddress, displayCurrency, contractTokenSymbol, formatDateTimeWithTZ } from '@/utils/validation';
import Button from '@/components/ui/Button';
import { useAuth } from '@/components/auth';
import { useMemo, useState } from 'react';
import FarcasterNameDisplay from '@/components/ui/FarcasterNameDisplay';
import { emailsEqual } from '@/utils/address';
import { useT, withNodes } from '../../i18n';
import { useBrandedHref, useShareableUrl } from '../../theme';
import { payHref } from '../../utils/payHref';
import Modal from '@/components/ui/Modal';
import SendRequestScreen from '@/components/contracts/SendRequestScreen';
import { useConfig } from '@/components/auth/ConfigProvider';
import { getNetworkName } from '@/utils/networkUtils';

interface EnhancedContractCardProps {
  contract: Contract | PendingContract;
  onAction?: (action: string) => void;
  onClick?: () => void;
  onViewDetails?: () => void;
}

function isPendingContract(contract: Contract | PendingContract): contract is PendingContract {
  return !('contractAddress' in contract) || !contract.contractAddress;
}

export default function EnhancedContractCard({ 
  contract, 
  onAction,
  onClick,
  onViewDetails 
}: EnhancedContractCardProps) {
  const t = useT();
  const brandedHref = useBrandedHref();
  const shareable = useShareableUrl();
  const { user } = useAuth();
  
  // Calculate time remaining
  const timeRemaining = useMemo(() => {
    const now = Date.now() / 1000;
    // When the seller can be paid: the payout date, or in delivery mode, once the seller has
    // marked delivery, the end of the dispute window as the escrow reported it.
    const expiry = payoutTimeOf(contract);
    const remaining = expiry - now;
    
    if (remaining <= 0) return { text: t('contractList.expired'), percentage: 100, isExpired: true };
    
    const totalTime = expiry - (isPendingContract(contract) ? now : contract.createdAt);
    const elapsed = now - (isPendingContract(contract) ? now : contract.createdAt);
    const percentage = Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
    
    const days = Math.floor(remaining / 86400);
    const hours = Math.floor((remaining % 86400) / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    
    let text = '';
    if (days > 0) {
      text = t('contractCard.remainingDaysHours', { days, hours });
    } else if (hours > 0) {
      text = t('contractCard.remainingHoursMinutes', { hours, minutes });
    } else {
      text = t('contractCard.remainingMinutes', { minutes });
    }

    return { text, percentage, isExpired: false };
  }, [contract, t]);

  const isPending = isPendingContract(contract);
  const isBuyer = isPending
    ? emailsEqual(user?.email, contract.buyerEmail)
    : user?.walletAddress?.toLowerCase() === contract.buyerAddress?.toLowerCase();
  const isSeller = user?.walletAddress?.toLowerCase() ===
    contract.sellerAddress?.toLowerCase();

  // Delivering the link is entirely the seller's job, so losing access to it
  // once they leave the send screen is a dead end. Offer it back until the
  // buyer has actually paid, after which re-sending is meaningless.
  const [linkCopied, setLinkCopied] = useState(false);
  const [sending, setSending] = useState(false);


  /*
   * The same screen the create flow ends on, reopened.
   *
   * Copying the link silently was the whole of this button, and it threw away everything else
   * that screen carries — the QR code, the attachable PDF, the written message explaining what
   * the link is. A seller chasing an unpaid request needs those more than a bare URL: the URL
   * on its own is what they had, and it did not get paid.
   */
  const copyToClipboard = async (text: string) => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(text);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 3000);
    } catch (error) {
      console.error('Failed to copy payment link:', error);
    }
  };

  const paymentLink =
    typeof window !== 'undefined' && contract.id
      ? shareable(payHref(contract, brandedHref) ?? '')
      : '';

  // Use backend-provided CTA information only
  const primaryAction = useMemo(() => {
    // Only use backend-provided CTA fields (case-insensitive check)
    if (!contract.ctaType || !contract.ctaLabel || contract.ctaVariant?.toLowerCase() !== 'action') {
      return null;
    }
    
    // Map CTA types to action strings for onAction callback
    const actionMap = {
      'ACCEPT_CONTRACT': 'accept',
      'MANAGE_DISPUTE': 'manage',
      'RAISE_DISPUTE': 'dispute',
      'CLAIM_FUNDS': 'claim'
    };
    
    // Map CTA types to button variants
    const variantMap: Record<string, 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'error'> = {
      'ACCEPT_CONTRACT': 'primary',
      'MANAGE_DISPUTE': 'error',
      'RAISE_DISPUTE': 'error',
      'CLAIM_FUNDS': 'success'
    };
    
    // Check if this component directly handles the action
    const action = actionMap[contract.ctaType as keyof typeof actionMap];
    
    // If we don't have a specific handler, still show the button
    // but use 'view-details' as the action to open the details modal
    // where ContractActions component can handle it
    return {
      label: contract.ctaLabel,
      action: action || 'view-details',
      variant: variantMap[contract.ctaType] || 'primary'
    };
  }, [contract]);

  // Extract status for use in multiple places
  const status = useMemo(() => {
    return 'status' in contract ? contract.status : 'PENDING';
  }, [contract]);

  /*
   * ⚠️ GATED ON THE STATUS, NOT ON THE `funded` FLAG. That flag is
   *    `item.blockchainFunded || false` (useCombinedContracts), so a row whose chain read did
   *    not land reads as UNFUNDED rather than as unknown — and the escrow's own isFunded() is
   *    `_state >= 1`, which stays true after a claim, so the flag cannot mean "still awaiting
   *    payment" even when it is present. Between the two, CLAIMED contracts were offering to
   *    re-send a payment link for money already collected, on exactly the rows whose chain read
   *    had failed. Which is why it was some of them and not others.
   *
   * An allowlist rather than excluding the terminal states: a status we do not recognise, or
   * one added later, must not inherit the offer. A missing status counts as unrecognised —
   * re-sending a paid request is worse than a missing button.
   *
   * It also means the button asks the chain nothing. CLAIMED is the end of the story, and the
   * record already says so; consulting a chain flag to re-derive that is how a failed read
   * turned a finished contract back into one awaiting payment.
   */
  const canReshare =
    isSeller &&
    !!contract.id &&
    ['PENDING', 'PENDING_ACCEPTANCE', 'CREATED', 'AWAITING_FUNDING'].includes(status ?? '');

  const instant = isInstantPayment(contract.expiryTimestamp);
  // Who a party with no email is: their wallet. "Unknown" only when there is no wallet yet either,
  // as on a request nobody has paid.
  const walletLabel = (address?: string | null) => (address ? formatWalletAddress(address) : t('contractCard.unknown'));
  const statusDisplay = useMemo(() => contractStatusDisplay(status, isPending, instant), [status, isPending, instant]);
  
  return (
    <div 
      className="bg-white rounded-lg border border-secondary-200 p-4 sm:p-6 hover:shadow-md transition-all duration-200 cursor-pointer"
      onClick={onClick}
    >
      {/* Header with status and amount */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4">
        <div className="flex items-start space-x-3 mb-3 sm:mb-0">
          <div className={`inline-flex items-center gap-1.5 rounded-full border font-medium px-3 py-1.5 text-sm ${statusDisplay.color}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
            {statusDisplay.label}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900 line-clamp-1">
              {contract.description || t('contractCard.untitledContract')}
            </h3>
            <p className="text-sm text-secondary-600 mt-1">
              {isSeller ? (
                withNodes(t('contractCard.to'), { name: <FarcasterNameDisplay identifier={contract.buyerEmail} fallbackToAddress={true} walletAddress={walletLabel(contract.buyerAddress)} /> })
              ) : (
                withNodes(t('contractCard.from'), { name: <FarcasterNameDisplay identifier={contract.sellerEmail} fallbackToAddress={true} walletAddress={walletLabel(contract.sellerAddress)} /> })
              )}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-secondary-900">
            {displayCurrency(contract.amount, 'microUSDC')}{' '}
            <span className="text-sm font-medium text-secondary-500" data-testid="contract-token">
              {contractTokenSymbol(contract)}
            </span>
          </p>
          <p className="text-xs text-secondary-500 mt-1">
            {isPending ? t('contractList.pending') : `#${formatWalletAddress(contract.contractAddress)}`}
          </p>
        </div>
      </div>

      {/* Delivery mode: waiting for the seller to mark it as delivered, or marked and by when to dispute */}
      {!isPending && contract.status === 'ACTIVE' && <DeliveryStatus payment={contract} className="mb-4" />}

      {/* Progress bar for active contracts */}
      {!isPending && contract.status === 'ACTIVE' && !timeRemaining.isExpired && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-secondary-700">
              {timeRemaining.text}
            </span>
            <span className="text-xs text-secondary-500">
              {t('contractCard.expiresOn', { date: formatDateTimeWithTZ(payoutTimeOf(contract)) })}
            </span>
          </div>
          <div className="w-full bg-secondary-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                timeRemaining.percentage > 75 ? 'bg-error-500' :
                timeRemaining.percentage > 50 ? 'bg-warning-500' :
                'bg-success-500'
              }`}
              style={{ width: `${timeRemaining.percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Contract details - Mobile optimized */}
      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div>
          <p className="text-secondary-500">{t('enhancedContractCard.yourRole')}</p>
          <p className="font-medium text-secondary-900">
            {isSeller ? t('contractCard.roleSeller') : isBuyer ? t('contractCard.roleBuyer') : t('contractCard.roleObserver')}
          </p>
        </div>
        <div>
          <p className="text-secondary-500">{t('contractListView.status')}</p>
          <p className="font-medium text-secondary-900">
            {statusDisplay.label}
          </p>
        </div>
        {!isPending && (contract.funded !== undefined || status === 'CLAIMED') && (
          <div>
            <p className="text-secondary-500">{t('enhancedContractCard.funded')}</p>
            <p className="font-medium text-secondary-900">
              {contract.funded || status === 'CLAIMED' ? t('contractCard.fundedYes') : t('contractCard.fundedNo')}
            </p>
          </div>
        )}
        <div>
          <p className="text-secondary-500">{t('contractDetailsModal.created')}</p>
          <p className="font-medium text-secondary-900">
            {formatDateTimeWithTZ(isPending ? contract.createdAt : contract.createdAt)}
          </p>
        </div>
      </div>

      {/* Actions - Touch-friendly buttons */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        {primaryAction && onAction && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onAction(primaryAction.action);
            }}
            variant={primaryAction.variant}
            className="w-full sm:w-auto min-h-[44px]" // Mobile touch target
          >
            {primaryAction.label}
          </Button>
        )}
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails?.();
          }}
          variant="outline"
          className="w-full sm:w-auto min-h-[44px]"
        >{t('enhancedContractCard.viewDetails')}</Button>
        {canReshare && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              setSending(true);
            }}
            variant="outline"
            className="w-full sm:w-auto min-h-[44px]"
          >
            {t('enhancedContractCard.sendPaymentLink')}
          </Button>
        )}
      </div>

      {/*
        The create flow's final screen, reopened for a request that has not been paid. Rendered
        here rather than navigated to, so the seller keeps their place in the list.
      */}
      {sending && (
        <SendPaymentLinkModal
          contract={contract}
          paymentLink={paymentLink}
          copied={linkCopied}
          onCopy={copyToClipboard}
          onClose={() => setSending(false)}
        />
      )}

      {/* Backend will provide all status information via the status field and CTA labels */}
    </div>
  );
}

/**
 * The create flow's final screen, reopened for a request that has not been paid.
 *
 * A separate component purely so the config read lives here rather than in the card. The card is
 * rendered in a dozen places and by several tests that have no ConfigProvider; making all of them
 * supply one, for a token symbol and a network label only this modal uses, would be the tail
 * wagging the dog. Mounted only while open, so the hook only runs when the values are wanted.
 */
function SendPaymentLinkModal({
  contract,
  paymentLink,
  copied,
  onCopy,
  onClose,
}: {
  contract: Contract | PendingContract;
  paymentLink: string;
  copied: boolean;
  onCopy: (text: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const { config } = useConfig();

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={t('enhancedContractCard.sendPaymentLink')}
      size="large"
      children={
        <SendRequestScreen
          paymentLink={paymentLink}
          // The screen wants token units; the record stores microUSDC.
          amount={(contract.amount / 1_000_000).toString()}
          tokenSymbol={contractTokenSymbol(contract)}
          networkLabel={config ? getNetworkName(config.chainId) : undefined}
          description={contract.description || ''}
          payoutLabel={
            contract.expiryTimestamp ? formatDateTimeWithTZ(contract.expiryTimestamp) : undefined
          }
          instant={isInstantPayment(contract.expiryTimestamp)}
          copied={copied}
          onCopy={(text) => onCopy(text)}
          onDone={onClose}
        />
      }
    />
  );
}
