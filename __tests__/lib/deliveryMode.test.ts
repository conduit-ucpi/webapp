import { deliveryStateOf, payoutTimeOf } from '@/lib/deliveryMode';

const BACKSTOP = 1_810_000_000;
const MARKED = 1_800_000_000;

describe('when a payment is paid out', () => {
  it('is its payout date when it is not in delivery mode', () => {
    expect(payoutTimeOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 0 })).toBe(BACKSTOP);
  });

  it('is the backstop while the seller has not marked delivery', () => {
    expect(payoutTimeOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200 })).toBe(BACKSTOP);
  });

  it("is the escrow's own payout time once delivery is marked", () => {
    expect(
      payoutTimeOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200, deliveredAt: MARKED, deliveryPayoutTime: MARKED + 259_200 })
    ).toBe(MARKED + 259_200);
  });

  it('is never worked out here from the window: only what the escrow reported is used', () => {
    // Delivery marked, but the payout time has not reached this record yet. The window is not
    // added to the mark by the app; the backstop stands until the escrow's figure arrives.
    expect(payoutTimeOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200, deliveredAt: MARKED })).toBe(BACKSTOP);
  });
});

describe('where a delivery-mode payment stands', () => {
  it('is not in the mode with a zero window', () => {
    expect(deliveryStateOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 0 })).toEqual({ mode: 'off' });
  });

  it('is waiting for the seller before delivery is marked', () => {
    expect(deliveryStateOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200 })).toEqual({
      mode: 'awaiting',
      windowSeconds: 259_200,
      backstop: BACKSTOP,
    });
  });

  it('is marked, with the time to dispute by, once the seller has marked it', () => {
    expect(
      deliveryStateOf({ expiryTimestamp: BACKSTOP, deliveryDisputeWindow: 259_200, deliveredAt: MARKED, deliveryPayoutTime: MARKED + 259_200 })
    ).toEqual({ mode: 'marked', deliveredAt: MARKED, disputeBy: MARKED + 259_200 });
  });
});
