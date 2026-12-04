import { useState } from 'react';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { useMarketplaceActions } from '@/hooks/useMarketplaceActions';
import { formatDuration } from '@/lib/duration';
import { explainTransactionFailure } from '@/lib/explainTransactionFailure';
import { useT } from '../../i18n';

interface MarkDeliveredActionProps {
  /** The payment contract. */
  contractAddress: string;
  /** What the payment is for, to name it on the wallet's own screen. */
  description: string;
  /** The payment's delivery dispute window, in seconds: how long the buyer then has. */
  windowSeconds: number;
  /** Called once the mark is on chain. */
  onDone: () => void;
}

/**
 * Delivery mode: the seller's "Mark as delivered" on a funded payment.
 *
 * Marking starts the buyer's dispute window, can be done once and cannot be undone, so the
 * seller is told that and asked before anything is signed. The length of the window is the
 * payment's own, never a figure written here. The contract decides who may mark and when; its
 * refusal is shown as it gives it.
 */
export default function MarkDeliveredAction({ contractAddress, description, windowSeconds, onDone }: MarkDeliveredActionProps) {
  const t = useT();
  const { markDelivered } = useMarketplaceActions();
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shortDescription = description.length > 60 ? `${description.slice(0, 57)}…` : description;

  /** The contract's own refusals of a delivery mark, in words. Matched by name: see explainTransactionFailure. */
  const refusalInWords = (failure: any): string | null => {
    if (failure?.name !== 'ContractRefusedError') return null;
    switch (failure.reason?.name) {
      case 'OnlyOriginalSeller':
        return t('contractActions.markDeliveredNotSeller', { address: failure.from ?? t('transaction.unknownWallet') });
      case 'DeliveryAlreadyMarked':
        return t('contractActions.markDeliveredAlready');
      case 'CannotMarkDeliveredDuringDispute':
        return t('contractActions.markDeliveredInDispute');
      case 'CannotMarkDeliveredAfterPayoutTime':
        return t('contractActions.markDeliveredTooLate');
      case 'DeliveryModeOff':
        return t('contractActions.markDeliveredModeOff');
      default:
        return null;
    }
  };

  const confirm = async () => {
    setSending(true);
    setError(null);
    try {
      await markDelivered(contractAddress, {
        walletDescription: t('contractActions.markDeliveredPrompt', { description: shortDescription }),
        movesFunds: false,
      });
      setAsking(false);
      onDone();
    } catch (failure: any) {
      setError(explainTransactionFailure(failure, t) || refusalInWords(failure) || failure?.message || t('contractActions.markDeliveredFailed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => { setError(null); setAsking(true); }} className="w-full">
        {t('contractActions.markDelivered')}
      </Button>
      <Modal
        isOpen={asking}
        onClose={() => { if (!sending) setAsking(false); }}
        title={t('contractActions.markDeliveredTitle')}
        size="small"
      >
        <p className="text-sm text-gray-700">
          {t('contractActions.markDeliveredBody', { window: formatDuration(windowSeconds, t) })}
        </p>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end space-x-3 mt-6">
          <Button type="button" variant="outline" onClick={() => setAsking(false)} disabled={sending}>
            {t('contractActions.markDeliveredCancel')}
          </Button>
          <Button type="button" onClick={confirm} disabled={sending}>
            {sending ? (
              <>
                <LoadingSpinner className="w-4 h-4 mr-2" />
                {t('contractActions.markDeliveredSending')}
              </>
            ) : (
              t('contractActions.markDelivered')
            )}
          </Button>
        </div>
      </Modal>
    </>
  );
}
