/**
 * Delivery mode: the seller marks a funded payment as delivered. It starts the buyer's dispute
 * window, it can be done once and it cannot be undone, so the seller is told all of that and
 * asked before anything is signed.
 */
import { render } from '@testing-library/react';
import { screen, fireEvent, waitFor } from '@testing-library/dom';

const markDelivered = jest.fn();
jest.mock('@/hooks/useMarketplaceActions', () => ({
  useMarketplaceActions: () => ({ markDelivered }),
  ContractRefusedError: class ContractRefusedError extends Error {},
}));

import MarkDeliveredAction from '@/components/contracts/MarkDeliveredAction';

const ESCROW = '0x7b0e8Fa36cF4E8AE5416F759692759ae7745F51B';
const HOURS_72 = 259_200;

const show = (onDone = jest.fn(), windowSeconds = HOURS_72) => {
  render(<MarkDeliveredAction contractAddress={ESCROW} description="Oak table" windowSeconds={windowSeconds} onDone={onDone} />);
  return onDone;
};
const open = () => fireEvent.click(screen.getByRole('button', { name: 'Mark as delivered' }));
const confirmButton = () => screen.getAllByRole('button', { name: 'Mark as delivered' }).slice(-1)[0];

beforeEach(() => {
  markDelivered.mockReset();
  markDelivered.mockResolvedValue('0xhash');
});

describe('marking a payment as delivered', () => {
  it('sends nothing until the seller has been told what it does and has confirmed', () => {
    show();
    open();

    expect(markDelivered).not.toHaveBeenCalled();
    expect(screen.getByText('Mark this order as delivered?')).toBeInTheDocument();
  });

  it("tells the seller how long the buyer then has, from the payment's own window", () => {
    show();
    open();
    expect(screen.getByText(/They then have 72 hours to raise a dispute/)).toBeInTheDocument();
  });

  it('gives a longer window in days', () => {
    show(jest.fn(), 14 * 86_400);
    open();
    expect(screen.getByText(/They then have 14 days to raise a dispute/)).toBeInTheDocument();
  });

  it('tells the seller it can be done once and cannot be undone', () => {
    show();
    open();
    expect(screen.getByText(/You can do this once, and it cannot be undone/)).toBeInTheDocument();
  });

  it("marks the payment on confirmation, naming it on the wallet's own screen", async () => {
    const onDone = show();
    open();
    fireEvent.click(confirmButton());

    await waitFor(() => expect(markDelivered).toHaveBeenCalledTimes(1));
    expect(markDelivered).toHaveBeenCalledWith(ESCROW, {
      walletDescription: 'Mark the payment for "Oak table" as delivered. Nothing is sent from your wallet.',
      movesFunds: false,
    });
    await waitFor(() => expect(onDone).toHaveBeenCalled());
  });

  it('cancelling sends nothing', () => {
    show();
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(markDelivered).not.toHaveBeenCalled();
    expect(screen.queryByText('Mark this order as delivered?')).toBeNull();
  });

  it.each([
    ['OnlyOriginalSeller', 'Only the seller named when this payment was created can mark it as delivered. You are signed in as 0xNotTheSeller.'],
    ['DeliveryAlreadyMarked', 'This payment has already been marked as delivered.'],
    ['CannotMarkDeliveredDuringDispute', 'A dispute is open on this payment, so it cannot be marked as delivered.'],
    ['CannotMarkDeliveredAfterPayoutTime', 'The payout time has passed, so there is nothing left to mark. You can collect the funds.'],
    ['DeliveryModeOff', 'This payment is not in delivery mode, so it has no delivery to mark.'],
  ])("says in words why the contract refused with %s", async (name, words) => {
    const refusal = Object.assign(new Error('execution reverted'), {
      name: 'ContractRefusedError',
      reason: { name, args: [] },
      from: '0xNotTheSeller',
    });
    markDelivered.mockRejectedValue(refusal);
    const onDone = show();
    open();
    fireEvent.click(confirmButton());

    expect(await screen.findByText(words)).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("shows the contract's reason when it refuses, and does not report success", async () => {
    markDelivered.mockRejectedValue(new Error('Only the seller named on this payment can mark it as delivered.'));
    const onDone = show();
    open();
    fireEvent.click(confirmButton());

    expect(await screen.findByText('Only the seller named on this payment can mark it as delivered.')).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });
});
