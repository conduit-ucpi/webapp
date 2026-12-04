/**
 * Where a delivery-mode payment stands, as both parties read it on the dashboard.
 */
import { render } from '@testing-library/react';
import { screen } from '@testing-library/dom';

import DeliveryStatus from '@/components/contracts/DeliveryStatus';
import { formatDateTimeWithTZ } from '@/utils/validation';

const BACKSTOP = 1_810_000_000;
const MARKED = 1_800_000_000;

describe('the delivery status line', () => {
  it('says nothing for a payment that is not in delivery mode', () => {
    const { container } = render(<DeliveryStatus payment={{ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 0 }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("before the mark: held until the payment's own window after the mark, disputable until then, and the backstop date", () => {
    render(<DeliveryStatus payment={{ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200 }} />);
    const line = screen.getByTestId('delivery-status').textContent!;
    expect(line).toContain('Held until 72 hours after the seller marks it as delivered');
    expect(line).toContain('can raise a dispute at any time until then');
    expect(line).toContain(`paid to the seller on ${formatDateTimeWithTZ(BACKSTOP)}`);
  });

  it("after the mark: when it was marked and the escrow's own time to dispute by", () => {
    render(
      <DeliveryStatus
        payment={{ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200, deliveredAt: MARKED, deliveryPayoutTime: MARKED + 259_200 }}
      />
    );
    const line = screen.getByTestId('delivery-status').textContent!;
    expect(line).toContain(`Marked as delivered on ${formatDateTimeWithTZ(MARKED)}`);
    expect(line).toContain(`A dispute can be raised until ${formatDateTimeWithTZ(MARKED + 259_200)}`);
    expect(line).not.toContain(formatDateTimeWithTZ(BACKSTOP));
  });
});
