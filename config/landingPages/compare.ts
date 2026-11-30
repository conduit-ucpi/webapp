import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const HUB = { label: 'Compare', href: '/compare' };
const UPDATED = '2026-11-30';

/**
 * ⚠️ FIGURES ABOUT OTHER COMPANIES ARE QUOTED, NOT ESTIMATED. Every fee stated for a named company
 *    on these pages was read from that company's own published page on the date given beside it,
 *    and the page says so. Before changing one, read the source again; never fill a gap from memory.
 *    Escrow.com: https://www.escrow.com/fee-calculator, read 30 November 2026.
 */

/** /compare: the hub. Search: "escrow service alternatives". */
export const compareHub: LandingPage = {
  path: '/compare',
  search: 'escrow service alternatives',
  seo: {
    title: 'Escrow Service Alternatives Compared | Stabledrop',
    description: 'How a Stabledrop protected payment compares with Escrow.com and with crypto, USDC and USDT escrow services: who holds the money, what it costs and how fast it is.',
    keywords: 'escrow service alternatives, escrow alternatives, online escrow alternative, crypto escrow alternative',
  },
  breadcrumbs: [HOME, HUB],
  eyebrow: 'Compare',
  heading: 'Escrow service alternatives: how a protected payment compares',
  lead: 'People use an escrow service for one reason: so the seller can see the money and the buyer can stop it if the deal goes wrong. A Stabledrop protected payment does the same job without a company holding the funds. A public contract holds them, pays the seller on an agreed date, and lets the buyer dispute before then. The pages below compare that with the services people usually search for.',
  sections: [
    {
      id: 'the-comparisons',
      heading: 'The comparisons',
      body: 'Each page sets out what the other service does well, what it costs, and when it is the better choice.',
      table: {
        head: ['If you are looking at', 'Read', 'The short version'],
        rows: [
          ['Escrow.com', '[Escrow.com alternatives](/compare/escrow-com)', 'A licensed company that handles bank money, from 2.6% with a $50 minimum. Stabledrop is 1% in stablecoins.'],
          ['A crypto escrow service', '[Crypto escrow alternative](/compare/crypto-escrow)', 'Safety depends on who holds the coins. Here nobody does.'],
          ['USDC escrow', '[USDC escrow alternative](/compare/usdc-escrow)', 'Pay in USDC on Base with a payout date and a dispute window.'],
          ['USDT escrow', '[USDT escrow alternative](/compare/usdt-escrow)', 'The same protection for USDT, and what to check about the network first.'],
        ],
      },
    },
    {
      id: 'what-is-different',
      heading: 'What is different about a protected payment',
      body: '- **Nobody takes custody.** The buyer\'s funds go from their wallet into a contract made for that one payment. The contract can pay the buyer or the seller and no one else.\n- **Release is automatic.** On the payout date the seller is paid without anyone approving it.\n- **A dispute freezes; it does not decide.** Frozen funds move when any two of the buyer, the seller and the Third Voter agree on the same split.\n- **The price is one number.** 1% of the payment, with a $0.30 minimum, and network fees are covered.\n\nStabledrop is not an escrow company and does not claim to be one. What it offers is a different way to get the protection people go to escrow for.',
    },
    {
      id: 'when-escrow-is-better',
      heading: 'When a traditional escrow service is the better choice',
      body: 'A protected payment is paid in stablecoins. If either side will only deal in bank money, a licensed escrow company is the right tool. The same goes for deals that need a person to hold documents, inspect goods or manage a handover, and for transactions where the law requires a licensed escrow agent, such as most property sales.',
    },
  ],
  faq: [
    {
      id: 'is-stabledrop-an-escrow-service',
      q: 'Is Stabledrop an escrow service?',
      a: 'No. An escrow service is a company that holds money for two parties, and in many places that needs a licence. Stabledrop never holds the money. A contract does, under rules both parties can read.',
    },
    {
      id: 'what-is-the-cheapest-alternative',
      q: 'What is the cheapest alternative to an escrow service?',
      a: 'It depends on the size of the deal and what you pay in. Stabledrop charges 1% with a $0.30 minimum for payments in stablecoins. See [pricing](/pricing) for worked examples.',
    },
    {
      id: 'do-both-sides-need-crypto',
      q: 'Do both sides need to hold crypto?',
      a: 'The buyer pays in a stablecoin and the seller receives it. Neither needs a wallet in advance: signing in with email creates one, and the site links to ways of buying stablecoins.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/compare/escrow-com', '/compare/crypto-escrow', '/compare/usdc-escrow', '/compare/usdt-escrow', '/security'],
  updated: UPDATED,
};

/** /compare/escrow-com. Search: "escrow.com alternatives". */
export const escrowCom: LandingPage = {
  path: '/compare/escrow-com',
  search: 'escrow.com alternatives',
  seo: {
    title: 'Escrow.com Alternatives: a 1% Option Compared | Stabledrop',
    description: 'Escrow.com charges from 2.6% with a $50 minimum. Stabledrop charges 1% for payments in stablecoins, with no company holding the funds. Fees side by side.',
    keywords: 'escrow.com alternatives, escrow.com alternative, cheapest escrow service, best escrow service, escrow.com competitors',
  },
  breadcrumbs: [HOME, HUB, { label: 'Escrow.com', href: '/compare/escrow-com' }],
  eyebrow: 'Compare',
  heading: 'Escrow.com alternatives: what a 1% protected payment looks like',
  lead: 'If Escrow.com\'s fees are what sent you looking, the main alternative to weigh is paying in stablecoins. Escrow.com\'s standard service costs 2.6% with a $50 minimum on deals up to $5,000. A Stabledrop protected payment costs 1% with a $0.30 minimum, settles in seconds and has no company holding the money. The trade-off is that both sides deal in USDC or USDT, not bank money.',
  sections: [
    {
      id: 'fees',
      heading: 'Fees side by side',
      body: 'The Escrow.com figures are its standard service, as published on its [fee calculator](https://www.escrow.com/fee-calculator) on 30 November 2026. They leave out its concierge service, which costs twice as much, and the 3.05% it adds when the buyer pays by card or PayPal.',
      table: {
        head: ['Deal size', 'Escrow.com standard', 'Stabledrop', 'Difference'],
        rows: [
          ['$500', '$50 (the minimum)', '$5', '$45'],
          ['$2,000', '$52 (2.6%)', '$20', '$32'],
          ['$10,000', '$240 (2.4%)', '$100', '$140'],
          ['$100,000', '$1,900 (1.9%)', '$1,000', '$900'],
        ],
      },
    },
    {
      id: 'how-each-works',
      heading: 'How each one works',
      body: 'The two solve the same problem in different ways.',
      table: {
        head: ['', 'Escrow.com', 'Stabledrop'],
        rows: [
          ['Who holds the money', 'Escrow.com, a licensed escrow company', 'A public contract on Base. Stabledrop never holds it'],
          ['What you pay in', 'Bank money: wire, and card or PayPal on smaller deals', 'Stablecoins: USDC or USDT'],
          ['Release', 'After the buyer accepts, or an inspection period ends', 'Automatically on the payout date both sides agreed'],
          ['If there is a dispute', 'Handled under Escrow.com\'s process', 'Funds freeze until two of buyer, seller and Third Voter agree a split'],
          ['Setting up', 'Accounts for both sides, with identity checks', 'Sign in with email or Google'],
          ['Time for money to move', 'Depends on banks: typically days', 'Seconds, on the payout date'],
        ],
      },
    },
    {
      id: 'what-escrow-com-does-better',
      heading: 'What Escrow.com does that Stabledrop does not',
      body: 'A fair comparison has to include this.\n\n- **Bank money.** Buyer and seller never touch a stablecoin. If the other party will not, that settles it.\n- **A licensed company in the middle.** Some buyers, and some legal situations, want a regulated escrow agent by name.\n- **Extra services.** Its concierge tier exists for deals that need a person to manage the handover.\n- **A long record.** It has been doing this for many years, which matters to a cautious counterparty.\n\nIf those matter more to your deal than the fee, Escrow.com is a sound choice.',
    },
    {
      id: 'when-stabledrop-fits',
      heading: 'When Stabledrop fits better',
      body: '- **Smaller deals.** A $50 minimum is 10% of a $500 sale. The Stabledrop fee on the same sale is $5.\n- **Deals across borders.** Stablecoins move the same way between any two countries, with no wire fees or bank delays.\n- **Speed.** A payment can be set up in a couple of minutes and funded straight away.\n- **Either side already holds stablecoins.** Then there is nothing to convert.\n\nA typical use is a freelancer or small seller abroad, a domain or digital asset sale between two individuals, or a supplier payment where the buyer wants delivery before release.',
    },
    {
      id: 'how-a-payment-runs',
      heading: 'How a Stabledrop payment runs',
      body: '1. **The seller requests a payment.** Amount, payout date, a description and the buyer\'s email address.\n2. **The buyer funds it.** They sign in, check the terms and pay in USDC or USDT. The funds go into a contract for that payment.\n3. **The seller delivers.** They can see the money is committed before sending anything.\n4. **The payout date arrives.** The seller is paid automatically, unless the buyer disputed first.\n\n[How it works](/how-it-works) shows each step, and [security](/security) explains what the contract can and cannot do.',
    },
  ],
  faq: [
    {
      id: 'is-escrow-com-safe',
      q: 'Is Escrow.com safe?',
      a: 'It is a long-established, licensed escrow company. The usual risk with escrow is imitation: scammers build sites that look like a well-known escrow service. Always check the address in your browser.',
    },
    {
      id: 'why-is-stabledrop-cheaper',
      q: 'Why is Stabledrop cheaper?',
      a: 'It does less by hand. There is no company taking custody, no staff approving each release and no bank transfers to process. A contract holds the funds and pays on a date.',
    },
    {
      id: 'what-is-the-catch',
      q: 'What is the catch?',
      a: 'Both sides deal in stablecoins. A buyer who has none has to buy them first, and a seller who wants bank money has to convert. [Pricing](/pricing#costs-outside-our-fee) covers those costs.',
    },
    {
      id: 'can-i-use-it-for-a-domain',
      q: 'Can I use Stabledrop for a domain or website sale?',
      a: 'Yes, as a payment that waits. The buyer funds the payment, the seller transfers the domain, and the buyer has until the payout date to dispute if it never arrives. Stabledrop does not hold the domain itself.',
    },
    {
      id: 'is-there-a-minimum',
      q: 'Is there a minimum deal size?',
      a: 'No. The fee has a $0.30 minimum, so very small payments cost proportionally more, but there is no minimum amount.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'See the pricing', href: '/pricing' },
  ],
  related: ['/compare/crypto-escrow', '/compare', '/pricing', '/security'],
  updated: UPDATED,
};

/** /compare/crypto-escrow. Search: "crypto escrow service". */
export const cryptoEscrow: LandingPage = {
  path: '/compare/crypto-escrow',
  search: 'crypto escrow service',
  seo: {
    title: 'Crypto Escrow Service Alternative: No Custody, 1% | Stabledrop',
    description: 'Looking for a crypto escrow service? Compare the three kinds, and see how a protected payment keeps stablecoins in a public contract, not with a company.',
    keywords: 'crypto escrow service, crypto escrow, escrow service for crypto, smart contract escrow service, crypto escrow platform',
  },
  breadcrumbs: [HOME, HUB, { label: 'Crypto escrow', href: '/compare/crypto-escrow' }],
  eyebrow: 'Compare',
  heading: 'A crypto escrow service alternative that never holds your coins',
  lead: 'Anyone looking for a crypto escrow service wants a deal where the seller can see the money and the buyer can stop it. The risk is the escrow itself: whoever holds the coins can lose them or leave with them. Stabledrop gives the same protection with nobody holding anything. The buyer\'s stablecoins sit in a public contract that pays the seller on an agreed date, and the buyer can dispute before then. It costs 1%.',
  sections: [
    {
      id: 'three-kinds',
      heading: 'The three kinds of crypto escrow',
      body: 'What is sold as crypto escrow falls into three groups, and they carry very different risks.',
      table: {
        head: ['Kind', 'Who holds the funds', 'The main risk'],
        rows: [
          ['A middleman in a chat group or forum', 'A person you have never met', 'They disappear with the money, or were the seller\'s partner all along'],
          ['An escrow company or exchange', 'The company\'s own wallets', 'The company fails, is hacked, freezes your funds or turns out to be a fake site'],
          ['A contract on a blockchain', 'Code that both sides can read', 'A flaw in the code, or rules you did not check'],
        ],
      },
    },
    {
      id: 'how-stabledrop-works',
      heading: 'How a protected payment works',
      body: 'Stabledrop is the third kind, and it is not a company holding money.\n\n1. **The terms are set.** Amount, seller, buyer and a payout date.\n2. **The buyer funds a contract.** One contract per payment, on Base. Its code is published and can pay only the buyer or the seller.\n3. **The seller delivers,** knowing the money is committed.\n4. **The contract pays the seller on the payout date,** unless the buyer disputes first.\n\nEither side can be named by email address. Signing in with email or Google creates a wallet you own, and network fees are covered, so nobody needs ETH or any prior setup.',
    },
    {
      id: 'disputes',
      heading: 'What happens in a dispute',
      body: 'A dispute freezes the funds where they are. Buyer and seller each propose a split, and the moment they enter the same number the contract pays out on it.\n\nIf they cannot agree, a Third Voter can settle it: the funds move when any two of the three enter the same split. Stabledrop provides a default Third Voter that follows [published rules](/dispute-policy), and the parties can name their own. No vote can send the money anywhere except to the buyer or the seller.',
    },
    {
      id: 'what-to-check',
      heading: 'What to check about any crypto escrow',
      body: 'These questions apply to every service, this one included.\n\n- **Who can move the funds?** If the answer is a person or a company, you are trusting them.\n- **Is the code published?** A contract you cannot read is a promise, not a guarantee.\n- **What does a dispute do?** Find out who decides and whether they could ever pay themselves.\n- **What happens if the service vanishes?** Funds should still be reachable.\n- **Is the site genuine?** Check the address in your browser every time.\n\n[Security](/security) answers each of these for Stabledrop, and links to the contract so you can check.',
    },
    {
      id: 'limits',
      heading: 'What it is not for',
      body: 'A protected payment holds stablecoins on Base, such as USDC and USDT. It does not hold Bitcoin, and it does not swap one asset for another. If you are trading coin for coin, the buyer of the coins can pay with a protected payment and release happens on the payout date, but the contract cannot check that the other coins arrived.\n\nIt is also not a licensed escrow agent. Where the law requires one, use one.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-crypto-escrow-service',
      q: 'Is there a crypto escrow service that does not hold my funds?',
      a: 'Yes. Services built on contracts hold funds in code, not in a company wallet. Stabledrop works this way: the contract can pay the buyer or the seller and nobody else.',
    },
    {
      id: 'is-crypto-escrow-safe',
      q: 'Is crypto escrow safe?',
      a: 'It depends on who holds the money. [Is crypto escrow safe?](/security) goes through the risks and how to check a payment link.',
    },
    {
      id: 'what-does-it-cost',
      q: 'What does it cost?',
      a: '1% of the payment, with a $0.30 minimum. Network fees are covered. See [pricing](/pricing).',
    },
    {
      id: 'which-coins',
      q: 'Which coins can I use?',
      a: 'Stablecoins on Base, such as USDC and USDT. Both are worth one US dollar each.',
    },
    {
      id: 'do-i-need-a-wallet',
      q: 'Do I need a wallet?',
      a: 'No. Signing in with email or Google creates one that belongs to you, and you can export its key. You can also connect a wallet you already have.',
    },
    {
      id: 'how-long-can-funds-be-held',
      q: 'How long can the funds be held?',
      a: 'Until the payout date in the terms, which the two sides choose. A dispute raised before that date keeps the funds frozen until it is settled.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'Check how it is secured', href: '/security' },
  ],
  related: ['/compare/usdc-escrow', '/compare/usdt-escrow', '/compare/escrow-com', '/security'],
  updated: UPDATED,
};

/** /compare/usdc-escrow. Search: "usdc escrow". */
export const usdcEscrow: LandingPage = {
  path: '/compare/usdc-escrow',
  search: 'usdc escrow',
  seo: {
    title: 'USDC Escrow Alternative: Pay with a Dispute Window | Stabledrop',
    description: 'Pay in USDC and keep the right to dispute. Funds wait in a public contract on Base until the payout date. 1% fee, no gas, no company holding the money.',
    keywords: 'usdc escrow, usdc escrow service, stablecoin escrow, usdc payment protection, usdc escrow alternative',
  },
  breadcrumbs: [HOME, HUB, { label: 'USDC escrow', href: '/compare/usdc-escrow' }],
  eyebrow: 'Compare',
  heading: 'A USDC escrow alternative: pay in USDC, dispute before the payout date',
  lead: 'A USDC transfer is final the second it lands, which is why people look for USDC escrow. Stabledrop gives a USDC payment a waiting period without anyone holding the money. The buyer pays USDC into a contract on Base, the seller is paid automatically on the date they agreed, and the buyer can dispute before then. The fee is 1%, and you do not need ETH for gas.',
  sections: [
    {
      id: 'why-usdc-needs-it',
      heading: 'Why a USDC payment needs protecting',
      body: 'USDC is a dollar that moves in seconds, to anyone, at any hour. What it lacks is a way back. There is no bank to call and no chargeback. If you pay a stranger and nothing arrives, the money is theirs.\n\nSellers have the mirror-image problem. They cannot tell whether a buyer who promises USDC actually has it, so they hesitate to ship first.\n\nA payment that waits solves both. The seller sees the USDC is committed. The buyer knows it will not reach the seller before the payout date.',
    },
    {
      id: 'a-worked-example',
      heading: 'A worked example',
      body: 'A buyer in Germany is paying a developer in Argentina $1,500 for a piece of software, due in ten days.\n\n1. The developer requests $1,500 with a payout date twelve days away and the buyer\'s email address.\n2. The buyer signs in, reads the terms and pays 1,500 USDC. The fee is $15, so the contract holds $1,485 for the developer.\n3. The developer sees the payment is funded and starts work.\n4. On day ten the software arrives and works. The buyer does nothing.\n5. On day twelve the contract pays the developer $1,485.\n\nIf the software had not arrived, the buyer would raise a dispute before day twelve, and the USDC would be frozen until the two of them, or one of them and the Third Voter, agreed how to split it.',
    },
    {
      id: 'compared',
      heading: 'Compared with other ways to protect a USDC payment',
      body: 'There are a few ways to get protection on a USDC payment. They differ in who you have to trust.',
      table: {
        head: ['Option', 'Who holds the USDC', 'What to weigh'],
        rows: [
          ['Send it and hope', 'The seller, at once', 'No protection at all'],
          ['A custodial escrow company', 'The company', 'Fees often in the 2–10% range with minimums, and you rely on the company'],
          ['A middleman in a chat group', 'An individual', 'The classic route to being scammed'],
          ['A Stabledrop protected payment', 'A public contract on Base', '1%, automatic release on a date, a dispute window, and nobody to trust with custody'],
        ],
      },
    },
    {
      id: 'who-uses-it',
      heading: 'Who pays this way',
      body: '- **Clients paying freelancers and contractors abroad.** USDC arrives in seconds in any country, and the client keeps a window to check the work.\n- **Two individuals selling something online.** A domain, a second-hand camera, a ticket: anything where neither wants to go first.\n- **Businesses paying a new supplier.** The supplier sees the deposit is committed before starting, and the buyer keeps it out of reach until delivery.\n- **AI agents paying on someone\'s behalf.** The person keeps the right to dispute what the agent bought. See [AI agent payments](/for/ai-agents).\n\nWhat they have in common is a first deal between two parties with no reason to trust each other yet, and an amount worth protecting.',
    },
    {
      id: 'getting-and-cashing-out',
      heading: 'Getting USDC, and turning it back into bank money',
      body: 'Neither side needs to hold USDC already.\n\n- **Buyers** can buy USDC by card or bank transfer, or send it from an exchange. [How to buy USDC](/buy-token) lists the routes.\n- **Sellers** receive USDC in a wallet they own. They can keep it, spend it or convert it to bank money through an exchange. [The FAQ](/faq#how-do-i-turn-stablecoins) explains the usual way and what it costs.\n\nThe USDC has to be on Base, the network the contract lives on. The checkout and the wallet page take care of that if you buy through them.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-usdc-escrow-service',
      q: 'Is there a USDC escrow service?',
      a: 'Several companies offer one by holding USDC for you. Stabledrop is an alternative that holds nothing: a contract keeps the USDC until the payout date and can pay only the buyer or the seller.',
    },
    {
      id: 'can-a-usdc-payment-be-reversed',
      q: 'Can a USDC payment be reversed?',
      a: 'A plain transfer cannot. A protected payment can be disputed before its payout date, which freezes the USDC until the dispute is settled.',
    },
    {
      id: 'who-pays-gas',
      q: 'Do I need ETH to pay the network fee?',
      a: 'No. Stabledrop pays the network fees on Base, so you only ever handle USDC.',
    },
    {
      id: 'what-does-usdc-escrow-cost',
      q: 'What does it cost?',
      a: '1% of the payment, with a $0.30 minimum, taken when the payment is created. See [pricing](/pricing).',
    },
    {
      id: 'which-network',
      q: 'Which network does the USDC need to be on?',
      a: 'Base. USDC sent on another network will not reach the payment.',
    },
  ],
  actions: [
    { label: 'Request a USDC payment', href: '/create' },
    { label: 'How to buy USDC', href: '/buy-token' },
  ],
  related: ['/compare/usdt-escrow', '/compare/crypto-escrow', '/pricing'],
  updated: UPDATED,
};

/** /compare/usdt-escrow. Search: "usdt escrow service". */
export const usdtEscrow: LandingPage = {
  path: '/compare/usdt-escrow',
  search: 'usdt escrow service',
  seo: {
    title: 'USDT Escrow Service Alternative on Base | Stabledrop',
    description: 'Protect a USDT deal without a middleman. USDT waits in a public contract on Base until the payout date, and the buyer can dispute first. 1% fee, no gas needed.',
    keywords: 'usdt escrow service, usdt escrow, usdt escrow account, tether escrow, usdt middleman alternative',
  },
  breadcrumbs: [HOME, HUB, { label: 'USDT escrow', href: '/compare/usdt-escrow' }],
  eyebrow: 'Compare',
  heading: 'A USDT escrow service alternative with no middleman',
  lead: 'Most USDT deals between strangers still run through a middleman: a person or a group admin who holds the Tether and promises to pass it on. Stabledrop replaces the middleman with a contract. The buyer pays USDT into it on Base, the seller is paid automatically on the agreed date, and the buyer can dispute before then. Nobody holds the USDT in between, and the fee is 1%.',
  sections: [
    {
      id: 'the-middleman-problem',
      heading: 'The problem with a USDT middleman',
      body: 'USDT is the most widely held stablecoin, and a great deal of it changes hands in private deals arranged over chat. The usual safeguard is a trusted third person who holds the funds.\n\nThat safeguard is the weak point. A middleman can vanish, can be impersonated by a lookalike account, or can be working with the other side. Once USDT has been sent to a person, getting it back depends entirely on that person.\n\nA contract cannot be impersonated in the same way and cannot decide to leave. The one Stabledrop uses has two possible destinations for the funds: the buyer and the seller.',
    },
    {
      id: 'check-the-network',
      heading: 'First, check which network your USDT is on',
      body: 'This is the one thing USDT users most often get wrong. USDT exists on many networks, and the same coin on different networks cannot be mixed. Stabledrop payments run on **Base**.\n\n- If your USDT is already on Base, you can pay directly.\n- If it is on another network or on an exchange, withdraw it to your Stabledrop wallet choosing Base as the network, where the exchange offers it.\n- If you are unsure, look at the wallet page before you send anything. [Your wallet](/wallet) shows your address and the network it expects.\n\nUSDT sent on the wrong network will not arrive, and we cannot recover it.',
    },
    {
      id: 'warning-signs',
      heading: 'Three signs a USDT deal is about to go wrong',
      body: 'These patterns turn up again and again in deals that end badly.\n\n- **Pressure to release early.** A seller who needs the funds "unlocked" before delivering, or a buyer who wants goods sent before funding, is asking you to give up the protection.\n- **A middleman whose account is slightly off.** A username with one letter changed, or a new account claiming to be a well-known one, is the commonest trick in chat-group deals.\n- **A request to send coins somewhere "for verification".** No genuine process needs you to send USDT to a personal address first.\n\nA protected payment removes the first two by design: there is no middleman to imitate, and the contract will not pay early. The third is on you. Pay only into a payment whose terms you have read.',
    },
    {
      id: 'how-a-usdt-deal-runs',
      heading: 'How a USDT deal runs',
      body: '1. **The seller requests the payment** in USDT: amount, payout date and the buyer\'s email address.\n2. **The buyer funds it.** The USDT goes from the buyer\'s wallet into a contract made for this payment.\n3. **The seller delivers.** The funded payment is visible to both sides.\n4. **On the payout date the seller is paid,** unless the buyer disputed first.\n\nThe fee is 1% with a $0.30 minimum, and network fees are covered, so neither side needs ETH.',
    },
    {
      id: 'if-it-goes-wrong',
      heading: 'If the deal goes wrong',
      body: 'The buyer raises a dispute before the payout date, with a note and a proposed refund. The USDT freezes. The seller answers with their own number, and when both enter the same split the contract pays out on it.\n\nIf they cannot agree, any two of the buyer, the seller and the Third Voter settle it by entering the same split. The [dispute rules](/dispute-policy) describe how the default Third Voter reaches its vote.',
    },
    {
      id: 'usdt-or-usdc',
      heading: 'USDT or USDC?',
      body: 'Both are worth one US dollar and both work the same way in a protected payment. The practical differences are outside it. USDT is more widely held, especially outside the United States. USDC is usually cheaper to turn into bank money. [The FAQ](/faq#how-do-i-turn-stablecoins) has the details.\n\nUse whichever the two of you already have. If only one side has a preference, follow it: the fee is the same.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-usdt-escrow-service',
      q: 'Is there a USDT escrow service without a middleman?',
      a: 'Yes. A contract can hold USDT under fixed rules, with no person in the middle. Stabledrop works this way on Base.',
    },
    {
      id: 'which-usdt-network',
      q: 'Which USDT network does Stabledrop use?',
      a: 'Base. USDT on another network has to be moved to Base before it can fund a payment.',
    },
    {
      id: 'can-the-seller-take-the-usdt-early',
      q: 'Can the seller take the USDT before the payout date?',
      a: 'No. The contract pays the seller on the payout date and not before, and not at all while a dispute is open.',
    },
    {
      id: 'is-usdt-safe-for-payment',
      q: 'Is USDT safe to pay with?',
      a: 'USDT is designed to hold one US dollar. The risk in a deal is rarely the coin; it is sending it to someone before they deliver. A payout date and a dispute window deal with that.',
    },
    {
      id: 'what-does-usdt-escrow-cost',
      q: 'What does it cost?',
      a: '1% of the payment, with a $0.30 minimum. See [pricing](/pricing).',
    },
  ],
  actions: [
    { label: 'Request a USDT payment', href: '/create' },
    { label: 'Check your wallet and network', href: '/wallet' },
  ],
  related: ['/compare/usdc-escrow', '/compare/crypto-escrow', '/security'],
  updated: UPDATED,
};
