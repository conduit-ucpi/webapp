/**
 * The payment summary a buyer reads before paying, for a payment in delivery mode.
 *
 * The payout date of such a payment is a backstop, not the day the buyer can dispute until. So
 * the summary says what actually happens: held until a fixed time after the seller marks it as
 * delivered, disputable from payment until then, a fixed
 * time to raise a dispute after that, and the backstop date if the seller never does. The
 * length of time is the payment's own.
 */
import { render } from '@testing-library/react';
import { screen } from '@testing-library/dom';

import ReviewRequest from '@/components/contracts/ReviewRequest';

const BACKSTOP = 1_810_000_000;
const base = {
  amount: '250',
  tokenSymbol: 'USDC',
  description: 'Oak table',
  payoutTimestamp: BACKSTOP,
  isInstantPayment: false,
  nextBody: null,
};
const backstopDate = new Date(BACKSTOP * 1000).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

describe('reviewing a payment in delivery mode', () => {
  it('says it is held until the window after the seller marks it as delivered, not until a date', () => {
    // dave, 4 Dec 2026: the money is held through the window, not only until the mark.
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={259_200} />);

    expect(screen.getByText('Held until')).toBeInTheDocument();
    expect(screen.getByText('72 hours after the seller marks it as delivered')).toBeInTheDocument();
    expect(screen.queryByText('Release')).toBeNull();
  });

  it("gives the time to raise a dispute from the payment's own window", () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={259_200} />);
    // dave, 4 Dec 2026: a dispute can be raised from the start, not only after the mark.
    expect(screen.getByText('Time to raise a dispute')).toBeInTheDocument();
    expect(screen.getByText('From payment until 72 hours after the seller marks it as delivered')).toBeInTheDocument();
  });

  it('gives a longer window as it is', () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={14 * 86_400} />);
    expect(screen.getByText('14 days after the seller marks it as delivered')).toBeInTheDocument();
    expect(screen.getByText('From payment until 14 days after the seller marks it as delivered')).toBeInTheDocument();
  });

  it('says when the seller is paid if they never mark it', () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={259_200} />);
    expect(screen.getByText('If the seller never marks it')).toBeInTheDocument();
    expect(screen.getByText(`Paid to the seller on ${backstopDate} unless you raise a dispute first`)).toBeInTheDocument();
  });

  it('says where the buyer will be told, when their email is known', () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={259_200} notifyEmail="buyer@example.com" />);
    expect(screen.getByText("How you'll know")).toBeInTheDocument();
    expect(screen.getByText("We'll email buyer@example.com when the seller marks it as delivered")).toBeInTheDocument();
  });

  it('says nothing about an email it does not have', () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={259_200} />);
    expect(screen.queryByText("How you'll know")).toBeNull();
  });
});

describe('reviewing a payment that is not in delivery mode', () => {
  it('shows the release date as before', () => {
    render(<ReviewRequest {...base} moneyFirst deliveryDisputeWindow={0} />);
    expect(screen.getByText('Release')).toBeInTheDocument();
    expect(screen.getByText(backstopDate)).toBeInTheDocument();
    expect(screen.queryByText('Held until')).toBeNull();
  });

  it('shows the release date when no window is given at all', () => {
    render(<ReviewRequest {...base} moneyFirst />);
    expect(screen.getByText('Release')).toBeInTheDocument();
  });
});
