import { ESCROW_COMPARISON, PRICING_COMPARISON } from '@/components/landing-test/content';
import type { LandingPage, LandingTable } from './types';

/** The homepage's comparison rows, as this template's table: one set of figures on the site. */
const comparison = (them: string, rows: ReadonlyArray<{ item: string; traditional: string; us: string }>): LandingTable => ({
  head: ['', them, 'Stabledrop'],
  rows: rows.map((row) => [row.item, row.traditional, row.us]),
});

/** /pricing. Search: "low fee crypto payment gateway". */
export const pricing: LandingPage = {
  path: '/pricing',
  search: 'low fee crypto payment gateway',
  seo: {
    title: 'Pricing: a Low-Fee Crypto Payment Gateway at 1% | Stabledrop',
    description: 'Stabledrop charges 1% per payment with a $0.30 minimum. No setup, monthly, chargeback or reserve costs, and network fees are covered.',
    keywords: 'low fee crypto payment gateway, crypto payment gateway fees, stablecoin payment fees, usdc payment fees, cheapest crypto payment processor',
  },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Pricing', href: '/pricing' }],
  eyebrow: 'Pricing',
  heading: 'A low-fee crypto payment gateway: 1% per payment, nothing else',
  lead: 'Stabledrop charges 1% of each payment, with a $0.30 minimum. That is the whole price. There is no setup cost, no monthly fee, no chargeback fee and no reserve, and we pay the network fee, so nobody needs ETH. The fee is taken when the payment is created, and the seller receives the rest.',
  sections: [
    {
      id: 'what-you-pay',
      heading: 'What a payment costs',
      body: 'The fee is the larger of 1% of the amount and $0.30. Three examples:',
      table: {
        head: ['Payment', 'Fee', 'Seller receives'],
        rows: [
          ['$20', '$0.30 (the minimum)', '$19.70'],
          ['$250', '$2.50', '$247.50'],
          ['$1,200', '$12.00', '$1,188.00'],
        ],
      },
    },
    {
      id: 'what-is-included',
      heading: 'What the 1% includes',
      body: '- **The payment contract.** Funds wait on Base until the payout date, and the buyer can dispute before then.\n- **Network fees.** We pay the gas for creating, funding and releasing the payment.\n- **Wallets.** Anyone who signs in with email or Google gets a wallet they own, and can export its key.\n- **Disputes.** Raising one costs nothing, and there is no chargeback fee.\n- **Checkout, payment requests, the API and the MCP server.** All the ways to take or make a payment cost the same 1%.\n\nA real payment of $0.001 is free, so you can test the whole flow before using it for anything that matters.',
    },
    {
      id: 'compared-with-cards',
      heading: 'Compared with card payments',
      body: 'A card processor charges for the payment and then for everything around it. The figures below are the ones used in our [merchant savings calculator](/merchant-savings-calculator), where you can enter your own volumes.',
      table: comparison('Card processor', PRICING_COMPARISON),
    },
    {
      id: 'compared-with-escrow',
      heading: 'Compared with a traditional escrow service',
      body: 'An escrow company holds the money itself, which is why it needs a licence, staff to approve each release, and fees to match. Stabledrop is not an escrow company and never holds the funds: a contract does, and it can pay only the buyer or the seller. [Escrow.com alternatives](/compare/escrow-com) puts real fees side by side.',
      table: comparison('Traditional escrow', ESCROW_COMPARISON),
    },
    {
      id: 'on-a-real-sale',
      heading: 'What that means on a real sale',
      body: 'Take a $250 online sale. A card processor charging between 1.5% and 3.5% plus $0.30 takes between $4.05 and $9.05, and the seller usually waits two or three days for the money. If the buyer later disputes the charge with their bank, the seller pays a chargeback fee of $15 to $25 on top, win or lose.\n\nThe same sale through Stabledrop costs $2.50. The seller is paid on the payout date both sides agreed, and a dispute can only happen before that date, so a payment that has been released cannot be clawed back.\n\nThe saving grows with the size of the payment, because nothing is added per transaction. It shrinks on very small payments, where the $0.30 minimum applies: on a $10 sale the fee is 3%. Stabledrop is built for payments worth protecting, not for a cup of coffee.',
    },
    {
      id: 'who-it-suits',
      heading: 'Who this pricing suits',
      body: '- **Sellers who lose money to chargebacks or reserves.** The fee replaces the processing charge, the chargeback fees and the cash held back.\n- **Businesses that card processors turn away.** There is no application, so there is no approval to lose.\n- **People paying or being paid across borders.** The fee is the same for any two countries.\n- **Buyers and sellers who have never dealt with each other.** 1% buys a payout date and the right to dispute before it.\n\nIf your customers do not hold stablecoins and will not get them, the price is beside the point: this will not suit you yet.',
    },
    {
      id: 'costs-outside-our-fee',
      heading: 'Costs that are not ours',
      body: 'Two costs sit outside the 1% and depend on your own choices.\n\n- **Getting stablecoins.** A buyer who has none buys them from an exchange or an on-ramp, which sets its own price.\n- **Turning stablecoins into bank money.** A seller who wants dollars in a bank account uses an exchange to convert. [The FAQ](/faq#how-do-i-turn-stablecoins) explains the usual routes and what they cost.\n\nNeither is charged by Stabledrop, and a seller who keeps stablecoins pays neither.',
    },
  ],
  faq: [
    {
      id: 'who-pays-the-fee',
      q: 'Who pays the fee, the buyer or the seller?',
      a: 'It comes out of the payment. The buyer pays the agreed amount and the seller receives that amount less the fee. A seller who wants a set figure prices the fee in.',
    },
    {
      id: 'is-there-a-monthly-fee',
      q: 'Is there a monthly fee or a minimum volume?',
      a: 'No. There is nothing to pay unless a payment is made.',
    },
    {
      id: 'what-does-a-dispute-cost',
      q: 'What does a dispute cost?',
      a: 'Nothing. There is no chargeback fee and no charge for raising or settling a dispute.',
    },
    {
      id: 'are-there-gas-fees',
      q: 'Are there gas fees?',
      a: 'Not for you. Stabledrop pays the network fees on Base, so buyers and sellers only ever handle the stablecoin.',
    },
    {
      id: 'can-i-try-it-free',
      q: 'Can I try it without paying?',
      a: 'Yes. A payment of $0.001 carries no fee, and it is a real payment on the live system, so it shows you everything a larger one would.',
    },
    {
      id: 'do-partners-pay-the-same',
      q: 'Is the price the same through a plugin, the API or an agent?',
      a: 'Yes. Checkout, payment requests, the API and the MCP server all charge the same 1% with a $0.30 minimum.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'Work out your saving', href: '/merchant-savings-calculator' },
  ],
  related: ['/compare/escrow-com', '/for/merchants', '/security', '/for/ai-agents'],
  updated: '2026-11-30',
};
