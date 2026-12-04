import { useState } from 'react';
import { useRouter } from 'next/router';
import { Contract, PendingContract, RaiseDisputeRequest } from '@/types';
import { useConfig } from '@/components/auth/ConfigProvider';
import { useAuth } from '@/components/auth';
import { ESCROW_CONTRACT_ABI } from '@conduit-ucpi/sdk';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import DisputeModal from './DisputeModal';
import { SETTLED_IN_CASH_REASON } from '@/lib/cashSettlement';
import DisputeManagementModal from './DisputeManagementModal';
import MarkDeliveredAction from './MarkDeliveredAction';
import { formatDateTimeWithTZ } from '@/utils/validation';
import { useBrandedHref } from '../../theme';
import { payHref } from '../../utils/payHref';
import { useT } from '../../i18n';

interface ContractActionsProps {
  contract: Contract | PendingContract;
  isBuyer: boolean;
  isSeller: boolean;
  onAction: () => void;
  onAccept?: (contractId: string) => void;
  isClaimingInProgress?: boolean;
  onClaimStart?: () => void;
  onClaimComplete?: () => void;
}

export default function ContractActions({ contract, isBuyer, isSeller, onAction, onAccept, isClaimingInProgress, onClaimStart, onClaimComplete }: ContractActionsProps) {
  const router = useRouter();
  const brandedHref = useBrandedHref();
  const t = useT();
  const { config } = useConfig();
  const { user, claimFunds, raiseDispute } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showCashSettlementModal, setShowCashSettlementModal] = useState(false);
  const [showDisputeManagementModal, setShowDisputeManagementModal] = useState(false);

  const isPending = !('contractAddress' in contract);
  // For the wallet's own prompt, which has little room. Old records can lack a description.
  const described = contract.description || '';
  const shortDescription = described.length > 60 ? `${described.slice(0, 57)}…` : described;
  
  // Debug contract data when status is ERROR
  if ((contract as Contract).status === 'ERROR') {
    console.log('🔴 ContractActions: Contract has ERROR status. Debug info:', {
      contractId: contract.id,
      contractAddress: 'contractAddress' in contract ? (contract as Contract).contractAddress : 'N/A',
      status: (contract as Contract).status,
      ctaType: contract.ctaType,
      ctaLabel: contract.ctaLabel,
      isPending,
      fullContract: contract
    });
  }
  
  const handleOpenDisputeModal = () => {
    console.log('🔧 ContractActions: handleOpenDisputeModal called', {
      config: !!config,
      isBuyer,
      isPending,
      contractStatus: (contract as Contract).status,
      user: !!user,
      isLoading,
      shouldOpen: config && isBuyer && !isPending && (contract as Contract).status === 'ACTIVE' && user && !isLoading
    });
    
    // Temporarily allow ERROR status for debugging
    const allowedStatuses = ['ACTIVE', 'ERROR'];
    const contractStatus = (contract as Contract).status;
    
    if (!config || !isBuyer || isPending || !allowedStatuses.includes(contractStatus) || !user || isLoading) {
      console.log('🔴 ContractActions: Dispute modal blocked - conditions not met');
      return;
    }
    
    console.log('✅ ContractActions: Opening dispute modal');
    setShowDisputeModal(true);
  };

  const handleRaiseDispute = async (reason: string, refundPercent: number) => {
    // Temporarily allow ERROR status for debugging
    const allowedStatuses = ['ACTIVE', 'ERROR'];
    const contractStatus = (contract as Contract).status;
    
    if (!config || !isBuyer || isPending || !allowedStatuses.includes(contractStatus) || !user || isLoading) return;

    setIsLoading(true);
    setLoadingMessage(t('status.raisingDispute'));
    setHasError(false);
    
    try {
      // Check if raiseDispute method is available from auth provider
      if (!raiseDispute) {
        throw new Error('Raise dispute not available for this authentication provider');
      }
      
      // Get the actual user wallet address
      const userAddress = user?.walletAddress;
      if (!userAddress) {
        throw new Error('User wallet address not available');
      }

      // Use the abstracted raiseDispute method (works for both Web3Auth and Farcaster)
      const regularContract = contract as Contract;
      
      // Create enhanced contract object with email fallbacks
      const enhancedContract = {
        ...regularContract,
        id: regularContract.id || '', // Ensure id is always a string
        // If buyerEmail is missing and user is the buyer, use user's email as fallback, or empty string if no user email
        buyerEmail: regularContract.buyerEmail || (isBuyer ? (user?.email || '') : regularContract.buyerEmail) || '',
        // Explicitly preserve sellerEmail (could be undefined)
        sellerEmail: regularContract.sellerEmail
      };
      
      const txHash = await raiseDispute({
        contractAddress: regularContract.contractAddress,
        userAddress,
        reason,
        refundPercent,
        // The wallet asks twice, and left to itself says the same unexplained thing both times.
        prompts: {
          open: t('contractActions.promptDisputeOpen', {
            description: shortDescription,
          }),
          vote: (figure: number) => t('contractActions.promptDisputeVote', { buyer: figure, seller: 100 - figure }),
        },
        // Pass the enhanced contract object with email fallbacks
        contract: enhancedContract,
        config,
        utils: {
          formatDateTimeWithTZ
        }
      });

      console.log('✅ Raise dispute successful! Transaction hash:', txHash);
      onAction(); // Refresh contracts
      setIsLoading(false);
      setLoadingMessage('');
      setShowDisputeModal(false);
      setShowCashSettlementModal(false);
    } catch (error: any) {
      console.error('❌ Dispute failed:', error);
      setHasError(true);
      alert(error.message || 'Failed to raise dispute');
      // Only re-enable button on error
      setIsLoading(false);
      setLoadingMessage('');
      setShowDisputeModal(false);
    }
  };

  const handleClaimFunds = async () => {
    console.log('🔵 handleClaimFunds called');
    if (!config || !isSeller || isPending || (contract as Contract).status !== 'EXPIRED' || !user || isLoading || isClaimingInProgress) {
      console.log('🔴 handleClaimFunds early return', { 
        config: !!config, 
        isSeller, 
        isPending, 
        status: (contract as Contract).status,
        user: !!user,
        isLoading,
        isClaimingInProgress
      });
      return;
    }

    console.log('🟢 Starting claim funds process');
    setIsLoading(true);
    setLoadingMessage(t('status.claimingFunds'));
    setHasError(false);
    onClaimStart?.(); // Disable all claim buttons
    
    try {
      // Check if claimFunds method is available from auth provider
      if (!claimFunds) {
        throw new Error('Claim funds not available for this authentication provider');
      }
      
      // Get the actual user wallet address
      const userAddress = user?.walletAddress;
      if (!userAddress) {
        throw new Error('User wallet address not available');
      }

      // Use the abstracted claimFunds method (works for both Web3Auth and Farcaster)
      // Said in the wallet's own prompt, which otherwise gives no amount and no payment.
      // The token is named only when the record says which it is: a guessed symbol or guessed
      // decimals would put a wrong figure in front of someone about to approve.
      const record = contract as Contract;
      const token = config.supportedTokens?.find(
        (listed) =>
          (!!record.tokenAddress && listed.address.toLowerCase() === record.tokenAddress.toLowerCase()) ||
          (!record.tokenAddress && !!record.currencySymbol && listed.symbol.toUpperCase() === record.currencySymbol.toUpperCase())
      );
      const about = shortDescription;
      const txHash = await claimFunds((contract as Contract).contractAddress, userAddress, {
        decimals: token?.decimals,
        describe: (amount: string | null) =>
          amount && token
            ? t('contractActions.promptCollect', { amount, token: token.symbol, description: about })
            : t('contractActions.promptCollectNoAmount', { description: about }),
      });

      console.log('✅ Claim funds successful! Transaction hash:', txHash);
      onAction(); // Refresh contracts
      onClaimComplete?.(); // Re-enable all claim buttons after success
      // Keep local loading state to prevent double-clicks until page refreshes
      console.log('📊 State after success:', { isLoading: true, hasError: false });
    } catch (error: any) {
      console.error('❌ Claim failed:', error);
      setHasError(true);
      alert(error.message || 'Failed to claim funds');
      // Re-enable buttons on error
      setIsLoading(false);
      setLoadingMessage('');
      onClaimComplete?.(); // Re-enable all claim buttons after error
      console.log('📊 State after error:', { isLoading: false, hasError: true });
    } finally {
      console.log('🏁 handleClaimFunds completed');
    }
  };

  // Detect if this is a pending contract (has id field but no contractAddress field)
  // Use backend-provided CTA fields only
  if (!contract.ctaType) {
    return null;
  }

  switch (contract.ctaType) {
    case 'RAISE_DISPUTE':
      return (
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenDisputeModal}
            disabled={isLoading}
            className={`w-full border-red-300 text-red-700 hover:bg-red-50 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <>
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {loadingMessage}
              </>
            ) : (
              contract.ctaLabel || 'Raise Dispute'
            )}
          </Button>
          {/*
            "I settled in cash": the same dispute path with its arguments fixed — 100% to the buyer
            and the sentinel reason from lib/cashSettlement.ts, which the seller's screen and
            disputeservice recognise. It is not a refund button: the buyer's 100% is one vote, and
            the seller (or a Third Voter) must match it before anything moves. The dialog says so.
          */}
          {isBuyer && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCashSettlementModal(true)}
              disabled={isLoading}
              className="w-full"
            >
              {t('contractActions.settledInCash')}
            </Button>
          )}
          <DisputeModal
            isOpen={showDisputeModal}
            onClose={() => setShowDisputeModal(false)}
            onSubmit={handleRaiseDispute}
            isSubmitting={isLoading}
          />
          <Modal
            isOpen={showCashSettlementModal}
            onClose={() => { if (!isLoading) setShowCashSettlementModal(false); }}
            title={t('contractActions.settledInCashTitle')}
            size="small"
          >
            <p className="text-sm text-gray-700">{t('contractActions.settledInCashBody')}</p>
            <div className="flex justify-end space-x-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCashSettlementModal(false)}
                disabled={isLoading}
              >
                {t('contractActions.settledInCashCancel')}
              </Button>
              <Button
                type="button"
                onClick={() => handleRaiseDispute(SETTLED_IN_CASH_REASON, 100)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner className="w-4 h-4 mr-2" />
                    {loadingMessage}
                  </>
                ) : (
                  t('contractActions.settledInCashConfirm')
                )}
              </Button>
            </div>
          </Modal>
        </div>
      );

    // Delivery mode: a funded payment waiting for its seller to mark it as delivered.
    case 'MARK_DELIVERED':
      if (isPending || !isSeller) return null;
      return (
        <MarkDeliveredAction
          contractAddress={(contract as Contract).contractAddress}
          description={described}
          windowSeconds={contract.deliveryDisputeWindow}
          onDone={onAction}
        />
      );

    case 'CLAIM_FUNDS':
      const isDisabled = isLoading || isClaimingInProgress;
      return (
        <Button
          size="sm"
          onClick={handleClaimFunds}
          disabled={isDisabled}
          className={`w-full bg-green-600 hover:bg-green-700 ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? (
            <>
              <LoadingSpinner className="w-4 h-4 mr-2" />
              {loadingMessage}
            </>
          ) : isClaimingInProgress ? (
            t('contractActions.anotherCollecting')
          ) : (
            // The backend's label for this is "Claim Funds"; the wallet prompt says "collect".
            t('contractActions.collectFunds')
          )}
        </Button>
      );

    case 'ACCEPT_CONTRACT':
      if (onAccept && isPending) {
        return (
          <Button
            size="sm"
            onClick={() => onAccept((contract as PendingContract).id)}
            className="w-full"
          >
            {contract.ctaLabel || 'Accept Contract'}
          </Button>
        );
      }
      // Deployed-but-unfunded contracts (blockchain status CREATED) also carry
      // ACCEPT_CONTRACT for the buyer. Route to the pay page, which reuses the
      // recorded escrow address instead of deploying a second contract.
      if (contract.id) {
        return (
          <Button
            size="sm"
            onClick={() => router.push(payHref(contract, brandedHref)!)}
            className="w-full"
          >
            {contract.ctaLabel || 'Complete Payment'}
          </Button>
        );
      }
      return null; // No callback and no contractservice id to pay against

    case 'AWAITING_FUNDING':
      // To the seller this is a status: they are waiting to be paid. To the
      // BUYER it is the outstanding action — the escrow exists and is either
      // unfunded or holds funds that were never swept in. Showing them a label
      // leaves no route to the pay page, so a payment already sent sits
      // unclaimable with no way to finish it.
      if (isBuyer && contract.id) {
        return (
          <Button
            size="sm"
            onClick={() => router.push(payHref(contract, brandedHref)!)}
            className="w-full"
          >
            {contract.ctaLabel || 'Complete Payment'}
          </Button>
        );
      }
      return (
        <div className="text-center py-2">
          <span className="text-sm text-gray-600">{contract.ctaLabel || 'Status'}</span>
        </div>
      );

    case 'PENDING_ACCEPTANCE':
      return (
        <div className="text-center py-2">
          <span className="text-sm text-gray-600">{contract.ctaLabel || 'Status'}</span>
        </div>
      );

    case 'MANAGE_DISPUTE':
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDisputeManagementModal(true)}
            disabled={isLoading}
            className={`w-full border-orange-300 text-orange-700 hover:bg-orange-50 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {contract.ctaLabel || 'Manage Dispute'}
          </Button>
          {!isPending && (
            <DisputeManagementModal
              isOpen={showDisputeManagementModal}
              onClose={() => setShowDisputeManagementModal(false)}
              contract={contract as Contract}
              onRefresh={onAction}
            />
          )}
        </>
      );

    case 'RESOLVED':
    case 'CLAIMED':
      return (
        <div className="text-center py-2">
          <span className="text-sm text-green-600 font-medium">
            {contract.ctaLabel || 'Completed'}
          </span>
        </div>
      );

    // Refused on sanctions grounds: money sent is frozen at the address. A status, never a
    // button — above all not a route back to the pay page.
    case 'SANCTIONS_REFUSED':
      return (
        <p className="text-sm text-error-600">
          {contract.ctaLabel || 'Refused: sanctions check'}. Do not send any more funds to this payment.
        </p>
      );

    // Paid only after the payout date, so it never started and the money went back to the buyer.
    // A status, never a button: there is nothing left to pay or do.
    case 'REFUNDED':
      return (
        <p className="text-sm text-secondary-600 dark:text-secondary-300">{t('contractActions.refunded')}</p>
      );

    case 'NONE':
    default:
      return null;
  }
}