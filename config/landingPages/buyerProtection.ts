import type { LandingPage } from './types';

/** /how-it-works/buyer-protection. Search: "stablecoin payments buyer protection". */
export const buyerProtection: LandingPage = {
  path: '/how-it-works/buyer-protection',
  search: 'stablecoin payments buyer protection',
  seo: {
    title: 'Buyer Protection for Stablecoin Payments | Stabledrop',
    description: 'Stablecoin payments have no chargebacks, so what protects the buyer? A payout date and the right to dispute before it. How the protection works, step by step.',
    keywords: 'stablecoin payments buyer protection, crypto payments with buyer protection, stablecoin chargeback, usdc buyer protection',
  },
  breadcrumbs: [
    { label: 'Home', href: '/' },
    { label: 'How it works', href: '/how-it-works' },
    { label: 'Buyer protection', href: '/how-it-works/buyer-protection' },
  ],
  eyebrow: 'How it works',
  heading: 'Buyer protection for stablecoin payments: how it works without chargebacks',
  lead: 'A stablecoin payment has no chargeback: once it reaches the seller, only the seller can send it back. Buyer protection therefore has to happen before the money arrives. With Stabledrop the payment waits in a contract until a payout date, and the buyer can dispute at any time before it. A dispute freezes the funds until the two sides, or one of them and a Third Voter, agree how to split them.',
  sections: [
    {
      id: 'why-no-chargebacks',
      heading: 'Why stablecoins have no chargebacks',
      body: 'A card payment can be reversed because a bank sits in the middle and can pull the money back from the merchant. A stablecoin payment has no bank in the middle. The buyer sends the coins and the network records that they now belong to the seller.\n\nThat is good for sellers, who cannot be charged back months later, and it removes a whole category of card fraud. It leaves buyers with nothing if the goods never come. Protection has to be designed into the payment, because nothing outside it can provide any.',
    },
    {
      id: 'how-the-protection-works',
      heading: 'How the protection works',
      body: '1. **The payment has a payout date.** Both sides see it before the buyer pays. It is the date the seller will be paid.\n2. **The buyer pays into a contract, not to the seller.** The contract can pay only the buyer or the seller.\n3. **Until the payout date, the buyer can dispute.** They give a reason and suggest a refund amount. The funds freeze at once.\n4. **The seller responds.** They can accept the buyer\'s number or propose their own. Both see the same history.\n5. **When two parties enter the same split, the contract pays out on it.** That can be the buyer and the seller, or either one with the Third Voter.\n\nIf nobody disputes, the seller is paid on the payout date and the payment is final.',
    },
    {
      id: 'compared-with-a-chargeback',
      heading: 'Compared with a card chargeback',
      body: 'The two protect the buyer at different moments, and that changes who bears the cost.',
      table: {
        head: ['', 'Card chargeback', 'Dispute on a protected payment'],
        rows: [
          ['When the buyer can act', 'For months after paying', 'Until the payout date'],
          ['What happens to the money', 'Taken back from the seller', 'Frozen where it is'],
          ['Who decides', 'The card issuer', 'Two of three: buyer, seller, Third Voter'],
          ['Cost to the seller', 'A fee of $15–$25, win or lose', 'None'],
          ['Risk after the window closes', 'Continues for months', 'None: release is final'],
        ],
      },
    },
    {
      id: 'for-buyers',
      heading: 'If you are the buyer',
      body: '- **Read the payout date before you pay.** It is your deadline. If it falls before the goods could reasonably arrive, ask the seller for a later one.\n- **Dispute before the date, not after.** If something is wrong and time is short, raise the dispute first and talk second. A dispute can always be settled in the seller\'s favour later.\n- **Say what you want.** Propose a number: a full refund, or a part refund if you are keeping the goods.\n- **Keep evidence.** Messages, photographs and tracking details help if a Third Voter is needed.',
    },
    {
      id: 'for-sellers',
      heading: 'If you are the seller',
      body: 'A dispute cannot take money from you; it can only delay it. A buyer who disputes in bad faith gets nothing back unless you agree or a Third Voter sides with them, so there is little to gain from trying it on.\n\nKeep proof of delivery, answer disputes promptly, and set a payout date that gives the buyer time to receive what they bought. Once the date passes without a dispute, the payment cannot be reopened.',
    },
    {
      id: 'the-limits',
      heading: 'The limits',
      body: 'The protection covers the period up to the payout date and nothing after it. It does not judge quality by itself: whether goods were "as described" is for the buyer and seller to settle, with the Third Voter as the way out if they cannot. And a payment set up with no waiting period carries no protection at all.\n\nThe full rules, including how the default Third Voter reaches its vote, are in the [dispute rules](/dispute-policy).',
    },
  ],
  faq: [
    {
      id: 'do-stablecoin-payments-have-buyer-protection',
      q: 'Do stablecoin payments have buyer protection?',
      a: 'Not by themselves. A plain stablecoin transfer is final. Protection comes from how the payment is made: into a contract with a payout date and a right to dispute, as Stabledrop does.',
    },
    {
      id: 'can-i-get-a-refund',
      q: 'Can I get a refund on a stablecoin payment?',
      a: 'On a protected payment, yes, if you dispute before the payout date and a refund is agreed. On a plain transfer, only if the seller chooses to send the money back.',
    },
    {
      id: 'who-decides-a-dispute',
      q: 'Who decides a dispute?',
      a: 'No single person. The funds move when any two of the buyer, the seller and the Third Voter enter the same split.',
    },
    {
      id: 'how-long-do-i-have',
      q: 'How long does a buyer have to dispute?',
      a: 'Until the payout date, which is shown before paying. It is agreed for each payment, so check it every time.',
    },
    {
      id: 'what-if-the-seller-ignores-a-dispute',
      q: 'What if the seller ignores the dispute?',
      a: 'The funds stay frozen, so the seller is not paid by ignoring it. The Third Voter can then settle the dispute with the buyer.',
    },
    {
      id: 'does-a-dispute-cost-anything',
      q: 'Does raising a dispute cost anything?',
      a: 'No.',
    },
  ],
  actions: [
    { label: 'See a payment step by step', href: '/how-it-works' },
    { label: 'Read the dispute rules', href: '/dispute-policy' },
  ],
  related: ['/security', '/for/merchants/stablecoin-checkout', '/compare/crypto-escrow'],
  updated: '2026-11-30',
};
