import type { LandingPage } from './types';

/** /security. Search: "is crypto escrow safe". */
export const security: LandingPage = {
  path: '/security',
  search: 'is crypto escrow safe',
  seo: {
    title: 'Is Crypto Escrow Safe? How Stabledrop Protects a Payment',
    description: 'A crypto escrow service is as safe as whoever holds the money. With Stabledrop a public contract holds it and can pay only the buyer or the seller.',
    keywords: 'is crypto escrow safe, crypto escrow scam, safe crypto payment, non-custodial payment, smart contract payment security',
  },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Security', href: '/security' }],
  eyebrow: 'Security',
  heading: 'Is crypto escrow safe? It depends who holds the money',
  lead: 'A crypto escrow service is only as safe as the person or company holding the funds, and many scams work by posing as one. Stabledrop is built so that nobody holds them. Your payment sits in a public contract on Base that can pay the buyer or the seller and no one else, including us. This page explains what that protects you from, what it does not, and how to check a payment link before you pay.',
  sections: [
    {
      id: 'who-holds-the-money',
      heading: 'Who holds the money',
      body: 'With a traditional escrow service, a company takes your money and promises to pass it on. You are trusting its honesty, its solvency and its security. A fake escrow site, or a "trusted middleman" in a chat group, exploits exactly that trust: once the money is sent, it is gone.\n\nA Stabledrop protected payment works differently. The buyer\'s funds go straight from the buyer\'s wallet into a contract created for that one payment. The contract\'s code is published and verified on the blockchain. It has two possible destinations, the buyer and the seller, and no way to send funds anywhere else. Stabledrop never has custody, so there is nothing for us to lose, freeze or run off with.',
    },
    {
      id: 'what-can-happen',
      heading: 'What can happen to a payment',
      body: 'Only four things, and the contract enforces them.',
      table: {
        head: ['Event', 'What happens to the funds'],
        rows: [
          ['The payout date arrives with no dispute', 'They are released to the seller automatically.'],
          ['The buyer disputes before the payout date', 'They are frozen where they are. A dispute never moves money.'],
          ['Buyer and seller enter the same split', 'They are paid out on that split at once.'],
          ['The two cannot agree', 'They stay frozen until any two of the buyer, the seller and the Third Voter enter the same split.'],
        ],
      },
    },
    {
      id: 'disputes',
      heading: 'Who decides a dispute',
      body: 'No single person. The contract moves disputed funds when two of three parties agree: the buyer, the seller and a Third Voter. Buyer and seller can settle it themselves without anyone else. If they cannot, the Third Voter\'s vote counts only when it matches one of theirs.\n\nStabledrop provides a default Third Voter that follows [published rules](/dispute-policy), and the parties can name a different one. Whatever the outcome, the funds can go only to the buyer or the seller.',
    },
    {
      id: 'check-a-payment-link',
      heading: 'How to check a payment link is genuine',
      body: 'If someone sends you a link to pay, check these before funding it.\n\n1. **The address.** A Stabledrop page is on `stabledrop.me`. A partner site may show our checkout inside its own page; if you are unsure, open the link in its own tab and look at the address bar.\n2. **The terms.** The page shows the amount, who is being paid and the payout date before you pay. Read them. The payout date is how long you have to dispute.\n3. **What it asks for.** Paying never requires your wallet\'s recovery phrase or private key. Anyone who asks for either is stealing from you.\n4. **The contract.** Every payment uses the same published code. [The FAQ](/faq#how-can-i-verify-for) shows the contract address and how to check it yourself.\n\nIf anything looks wrong, do not pay, and write to [info@stabledrop.me](mailto:info@stabledrop.me).',
    },
    {
      id: 'what-we-cannot-do',
      heading: 'What we cannot do, by design',
      body: '- **Take the funds.** The contract has no path that pays Stabledrop a payment\'s balance.\n- **Freeze your account.** There is no account holding money. Each payment is its own contract.\n- **Leak card details.** There are none. A stablecoin payment is pushed by the buyer and signed on their own device.\n- **Stop payments in progress.** If our website vanished, every funded payment would still release on its payout date.\n\nThe code is open source at [github.com/conduit-ucpi](https://github.com/conduit-ucpi), so none of this has to be taken on trust.',
    },
    {
      id: 'what-it-does-not-protect',
      heading: 'What it does not protect you from',
      body: 'Being clear about the limits is part of being safe.\n\n- **Paying after the payout date has passed.** Once the seller is paid, the payment is final, like any stablecoin transfer.\n- **A payment set up with no waiting period.** That is allowed, and it means no recourse.\n- **Losing access to your own sign-in.** Your wallet is yours. Keep the email or Google account you sign in with secure.\n- **Illegal or sanctioned use.** We screen the wallets and email addresses involved in a payment against sanctions lists, as the [terms of service](/terms-of-service) describe.',
    },
  ],
  faq: [
    {
      id: 'is-crypto-escrow-safe',
      q: 'Is crypto escrow safe?',
      a: 'It depends on who holds the funds. A service that takes custody can fail or be an outright scam. An arrangement where a public contract holds the funds, and can pay only the buyer or the seller, removes that risk. Stabledrop is the second kind.',
    },
    {
      id: 'can-stabledrop-take-my-money',
      q: 'Can Stabledrop take my money?',
      a: 'No. The payment contract can pay the buyer or the seller and nobody else. You can read the verified code yourself, or have a developer or an AI assistant review it.',
    },
    {
      id: 'what-if-the-seller-disappears',
      q: 'What if the seller takes the payment and disappears?',
      a: 'The seller cannot take it before the payout date. If the goods do not arrive, dispute before that date and the funds are frozen.',
    },
    {
      id: 'what-if-stabledrop-shuts-down',
      q: 'What if Stabledrop shuts down?',
      a: 'Payments already funded carry on. The contracts run on the blockchain, not on our servers, so funds still release on the payout date.',
    },
    {
      id: 'has-the-code-been-audited',
      q: 'Has the contract code been checked?',
      a: 'The code is published, verified on-chain and open source, and we scan it with an independent tool. [The FAQ](/faq#how-can-i-verify-for) explains how to run the same scan yourself.',
    },
    {
      id: 'do-you-hold-my-keys',
      q: 'Do you hold my wallet\'s keys?',
      a: 'No. A wallet created when you sign in belongs to you, and you can export its key at any time. You can also connect a wallet you already have.',
    },
  ],
  actions: [
    { label: 'See a protected payment step by step', href: '/how-it-works' },
    { label: 'Read the dispute rules', href: '/dispute-policy' },
  ],
  related: ['/how-it-works/buyer-protection', '/compare/crypto-escrow', '/pricing', '/for/ai-agents'],
  updated: '2026-11-30',
};
