/**
 * /pay offers the free 0.001 test the same way /create does: a button under the amount that fills
 * it in. The payer does not get the seller's fee and "you receive" figures.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import AmountGuidance from '@/components/contracts/AmountGuidance';
import PaymentTermsForm from '@/components/contracts/PaymentTermsForm';

const useFeeQuote = jest.fn((..._args: unknown[]) => ({ state: 'quoted', fee: 1 }));
jest.mock('../../../packages/whitelabel-sdk/src/hooks/useFeeQuote', () => ({ useFeeQuote: (...args: unknown[]) => useFeeQuote(...args) }));
jest.mock('@/components/ui/CurrencyAmountInput', () => () => null);
jest.mock('@/components/contracts/ReleaseDateField', () => () => null);
jest.mock('@/components/contracts/AdvancedOptions', () => () => null);

const TEST = 'Send a free test instead';

describe('AmountGuidance for the payer', () => {
  beforeEach(() => useFeeQuote.mockClear());

  it('offers the free test before anything is typed, without talk of a fee', () => {
    const use = jest.fn();
    const { container } = render(<AmountGuidance amount="" onUseTestAmount={use} payer />);
    expect(container.textContent).toContain('Minimum $');
    expect(container.textContent).not.toContain('fee');
    fireEvent.click(screen.getByRole('button', { name: TEST }));
    expect(use).toHaveBeenCalledTimes(1);
  });

  it('says payments, not payment requests, start at the minimum, and offers the test', () => {
    const { container } = render(<AmountGuidance amount="0.5" onUseTestAmount={jest.fn()} payer />);
    expect(container.textContent).toContain('Payments start at $');
    expect(container.textContent).not.toContain('Payment requests');
    expect(screen.getByRole('button', { name: TEST })).toBeTruthy();
  });

  it('shows a valid amount no fee or "you receive", asks for no quote, and still offers the test', () => {
    const { container } = render(<AmountGuidance amount="25" onUseTestAmount={jest.fn()} payer />);
    expect(container.textContent).not.toContain('You receive');
    expect(container.textContent).not.toContain('Fee');
    expect(useFeeQuote.mock.calls.every(([amount]) => amount === null)).toBe(true);
    expect(screen.getByRole('button', { name: TEST })).toBeTruthy();
  });

  it('confirms the test amount as it does for the seller', () => {
    const { container } = render(<AmountGuidance amount="0.001" onUseTestAmount={jest.fn()} payer />);
    expect(container.textContent).toContain('Test payment — all fees waived');
  });

  it('leaves the seller view as it was: fee and "you receive"', () => {
    const { container } = render(<AmountGuidance amount="25" onUseTestAmount={jest.fn()} />);
    expect(container.textContent).toContain('You receive');
    expect(useFeeQuote.mock.calls.some(([amount]) => amount === 25)).toBe(true);
  });
});

describe('PaymentTermsForm on /pay', () => {
  it('fills in 0.001 when the payer presses the free-test button', () => {
    const onAmountChange = jest.fn();
    render(
      <PaymentTermsForm amount="" onAmountChange={onAmountChange} payoutTimestamp={0} onPayoutTimestampChange={jest.fn()}
        description="" onDescriptionChange={jest.fn()} errors={{}} tokenSymbol="USDC" showFeeGuidance={false} />,
    );
    fireEvent.click(screen.getByRole('button', { name: TEST }));
    expect(onAmountChange).toHaveBeenCalledWith('0.001');
  });
});
