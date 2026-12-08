/**
 * "Who pays the fee?" under the amount on /create and /pay. The fee always comes out of the escrow
 * amount; the toggle only says whether the typed figure is that amount (the seller bears the fee)
 * or what the seller is left with (the buyer bears it, and pays the larger escrow amount).
 */
import { fireEvent, render, screen } from '@testing-library/react';
import AmountGuidance from '@/components/contracts/AmountGuidance';
import PaymentTermsForm from '@/components/contracts/PaymentTermsForm';

const useFeeQuote = jest.fn((..._args: unknown[]) => ({ state: 'quoted', fee: 1 }));
jest.mock('../../../packages/whitelabel-sdk/src/hooks/useFeeQuote', () => ({ useFeeQuote: (...args: unknown[]) => useFeeQuote(...args) }));
jest.mock('@/components/ui/CurrencyAmountInput', () => () => null);
jest.mock('@/components/contracts/ReleaseDateField', () => () => null);
jest.mock('@/components/contracts/AdvancedOptions', () => () => null);

const QUOTE = { state: 'quoted' as const, fee: 1.010101, escrowAmount: '101.010101' };

const form = (props: Partial<React.ComponentProps<typeof PaymentTermsForm>> = {}) => (
  <PaymentTermsForm amount="100" onAmountChange={jest.fn()} payoutTimestamp={0} onPayoutTimestampChange={jest.fn()}
    description="" onDescriptionChange={jest.fn()} errors={{}} tokenSymbol="USDC" {...props} />
);

describe('the toggle', () => {
  beforeEach(() => useFeeQuote.mockClear());

  it('asks who pays the fee, me or them, and says which is chosen', () => {
    const onFeePayerChange = jest.fn();
    render(form({ feePayer: 'me', onFeePayerChange }));
    const group = screen.getByRole('radiogroup', { name: 'Who pays the fee?' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Me' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Them' })).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByRole('radio', { name: 'Them' }));
    expect(onFeePayerChange).toHaveBeenCalledWith('them');
  });

  it('is not offered where the page gives no way to change it', () => {
    render(form());
    expect(screen.queryByRole('radiogroup', { name: 'Who pays the fee?' })).toBeNull();
  });

  it('is not offered for the free test amount, which carries no fee', () => {
    render(form({ amount: '0.001', feePayer: 'me', onFeePayerChange: jest.fn() }));
    expect(screen.queryByRole('radiogroup', { name: 'Who pays the fee?' })).toBeNull();
  });
});

describe('the figures when the buyer pays the fee', () => {
  beforeEach(() => useFeeQuote.mockClear());

  it('shows the seller what the buyer pays and that they receive what they typed, from the quote given', () => {
    const { container } = render(
      <AmountGuidance amount="100" onUseTestAmount={jest.fn()} buyerPaysFee feeQuote={QUOTE} />,
    );
    expect(container.textContent).toContain('They pay');
    expect(container.textContent).toContain('$101.01');
    expect(container.textContent).toContain('You receive');
    expect(container.textContent).toContain('$100.00');
    expect(container.textContent).toContain('$1.01');
    // The page already asked; nothing is asked twice.
    expect(useFeeQuote.mock.calls.every(([amount]) => amount === null)).toBe(true);
  });

  it('shows the payer what they pay and that the seller receives what they typed', () => {
    const { container } = render(
      <AmountGuidance amount="100" onUseTestAmount={jest.fn()} payer buyerPaysFee feeQuote={QUOTE} />,
    );
    expect(container.textContent).toContain('You pay');
    expect(container.textContent).toContain('$101.01');
    expect(container.textContent).toContain('They receive');
    expect(container.textContent).toContain('$100.00');
  });

  it('waits for the quote before showing what the buyer pays', () => {
    const { container } = render(
      <AmountGuidance amount="100" onUseTestAmount={jest.fn()} buyerPaysFee feeQuote={{ state: 'loading' }} />,
    );
    expect(container.textContent).toContain('They pay');
    expect(container.textContent).not.toContain('$101.01');
  });
});
