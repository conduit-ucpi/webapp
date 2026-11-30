import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const AGENTS = { label: 'For AI agents', href: '/for/ai-agents' };
const COMPARE = { label: 'Compare', href: '/compare' };
const HOW = { label: 'How it works', href: '/how-it-works' };
const UPDATED = '2026-11-30';

/** /for/ai-agents/ap2-protocol. Search: "ap2 protocol". */
export const ap2Protocol: LandingPage = {
  path: '/for/ai-agents/ap2-protocol',
  search: 'ap2 protocol',
  seo: {
    title: 'The AP2 Protocol, and a Working Settlement for It | Stabledrop',
    description: 'What the AP2 protocol is, what its mandates and receipts do, and how Stabledrop settles a payment into a contract and returns a receipt in AP2\'s own format.',
    keywords: 'ap2 protocol, ap2 mandates, agent payments protocol, ap2 receipt, ap2 implementation',
  },
  breadcrumbs: [HOME, AGENTS, { label: 'AP2 protocol', href: '/for/ai-agents/ap2-protocol' }],
  eyebrow: 'For AI agents',
  heading: 'The AP2 protocol in plain terms, and where settlement fits',
  lead: 'AP2, the Agent Payments Protocol, is a standard for proving that an AI agent was allowed to make a purchase. It describes signed mandates that record what a person asked for and approved, and a receipt for what happened. It does not move money and does not say what happens if the purchase was a mistake. Stabledrop is a settlement service that fits underneath it: it puts the payment into a contract with a dispute window and returns a receipt in AP2\'s format.',
  sections: [
    {
      id: 'the-problem-ap2-solves',
      heading: 'The problem AP2 solves',
      body: 'When a person clicks "buy", the merchant and the bank can assume the person meant it. When an agent does, nobody can. Was the agent told to buy this? Up to what price? From this seller?\n\nAP2 answers with evidence. A person\'s instructions and approvals are captured as mandates, each one signed, so that anyone further down the line can check them without trusting the agent\'s word.',
    },
    {
      id: 'mandates-and-receipts',
      heading: 'Mandates and receipts',
      body: 'The protocol is built from a few signed objects.',
      table: {
        head: ['Object', 'What it records', 'Who relies on it'],
        rows: [
          ['Intent mandate', 'What the person asked the agent to do, and within what limits', 'The merchant, to know the agent has authority'],
          ['Checkout mandate', 'The specific purchase that was approved', 'The payment provider, to know what is being paid for'],
          ['Payment mandate', 'The payment itself, tied to that checkout', 'Whoever settles the payment'],
          ['Receipt', 'That the payment succeeded or failed', 'Everyone, afterwards'],
        ],
      },
    },
    {
      id: 'what-is-missing',
      heading: 'What the protocol leaves open',
      body: 'AP2 standardises who authorised what. It stops at settlement. A receipt can say "success" or "error", and neither leaves room for "paid, but the buyer may yet object".\n\nThat matters because authority is not the same as a good outcome. An agent can hold a perfectly valid mandate and still buy something that never arrives. With a card underneath, the card\'s chargeback rules fill the gap. With a stablecoin underneath, nothing does, unless the payment is made to wait.',
    },
    {
      id: 'how-stabledrop-fits',
      heading: 'How Stabledrop fits under AP2',
      body: 'Stabledrop takes a payment and settles it into a non-custodial contract on Base that a named person can dispute for a stated period. It then signs a statement of what happened in AP2\'s receipt format, so software that already verifies AP2 receipts reads it without changes.\n\nTwo details are worth knowing if you are building on it.\n\n- **The payment address comes from the terms.** Token, buyer, seller, amount, payout date and Third Voter determine the address, so a payer can sign for a destination before anything exists there.\n- **Mandates are yours to verify.** Stabledrop does not check a mandate chain. If you pass one, checking it remains the caller\'s job.\n\nThe [API reference](https://api.stabledrop.me/api/ap2/settle/doc) has the request and receipt formats, and the service is open source.',
    },
  ],
  faq: [
    {
      id: 'what-is-the-ap2-protocol',
      q: 'What is the AP2 protocol?',
      a: 'The Agent Payments Protocol: an open standard, published by Google with payments partners, for proving what a person authorised an AI agent to buy.',
    },
    {
      id: 'does-ap2-move-money',
      q: 'Does AP2 move money?',
      a: 'No. It carries the authorisation and the receipt. The payment itself is made by a card, a bank transfer or a stablecoin transfer.',
    },
    {
      id: 'what-is-a-mandate',
      q: 'What is an AP2 mandate?',
      a: 'A signed record of consent: what the person asked for, the checkout they approved, or the payment that followed.',
    },
    {
      id: 'can-an-ap2-payment-be-disputed',
      q: 'Can an AP2 payment be disputed?',
      a: 'The protocol has no dispute step. Whether a payment can be disputed depends on how it was settled. Settled through Stabledrop, it can be, until the payout date.',
    },
  ],
  actions: [
    { label: 'How agents pay with Stabledrop', href: '/for/ai-agents' },
    { label: 'x402 compared with AP2', href: '/for/ai-agents/x402-vs-ap2' },
  ],
  related: ['/for/ai-agents/x402-vs-ap2', '/for/ai-agents/mcp-payments', '/for/ai-agents/agent-payment-disputes'],
  updated: UPDATED,
};

/** /for/ai-agents/agent-payment-disputes. Search: "agentic payments fraud". */
export const agentPaymentDisputes: LandingPage = {
  path: '/for/ai-agents/agent-payment-disputes',
  search: 'agentic payments fraud',
  seo: {
    title: 'Agentic Payments Fraud and Disputes: Who Pays? | Stabledrop',
    description: 'When an AI agent buys the wrong thing or is tricked into paying, who bears the loss? The new kinds of agentic payments fraud, and how a human veto limits them.',
    keywords: 'agentic payments fraud, ai agent payment disputes, agentic commerce chargeback, ai agent fraud, prompt injection payment',
  },
  breadcrumbs: [HOME, AGENTS, { label: 'Agent payment disputes', href: '/for/ai-agents/agent-payment-disputes' }],
  eyebrow: 'For AI agents',
  heading: 'Agentic payments fraud: what happens when an agent pays the wrong person',
  lead: 'Agentic payments fraud is fraud aimed at the agent instead of the person. The agent is persuaded, by a fake listing, a doctored web page or a hidden instruction, to pay someone it should not. If the payment is final, the loss is too. The most direct defence is to keep a person\'s veto: the agent pays into a contract, and the person it acts for can dispute until the payout date.',
  sections: [
    {
      id: 'new-ways-to-go-wrong',
      heading: 'New ways for a payment to go wrong',
      body: 'A person shopping online can be fooled. An agent can be fooled differently, and faster.',
      table: {
        head: ['What happens', 'How it works', 'Why it is new'],
        rows: [
          ['Hidden instructions', 'Text on a page tells the agent to pay a different address or add an item', 'A person would never see or obey it'],
          ['Convincing fakes at scale', 'A fake store is tuned to what agents look for, not what people do', 'No human eye checks whether it looks right'],
          ['Honest mistakes', 'The agent misreads the request: wrong quantity, wrong seller, wrong date', 'Nobody was there to catch it at the moment of purchase'],
          ['Runaway spending', 'A loop or a retry pays several times', 'An agent does not get tired or suspicious'],
        ],
      },
    },
    {
      id: 'who-bears-the-loss',
      heading: 'Who bears the loss today',
      body: 'With cards, the chargeback system has an answer of sorts, though it was designed around a cardholder claiming they did not make a purchase. "My agent made it, with my permission, and it was wrong" is an awkward fit, and the rules are still being worked out.\n\nWith stablecoins there is no such system. A transfer the agent was authorised to make is simply made. If it went to a fraudster, the person\'s only route is to ask for it back.\n\nSo for stablecoin payments the protection has to be built into how the payment is made.',
    },
    {
      id: 'the-human-veto',
      heading: 'The human veto',
      body: 'Controls before payment help: spending limits, approved sellers, a confirmation step. They all fail the same way, which is that the agent was within its limits and the purchase was still wrong.\n\nA veto after payment catches what those miss. With Stabledrop the agent\'s payment sits in a contract until a payout date. The person, named as the buyer, receives the agent\'s report and can dispute anything that looks wrong before then. The agent itself cannot dispute, and cannot waive the person\'s right to.\n\nThis also changes what fraud is worth. Someone who tricks an agent into paying them gets nothing until the payout date, and nothing at all if the person notices first.',
    },
    {
      id: 'practical-steps',
      heading: 'Practical steps for anyone deploying a paying agent',
      body: '- **Name the person as buyer, never the agent.** The right to dispute should sit with whoever bears the loss.\n- **Match the window to the purchase.** Long enough for delivery and for the person to read the report.\n- **Have the agent report every payment,** with the seller, the amount and the payout date.\n- **Keep instant payment for trivial amounts only.** A payment with no waiting period has no recourse.\n- **Treat text from the web as untrusted.** An instruction found on a page is not an instruction from the person.',
    },
  ],
  faq: [
    {
      id: 'what-is-agentic-payments-fraud',
      q: 'What is agentic payments fraud?',
      a: 'Fraud that works by deceiving an AI agent that can pay, for example with a fake seller or instructions hidden in a web page, so that it sends money where it should not.',
    },
    {
      id: 'can-an-agent-payment-be-charged-back',
      q: 'Can a payment made by an AI agent be charged back?',
      a: 'On a card, possibly, under rules still being settled. A stablecoin payment has no chargeback; it can be disputed only if it was made into a contract with a dispute window.',
    },
    {
      id: 'who-can-dispute-with-stabledrop',
      q: 'With Stabledrop, who can dispute an agent\'s payment?',
      a: 'Only the buyer named when the payment was prepared, which should be the person the agent acts for.',
    },
    {
      id: 'does-a-veto-slow-the-agent-down',
      q: 'Does a human veto slow the agent down?',
      a: 'No. The payment is committed at once and the seller can see it. Only the release waits.',
    },
  ],
  actions: [
    { label: 'How agents pay with Stabledrop', href: '/for/ai-agents' },
    { label: 'Set up the MCP server', href: '/plugins#mcp' },
  ],
  related: ['/for/ai-agents', '/for/ai-agents/x402-refunds', '/for/ai-agents/ap2-protocol'],
  updated: UPDATED,
};

/** /compare/stripe-for-high-risk. Search: "stripe alternatives high risk". */
export const stripeForHighRisk: LandingPage = {
  path: '/compare/stripe-for-high-risk',
  search: 'stripe alternatives high risk',
  seo: {
    title: 'Stripe Alternatives for High-Risk Businesses | Stabledrop',
    description: 'Dropped by Stripe, or expecting to be? The three kinds of Stripe alternative for a high-risk business compared: what each costs and what each can take from you.',
    keywords: 'stripe alternatives high risk, stripe alternative for high risk business, high risk stripe alternative, stripe closed my account',
  },
  breadcrumbs: [HOME, COMPARE, { label: 'Stripe for high-risk', href: '/compare/stripe-for-high-risk' }],
  eyebrow: 'Compare',
  heading: 'Stripe alternatives for high-risk businesses: the three kinds compared',
  lead: 'Stripe is built for businesses it can approve automatically, and it restricts many trades outright. A high-risk business that needs an alternative has three kinds to choose from: a specialist high-risk merchant account, an offshore or aggregator account, or a payment method with no processor at all, such as stablecoins. They differ most in what they can hold back from you. Stabledrop is the third kind, and it works best alongside one of the others.',
  sections: [
    {
      id: 'the-three-kinds',
      heading: 'The three kinds of alternative',
      body: 'Listicles tend to rank a dozen brands. It is more useful to see which kind each belongs to, because the kind decides the trade-offs.',
      table: {
        head: ['', 'Specialist high-risk account', 'Offshore or aggregator account', 'Stablecoin payments (Stabledrop)'],
        rows: [
          ['What customers pay with', 'Cards', 'Cards', 'USDC or USDT'],
          ['Getting approved', 'An application with documents, days to weeks', 'Quicker, less scrutiny', 'No application'],
          ['Typical cost', 'Well above standard card rates, plus fees', 'Higher still', '1%, $0.30 minimum'],
          ['Reserve', 'Common', 'Common', 'None'],
          ['Chargebacks', 'Yes, with a threshold you must stay under', 'Yes', 'None'],
          ['Can your funds be held?', 'Yes', 'Yes', 'No: we never have them'],
          ['Reach', 'Every card-holder', 'Every card-holder', 'People willing to pay in stablecoins'],
        ],
      },
    },
    {
      id: 'why-stripe-drops-businesses',
      heading: 'Why Stripe drops businesses it first accepted',
      body: 'Stripe lets most businesses start taking payments immediately and reviews them afterwards. That is why so many high-risk merchants have the same story: weeks of smooth trading, then a closure notice and a hold on the balance.\n\nIt is not personal and it is seldom reversible. Stripe publishes a list of restricted businesses, and its banking partners require it to enforce the list. If your trade is on it, a specialist processor or a different payment method is the only durable answer.',
    },
    {
      id: 'choosing',
      heading: 'How to choose',
      body: '- **If nearly all your customers pay by card,** you need a card processor, so a specialist high-risk account is the base. Budget for the rate and the reserve.\n- **If you have been closed more than once,** add a channel that cannot be closed. This is where stablecoin payments fit.\n- **If your customers already hold crypto,** as in several of these trades, stablecoin payments can carry a real share of sales at a fraction of the cost.\n\nThe mistake is depending on a single channel. A second one costs nothing to keep ready if it has no monthly fee.',
    },
    {
      id: 'what-stabledrop-is-and-is-not',
      heading: 'What Stabledrop is and is not',
      body: 'It is not a card processor and cannot take a card payment. It lets a customer pay in stablecoins into a contract that releases to you on a payout date, with a dispute window before it and no chargebacks after.\n\nIt has no underwriting, because it holds no funds. It does have terms: goods must be lawful where both you and the customer are, and parties are screened against sanctions lists. [High-risk payments](/for/merchants/high-risk-payments) goes through it trade by trade.',
    },
  ],
  faq: [
    {
      id: 'what-is-the-best-stripe-alternative-for-high-risk',
      q: 'What is the best Stripe alternative for a high-risk business?',
      a: 'For card payments, a specialist high-risk merchant account that accepts your trade. For a channel nobody can close, a stablecoin payment method. Most high-risk businesses are best served by both.',
    },
    {
      id: 'can-i-get-my-stripe-funds-back',
      q: 'Stripe closed my account. Can I get my funds?',
      a: 'Usually yes, after a holding period set by Stripe. [Why processors hold funds](/for/merchants/no-account-freezes) explains what to do meanwhile.',
    },
    {
      id: 'is-stabledrop-a-merchant-account',
      q: 'Is Stabledrop a merchant account?',
      a: 'No. There is no account and no balance. Each sale is a separate payment that goes to your own wallet on its payout date.',
    },
  ],
  actions: [
    { label: 'High-risk payments by trade', href: '/for/merchants/high-risk-payments' },
    { label: 'Add a checkout', href: '/integrate' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/no-account-freezes', '/compare'],
  updated: UPDATED,
};

/** /compare/direct-crypto-transfers. Search: "is it safe to send money to a crypto address". */
export const directCryptoTransfers: LandingPage = {
  path: '/compare/direct-crypto-transfers',
  search: 'is it safe to send money to a crypto address',
  seo: {
    title: 'Is It Safe to Send Money to a Crypto Address? | Stabledrop',
    description: 'Sending crypto straight to someone\'s address is final: no bank, no reversal. When that is fine, when it is not, and how a payment with a payout date differs.',
    keywords: 'is it safe to send money to a crypto address, send crypto to a stranger, crypto transfer scam, can a crypto transfer be reversed',
  },
  breadcrumbs: [HOME, COMPARE, { label: 'Direct crypto transfers', href: '/compare/direct-crypto-transfers' }],
  eyebrow: 'Compare',
  heading: 'Is it safe to send money to a crypto address? Only if you already trust the person',
  lead: 'Sending crypto to an address is safe in the sense that it will arrive, and unsafe in the sense that it can never be called back. The network does exactly what you told it to. So a direct transfer is fine when you know and trust whoever owns the address, and risky when you are paying a stranger for something not yet delivered. For that second case, pay in a way that waits.',
  sections: [
    {
      id: 'what-final-means',
      heading: 'What "final" means',
      body: 'A bank transfer or card payment passes through institutions that can, in some circumstances, reverse it. A crypto transfer passes through none. Once it is confirmed, the coins belong to whoever controls the receiving address, and no company, including the one that made your wallet, can undo it.\n\nThree things follow. A mistyped or wrong-network address can lose the money. A payment to a scammer is gone. And anyone who contacts you afterwards promising to recover it, for a fee, is running a second scam.',
    },
    {
      id: 'when-direct-is-fine',
      heading: 'When a direct transfer is fine, and when it is not',
      body: 'The question is whether you would lose anything if the other person did nothing further.',
      table: {
        head: ['Situation', 'Send directly?'],
        rows: [
          ['Moving funds between your own wallets', 'Yes. Send a small test amount first'],
          ['Paying someone you know and trust', 'Yes'],
          ['Paying for something you have already received', 'Yes'],
          ['Paying a business you have used before', 'Usually'],
          ['Paying a stranger for goods not yet delivered', 'No. Use a payment that waits'],
          ['Sending funds to "verify" or "unlock" something', 'Never. This is always a scam'],
        ],
      },
    },
    {
      id: 'a-payment-that-waits',
      heading: 'The alternative: a payment that waits',
      body: 'A protected payment sends stablecoins to a contract instead of to the person. The contract pays them on an agreed payout date. Until then you can dispute, which freezes the funds, and they are released only when two of you, the seller and a Third Voter agree how to split them.\n\nThe other person loses nothing by this if they are honest: they can see the money is committed and they are paid on the date. Someone who refuses any arrangement except "send it to my address now" is telling you something.',
    },
    {
      id: 'if-you-do-send-directly',
      heading: 'If you do send directly',
      body: '- **Copy and paste the address,** then check the first and last few characters. Never retype it.\n- **Check the network.** The same coin exists on several, and funds sent on the wrong one are usually lost.\n- **Send a small amount first** and confirm it arrived before sending the rest.\n- **Be wary of an address that arrives by message or email.** Confirm it through a second channel.\n- **Never share a recovery phrase or private key.** Nobody needs them to receive a payment from you.',
    },
  ],
  faq: [
    {
      id: 'can-a-crypto-transfer-be-reversed',
      q: 'Can a crypto transfer be reversed?',
      a: 'No. Only the recipient can send it back.',
    },
    {
      id: 'can-someone-steal-from-my-address',
      q: 'Is it safe to give someone my crypto address?',
      a: 'Yes. An address can only receive. What must stay secret is the recovery phrase or private key.',
    },
    {
      id: 'what-if-i-sent-to-a-scammer',
      q: 'I sent crypto to a scammer. What can I do?',
      a: 'Report it to the police and to the exchange you bought from, in case the funds can be traced. Do not pay anyone who offers to recover them.',
    },
    {
      id: 'how-is-a-protected-payment-different',
      q: 'How is a protected payment different from sending directly?',
      a: 'The funds go to a contract and reach the other person on a payout date, and you can dispute before it. See [buyer protection](/how-it-works/buyer-protection).',
    },
  ],
  actions: [
    { label: 'How buyer protection works', href: '/how-it-works/buyer-protection' },
    { label: 'Request a payment', href: '/create' },
  ],
  related: ['/how-it-works/buyer-protection', '/security', '/compare/crypto-escrow'],
  updated: UPDATED,
};

/** /how-it-works/dispute-resolution. Search: "how are crypto payment disputes resolved". */
export const disputeResolution: LandingPage = {
  path: '/how-it-works/dispute-resolution',
  search: 'how are crypto payment disputes resolved',
  seo: {
    title: 'How Disputes Are Resolved on a Protected Payment | Stabledrop',
    description: 'A dispute freezes the money and two of three parties release it: buyer, seller and Third Voter. A plain-language walk through the stages, with examples.',
    keywords: 'crypto payment dispute resolution, smart contract dispute, how are payment disputes resolved, third voter',
  },
  breadcrumbs: [HOME, HOW, { label: 'Dispute resolution', href: '/how-it-works/dispute-resolution' }],
  eyebrow: 'How it works',
  heading: 'How a dispute is resolved, in plain language',
  lead: 'A dispute on a Stabledrop payment does one thing straight away: it freezes the money in the contract. From then on the funds can move only when two of three parties enter the same split, the buyer, the seller and the Third Voter. Most disputes end with the buyer and seller agreeing between themselves. This page walks through the stages; the binding text is the [dispute rules](/dispute-policy).',
  sections: [
    {
      id: 'the-stages',
      heading: 'The stages of a dispute',
      body: '1. **The buyer raises it,** at any time before the payout date, with a comment and a proposed refund. The funds freeze.\n2. **The seller is told by email** and sees the same case in their dashboard.\n3. **Each side can propose a split,** as often as they like, with comments. Both see the whole history.\n4. **If their numbers match, it is over.** The contract pays out on that split at once.\n5. **If they cannot agree, the Third Voter votes.** The funds move as soon as its vote matches either side\'s.',
    },
    {
      id: 'what-a-split-is',
      heading: 'What "a split" means',
      body: 'Every proposal is a single figure: how much of the payment goes back to the buyer. The rest goes to the seller. That covers every outcome.',
      table: {
        head: ['Situation', 'A typical split'],
        rows: [
          ['Nothing was delivered', 'All of it back to the buyer'],
          ['Delivered and fine; the dispute was a mistake', 'All of it to the seller'],
          ['Delivered, but one item of three was damaged', 'About a third back to the buyer'],
          ['Delivered late, and the buyer accepts it with a discount', 'A small share back to the buyer'],
          ['Goods are being returned', 'Held frozen until the seller has them, then all back to the buyer'],
        ],
      },
    },
    {
      id: 'the-third-voter',
      heading: 'The Third Voter',
      body: 'The Third Voter exists so that a dispute cannot stay frozen for ever when one side stops answering. It has one power: to enter a split. Its vote has effect only when it matches the buyer\'s or the seller\'s, and whatever the result, the money goes to the buyer and the seller and nowhere else.\n\nStabledrop provides a default Third Voter, which reaches its vote by the published rules. The two parties can name someone else instead: an email address is enough. Nobody at Stabledrop can decide a dispute alone, and nobody can direct funds to a third party.',
    },
    {
      id: 'evidence',
      heading: 'What helps a dispute end quickly',
      body: '- **A clear description on the payment.** What was being bought, and by when.\n- **Proof of sending and delivery.** Tracking numbers and photographs.\n- **Messages between the two of you,** kept in one place.\n- **A reasonable first offer.** Disputes that open with a fair number usually close on it.\n\nThere is no fee for a dispute and no penalty for raising one, so it is better to dispute in time and settle later than to miss the payout date while talking.',
    },
  ],
  faq: [
    {
      id: 'how-long-does-a-dispute-take',
      q: 'How long does a dispute take?',
      a: 'It ends the moment two parties enter the same split. That can be minutes if buyer and seller agree. There is no fixed timetable.',
    },
    {
      id: 'can-a-dispute-be-raised-after-payout',
      q: 'Can a dispute be raised after the payout date?',
      a: 'No. Once the seller has been paid, the payment is final.',
    },
    {
      id: 'can-we-choose-our-own-third-voter',
      q: 'Can we choose our own Third Voter?',
      a: 'Yes. The parties can nominate one in place of the default.',
    },
    {
      id: 'is-the-outcome-legally-binding',
      q: 'Is this a legal ruling?',
      a: 'No. It settles where the funds in the contract go. Any legal claim the parties have against each other is separate.',
    },
  ],
  actions: [
    { label: 'Read the dispute rules', href: '/dispute-policy' },
    { label: 'Buyer protection', href: '/how-it-works/buyer-protection' },
  ],
  related: ['/how-it-works/buyer-protection', '/security', '/for/merchants/stop-chargebacks'],
  updated: UPDATED,
};

/** /how-it-works/pay-by-email-and-gasless. Search: "send crypto to email address". */
export const payByEmail: LandingPage = {
  path: '/how-it-works/pay-by-email-and-gasless',
  search: 'send crypto to email address',
  seo: {
    title: 'Send Crypto to an Email Address, With No Gas Fee | Stabledrop',
    description: 'Pay someone in stablecoins using only their email address. They need no wallet in advance, you need no ETH for gas, and the payment can carry a dispute window.',
    keywords: 'send crypto to email address, send usdc by email, pay by email crypto, gasless usdc transactions, send crypto without wallet address',
  },
  breadcrumbs: [HOME, HOW, { label: 'Pay by email, gasless', href: '/how-it-works/pay-by-email-and-gasless' }],
  eyebrow: 'How it works',
  heading: 'Send crypto to an email address, with no gas fee',
  lead: 'With Stabledrop you can pay someone in stablecoins knowing only their email address. They do not need a wallet beforehand: the email address leads to a wallet that belongs to them, created the first time they sign in. You do not need ETH either, because we pay the network fee. This page explains how both work and what to check.',
  sections: [
    {
      id: 'how-email-becomes-a-wallet',
      heading: 'How an email address becomes a wallet',
      body: 'Wherever a payment asks who is being paid, or who may dispute, an email address works in place of a wallet address. Stabledrop converts it to the wallet that person owns.\n\nIf they have signed in before, that wallet already exists. If they never have, one is reserved for them, and the same email address always leads to the same wallet. When they sign in with that address, by a code sent to it or with Google, the wallet and whatever was paid to it are theirs. They can send the funds on, or export the wallet\'s key and use it elsewhere.',
    },
    {
      id: 'why-it-matters',
      heading: 'Why this matters',
      body: 'A wallet address is forty-two characters that mean nothing to a person. Asking a new customer or a freelancer for one is where many crypto payments stall, or go wrong when a character is mistyped.\n\nAn email address is something everyone has and can check at a glance. It also means you can pay someone before they have done any setup at all. The money is waiting for them whenever they first sign in.',
    },
    {
      id: 'gasless',
      heading: 'What "gasless" means here',
      body: 'Every action on a blockchain costs a small network fee, called gas, paid in that network\'s own coin. On Base that coin is ETH. Normally a person holding only USDC cannot move it until they have bought some ETH too.\n\nStabledrop removes the problem by paying the gas. You approve a payment by signing it on your own device, which costs nothing, and we submit it and pay the fee. Creating a payment, funding it, raising a dispute and receiving the payout all work this way. You only ever handle the stablecoin.',
    },
    {
      id: 'what-to-check',
      heading: 'What to check before paying an email address',
      body: '- **Spell the address correctly.** A payment to the wrong email address belongs to whoever owns that address.\n- **Use an address the person controls and will keep.** A work address they later lose access to is a poor choice.\n- **Tell them it is coming.** An unexpected email about a crypto payment looks like a scam.\n- **Choose whether the payment should wait.** A payout date gives you a window to dispute; without one the payment is final.',
    },
  ],
  faq: [
    {
      id: 'can-you-send-crypto-to-an-email-address',
      q: 'Can you send crypto to an email address?',
      a: 'Yes, through a service that links the address to a wallet. With Stabledrop the recipient signs in with that email address to reach a wallet they own.',
    },
    {
      id: 'does-the-recipient-need-a-wallet',
      q: 'Does the recipient need a wallet first?',
      a: 'No. Signing in with the email address gives them one.',
    },
    {
      id: 'who-holds-the-keys',
      q: 'Who controls the wallet behind an email address?',
      a: 'The person who can sign in with that address. They can export its key at any time.',
    },
    {
      id: 'does-it-work-through-the-api',
      q: 'Does paying an email address work through the API and for agents?',
      a: 'Yes. It works on the site, through the API and through the MCP tools an agent uses.',
    },
    {
      id: 'do-i-need-eth',
      q: 'Do I need ETH to pay?',
      a: 'No. Network fees are paid for you.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/how-it-works/buyer-protection', '/for/ai-agents/mcp-payments', '/security'],
  updated: UPDATED,
};
