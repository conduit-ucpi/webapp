import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const FREELANCERS = { label: 'For freelancers', href: '/for/freelancers' };
const DEVELOPERS = { label: 'For developers', href: '/for/developers' };
const B2B = { label: 'For business', href: '/for/b2b' };
const UPDATED = '2026-11-30';

/** /for/freelancers: the hub. Search: "escrow service for freelancers". */
export const freelancersHub: LandingPage = {
  path: '/for/freelancers',
  search: 'escrow service for freelancers',
  seo: {
    title: 'Escrow Service for Freelancers: a 1% Alternative | Stabledrop',
    description: 'See the client\'s money committed before you start, and get paid on an agreed date, in any country. A 1% alternative to a freelance escrow service or platform.',
    keywords: 'escrow service for freelancers, escrow for freelancers, pay freelancers with crypto, get paid in usdc, freelance payment protection',
  },
  breadcrumbs: [HOME, FREELANCERS],
  eyebrow: 'For freelancers',
  heading: 'An alternative to an escrow service for freelancers: see the money before you start',
  lead: 'Freelancers use escrow so they are not working on a promise. Platforms provide it and take a large cut of every invoice for doing so. Stabledrop gives you the same assurance for 1%, with no platform in between. Your client pays stablecoins into a contract before you begin. You can see the money is there. On the date you agreed, it is released to you, unless the client disputes first.',
  sections: [
    {
      id: 'the-freelancers-problem',
      heading: 'Working on a promise',
      body: 'A freelancer invoicing after the work is done is lending the client money. Most clients pay. Some pay late, some argue the price down afterwards, and a few disappear. Chasing a client in another country is rarely worth the cost.\n\nAsking for payment up front fixes your problem by handing it to the client, who now has to trust you. Deposits split the risk in half. None of these removes it.',
    },
    {
      id: 'how-it-works-for-a-job',
      heading: 'How it works for a job',
      body: 'Say you agree a $900 website fix, to be delivered in a week.\n\n1. You send a payment request for $900 with a payout date nine days away, addressed to the client\'s email.\n2. The client pays. You both see the payment is funded. Neither of you can take it early.\n3. You do the work and deliver it on day seven.\n4. The client has two days to check it. If something is wrong, they can dispute, and you sort it out together.\n5. On day nine you receive $891.\n\nThe client was never asked to trust you with their money, and you were never asked to work without it.',
    },
    {
      id: 'compared-with-a-platform',
      heading: 'Compared with a freelance platform',
      body: 'A platform does more than hold money. Whether the rest is worth its fee depends on where your clients come from.',
      table: {
        head: ['', 'A freelance platform', 'Stabledrop'],
        rows: [
          ['Finds you clients', 'Yes', 'No'],
          ['Holds payment until delivery', 'Yes', 'A contract does'],
          ['Cost', 'A percentage of every invoice, often 10% or more', '1%, $0.30 minimum'],
          ['Who owns the client relationship', 'The platform', 'You'],
          ['Paid in', 'Your local currency, after conversion and withdrawal fees', 'USDC or USDT'],
          ['Works with a client you found yourself', 'Often against the rules', 'Yes'],
        ],
      },
    },
    {
      id: 'more-for-freelancers',
      heading: 'More for freelancers',
      body: '- [Milestone payments](/for/freelancers/milestone-payments): splitting a larger job into stages.\n- [International payouts](/for/freelancers/international-payouts): being paid from abroad without bank fees and holds.\n- [Crypto invoices](/for/freelancers/crypto-invoice): sending a client something they can pay in two clicks.',
    },
  ],
  faq: [
    {
      id: 'how-do-i-get-paid-in-usdc',
      q: 'How do I get paid in USDC as a freelancer?',
      a: 'Send your client a payment request. They pay in USDC, and it arrives in a wallet you own on the payout date. You can keep it or convert it to your own currency through an exchange.',
    },
    {
      id: 'what-if-my-client-has-no-crypto',
      q: 'What if my client has never used crypto?',
      a: 'They sign in with an email address and can buy USDC by card or bank transfer from the payment page. It adds a few minutes the first time.',
    },
    {
      id: 'can-a-client-reverse-the-payment',
      q: 'Can a client take the money back after I am paid?',
      a: 'No. They can dispute before the payout date. After it, the payment is final: there is no chargeback.',
    },
    {
      id: 'what-if-the-client-disputes-unfairly',
      q: 'What if a client disputes unfairly to avoid paying?',
      a: 'A dispute freezes the money; it does not return it to them. They get it back only if you agree or a Third Voter sides with them, so keep a record of what was agreed and delivered.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/for/freelancers/milestone-payments', '/for/freelancers/international-payouts', '/for/freelancers/crypto-invoice'],
  updated: UPDATED,
};

/** /for/freelancers/milestone-payments. Search: "milestone payments freelancer". */
export const milestonePayments: LandingPage = {
  path: '/for/freelancers/milestone-payments',
  search: 'milestone payments freelancer',
  seo: {
    title: 'Milestone Payments for Freelancers, Funded Up Front | Stabledrop',
    description: 'Split a freelance job into milestones and have each one funded before you start it. How to structure the stages, set the dates and handle changes. 1% fee.',
    keywords: 'milestone payments freelancer, milestone payments, freelance milestone escrow, staged payments for freelancers',
  },
  breadcrumbs: [HOME, FREELANCERS, { label: 'Milestone payments', href: '/for/freelancers/milestone-payments' }],
  eyebrow: 'For freelancers',
  heading: 'Milestone payments for freelancers: each stage funded before you start it',
  lead: 'Milestone payments split a job into stages, each with its own price and its own delivery. They limit how much either side can lose at any moment. With Stabledrop each milestone is its own protected payment: the client funds it before you start that stage, and it is released to you on its payout date. This page covers how to structure the stages.',
  sections: [
    {
      id: 'why-milestones',
      heading: 'Why split a job into milestones',
      body: 'On a $6,000 project paid at the end, you carry $6,000 of risk for weeks. Paid entirely up front, the client carries it. Split into four milestones of $1,500, neither of you is ever exposed to more than one stage.\n\nMilestones also make disagreements smaller. An argument about one stage is about that stage\'s deliverable and that stage\'s money, while the rest of the project carries on.',
    },
    {
      id: 'how-to-set-them-up',
      heading: 'Setting up milestones',
      body: 'Create one payment request per stage. You do not need to create them all at once.\n\n1. **Agree the stages in writing first:** what is delivered in each, the price, and the date.\n2. **Request the first milestone.** Name the deliverable in the description, and set the payout date a few days after its due date, so the client has time to review.\n3. **Start that stage once it is funded.**\n4. **Request the next milestone** when you deliver the current one, so the next stage is funded before you begin it.',
    },
    {
      id: 'a-sensible-structure',
      heading: 'A structure that works',
      body: 'A common pattern for a design-and-build job.',
      table: {
        head: ['Milestone', 'Deliverable', 'Share of the price', 'Review time before payout'],
        rows: [
          ['1. Discovery', 'A written brief and plan', '15%', '2 days'],
          ['2. Design', 'Approved designs', '30%', '3 days'],
          ['3. Build', 'A working version to test', '40%', '5 days'],
          ['4. Handover', 'Final files and fixes', '15%', '3 days'],
        ],
      },
    },
    {
      id: 'when-things-change',
      heading: 'When the scope changes',
      body: 'Scope changes are where milestone jobs go wrong. Treat a change as a new milestone with its own payment, not as something to squeeze into an existing one. The client funds the extra work before you do it, and the original stages stay clean.\n\nIf a stage is going to run late, tell the client before its payout date. A client who sees the date approaching with nothing delivered will dispute, reasonably. The simplest fix is for them to do exactly that: the funds stay frozen while you finish, and when you deliver the two of you settle it in your favour.',
    },
  ],
  faq: [
    {
      id: 'how-many-milestones',
      q: 'How many milestones should a job have?',
      a: 'Enough that no single stage is more than either of you could afford to lose. Three to five suits most projects.',
    },
    {
      id: 'does-each-milestone-cost-a-fee',
      q: 'Is there a fee on each milestone?',
      a: 'Each is a payment, so each carries the 1% fee. The total is the same 1% of the project.',
    },
    {
      id: 'can-the-client-fund-everything-at-once',
      q: 'Can the client fund the whole project at once?',
      a: 'Yes, as separate payments with different payout dates. Most clients prefer to fund one stage at a time.',
    },
    {
      id: 'what-if-we-disagree-on-a-milestone',
      q: 'What if we disagree about one milestone?',
      a: 'Only that payment is affected. The client can dispute it, and you agree a split or bring in a Third Voter. Other milestones are untouched.',
    },
  ],
  actions: [
    { label: 'Request the first milestone', href: '/create' },
    { label: 'For freelancers', href: '/for/freelancers' },
  ],
  related: ['/for/freelancers', '/for/freelancers/crypto-invoice', '/how-it-works/dispute-resolution'],
  updated: UPDATED,
};

/** /for/freelancers/international-payouts. Search: "payoneer alternatives for freelancers". */
export const internationalPayouts: LandingPage = {
  path: '/for/freelancers/international-payouts',
  search: 'payoneer alternatives for freelancers',
  seo: {
    title: 'Payoneer Alternatives for Freelancers Paid Abroad | Stabledrop',
    description: 'If transfer fees, conversion margins and account holds eat your overseas income, consider being paid in USDC: it arrives in seconds, in any country, for 1%.',
    keywords: 'payoneer alternatives for freelancers, paypal alternative for freelancers, receive international payments freelancer, get paid from abroad',
  },
  breadcrumbs: [HOME, FREELANCERS, { label: 'International payouts', href: '/for/freelancers/international-payouts' }],
  eyebrow: 'For freelancers',
  heading: 'Payoneer and PayPal alternatives for freelancers paid from abroad',
  lead: 'Freelancers who work for clients in other countries lose money in three places: the fee to receive a payment, the margin on the currency conversion, and the wait while a provider holds or reviews it. One alternative avoids the banking system for the international part entirely. Your client pays in USDC, a digital dollar, and it reaches a wallet you own in seconds for a 1% fee. You convert to local currency only when and where it suits you.',
  sections: [
    {
      id: 'where-the-money-goes',
      heading: 'Where the money goes on an international payment',
      body: 'The headline fee is usually the smallest part of what you lose.',
      table: {
        head: ['Cost', 'How it shows up', 'With a USDC payment'],
        rows: [
          ['Receiving fee', 'A percentage or flat charge on each payment', '1% with a $0.30 minimum'],
          ['Conversion margin', 'An exchange rate a little worse than the real one', 'None until you choose to convert'],
          ['Withdrawal fee', 'A charge to move money to your bank', 'Depends on the exchange you use'],
          ['Delays', 'Days for a transfer to clear', 'Seconds, on the payout date'],
          ['Holds and reviews', 'A payment frozen while the provider asks questions', 'Nobody holds the funds'],
          ['Availability', 'Some providers do not serve every country', 'The same in every country'],
        ],
      },
    },
    {
      id: 'holding-dollars',
      heading: 'Being paid in dollars, wherever you live',
      body: 'USDC and USDT each hold the value of one US dollar. For a freelancer whose local currency is losing value, or whose bank makes it hard to hold foreign currency, that is a feature in itself. You can keep earnings in dollars, pay other freelancers and suppliers in them, and convert only what you need to spend.\n\nWhen you do convert, you use an exchange that serves your country. Rates and fees vary a good deal between them, so compare two or three before settling on one.',
    },
    {
      id: 'what-your-client-does',
      heading: 'What your client does',
      body: 'Your client does not need a crypto wallet or any experience.\n\n1. They receive your payment request by email.\n2. They sign in with their email address.\n3. They buy USDC by card or bank transfer from the payment page, if they have none.\n4. They confirm the payment.\n\nFor a client in the United States or Europe, that is a few minutes the first time. The money waits in a contract until the payout date you agreed, which gives them the reassurance to pay before the work is done.',
    },
    {
      id: 'the-honest-trade-off',
      heading: 'The honest trade-off',
      body: 'This is not right for everyone.\n\n- **You need a way to convert stablecoins locally,** or a use for them as they are. In some countries that is easy and cheap, in others it is not.\n- **Some clients will not pay this way.** Larger companies often can only pay by bank transfer. Keep a conventional option for them.\n- **You are responsible for your own tax reporting.** Income in stablecoins is still income.\n\nMany freelancers use both: a conventional service for clients who insist on a bank transfer, and USDC for those who do not mind.',
    },
  ],
  faq: [
    {
      id: 'how-do-i-receive-international-payments',
      q: 'How can I receive international payments as a freelancer?',
      a: 'Through a money-transfer service, a freelance platform, or directly in a stablecoin such as USDC. The last arrives fastest and avoids conversion until you choose.',
    },
    {
      id: 'do-i-need-a-us-bank-account',
      q: 'Do I need a US bank account to be paid in dollars?',
      a: 'No. USDC is a dollar-pegged coin held in your own wallet, with no bank account involved.',
    },
    {
      id: 'can-the-payment-be-held',
      q: 'Can my payment be held or my account frozen?',
      a: 'Stabledrop never holds your money, so there is nothing for us to freeze. The funds are in the payment contract until the payout date, then in your wallet.',
    },
    {
      id: 'how-do-i-turn-it-into-local-currency',
      q: 'How do I turn USDC into my local currency?',
      a: 'Through an exchange that operates where you live. [The wallet page](/wallet) lists routes by region.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'For freelancers', href: '/for/freelancers' },
  ],
  related: ['/for/freelancers', '/for/freelancers/crypto-invoice', '/how-it-works/pay-by-email-and-gasless'],
  updated: UPDATED,
};

/** /for/freelancers/crypto-invoice. Search: "crypto invoice generator". */
export const cryptoInvoice: LandingPage = {
  path: '/for/freelancers/crypto-invoice',
  search: 'crypto invoice generator',
  seo: {
    title: 'Crypto Invoice: a Payment Request Clients Can Pay | Stabledrop',
    description: 'Create a crypto payment request in a minute: amount, description, due date and a pay link sent by email. The client pays in USDC or USDT with a dispute window.',
    keywords: 'crypto invoice generator, crypto invoice, crypto invoice payments, usdc invoice, send crypto invoice',
  },
  breadcrumbs: [HOME, FREELANCERS, { label: 'Crypto invoice', href: '/for/freelancers/crypto-invoice' }],
  eyebrow: 'For freelancers',
  heading: 'A crypto invoice your client can actually pay',
  lead: 'Most crypto invoice generators produce a document with a wallet address on it and leave the client to work out the rest. A Stabledrop payment request is the part that matters: an amount, a description, a date and a link the client can pay from, sent to their email. They pay in USDC or USDT, the money waits in a contract until the date, and you can see the moment it is funded. It takes about a minute to create.',
  sections: [
    {
      id: 'what-goes-wrong-with-address-invoices',
      heading: 'What goes wrong with an address on a PDF',
      body: 'An invoice that says "send 1,200 USDC to this address" asks a lot of the client. They must have a wallet, hold the right coin on the right network, hold a second coin to pay the network fee, and copy a long address without a mistake. Any error is permanent.\n\nIt also gives the client no protection. Paying an address is final, so a cautious client pays late, pays half, or asks for a bank transfer instead.',
    },
    {
      id: 'what-a-payment-request-contains',
      heading: 'What a payment request contains',
      body: 'A request has four parts.',
      table: {
        head: ['Part', 'What you enter', 'Why it matters'],
        rows: [
          ['Who pays', 'The client\'s email address', 'They get the request by email and need no wallet beforehand'],
          ['Amount', 'A figure in USDC or USDT', 'One dollar each, so the amount is the dollar price'],
          ['Description', 'What the payment is for', 'It is the record you both refer to if there is a question'],
          ['Payout date', 'When you are paid', 'Until then the client can dispute, which is why they will pay up front'],
        ],
      },
    },
    {
      id: 'using-it-with-your-own-invoice',
      heading: 'Using it with your own invoice',
      body: 'A payment request is not a tax invoice. It does not carry your business details, tax numbers or line items, and it is not a substitute for the invoice your accountant expects.\n\nThe practical arrangement is to keep issuing invoices from whatever you use now and put the request alongside. Put your invoice number in the request\'s description, and mention on the invoice that payment is by the link you have sent. Each payment leaves a public record of its time and amount, which makes reconciling straightforward.',
    },
    {
      id: 'for-repeat-clients',
      heading: 'For repeat clients and larger volumes',
      body: 'A returning client signs in and pays in seconds. If you send many requests, your own system can create them: an [API key](/api-keys) lets a server create payment links, for example to send in a message or attach to each invoice automatically. [For developers](/for/developers) covers that route.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-free-crypto-invoice-generator',
      q: 'Is there a free crypto invoice generator?',
      a: 'Creating a payment request on Stabledrop costs nothing. A fee of 1%, with a $0.30 minimum, applies when the client pays.',
    },
    {
      id: 'what-if-the-client-has-no-wallet',
      q: 'How do I invoice a client who has no wallet?',
      a: 'Address the request to their email. Signing in gives them a wallet, and the payment page shows how to buy the stablecoin.',
    },
    {
      id: 'how-do-i-know-it-was-paid',
      q: 'How do I know when it has been paid?',
      a: 'Your dashboard shows the payment as funded as soon as the client pays, and you receive the money on the payout date.',
    },
    {
      id: 'does-it-make-a-pdf',
      q: 'Does it produce a PDF invoice?',
      a: 'No. Keep issuing invoices from your own tools and reference the payment request on them.',
    },
  ],
  actions: [
    { label: 'Create a payment request', href: '/create' },
    { label: 'For freelancers', href: '/for/freelancers' },
  ],
  related: ['/for/freelancers', '/for/freelancers/milestone-payments', '/how-it-works/pay-by-email-and-gasless'],
  updated: UPDATED,
};

/** /for/developers: the hub. Search: "stablecoin payments api". */
export const developersHub: LandingPage = {
  path: '/for/developers',
  search: 'stablecoin payments api',
  seo: {
    title: 'Stablecoin Payments API with a Dispute Window | Stabledrop',
    description: 'Add protected stablecoin payments to your product: a checkout script, a payments API, webhooks, an MCP server and white-label pages. Non-custodial, 1% per payment.',
    keywords: 'stablecoin payments api, usdc payment integration, stablecoin payment sdk, crypto payments api, usdc api',
  },
  breadcrumbs: [HOME, DEVELOPERS],
  eyebrow: 'For developers',
  heading: 'A stablecoin payments API where the payer can still dispute',
  lead: 'Stabledrop gives developers several ways to add stablecoin payments that wait: a checkout script for a web page, an API for creating payments from a server, webhooks and a public endpoint for confirming them, an MCP server for agents, and white-label pages for partners. In every case the funds sit in a non-custodial contract on Base until a payout date, and your product never holds them. The fee is 1% per payment.',
  sections: [
    {
      id: 'the-ways-in',
      heading: 'The ways in',
      body: 'Choose by what you are building.',
      table: {
        head: ['You are building', 'Use', 'Start here'],
        rows: [
          ['A pay button on a website', 'The checkout script', '[Integration guide](/integrate)'],
          ['Payments created by your own server', 'The payments API', '[Payments API](/for/developers/payments-api)'],
          ['A marketplace or platform with many sellers', 'The API, one payment per order', '[Marketplace payments](/for/developers/marketplace-payments)'],
          ['An AI agent that pays', 'The MCP server', '[MCP payments](/for/ai-agents/mcp-payments)'],
          ['A product under your own brand', 'White-label pages', '[White-label guide](/white-label)'],
          ['A Shopify or WordPress store', 'A plugin', '[Plugins](/plugins)'],
        ],
      },
    },
    {
      id: 'what-is-the-same-everywhere',
      heading: 'What is the same whichever you choose',
      body: '- **Non-custodial.** Funds go from the payer\'s wallet to a contract for that payment, and from there to the buyer or the seller. Neither you nor we hold them.\n- **A payout date and a dispute window.** The payer can dispute before the date; after it the payment is final.\n- **No gas for users.** Network fees are paid for them.\n- **Email addresses as identities.** A payer or a payee can be named by email in place of a wallet.\n- **One price.** 1% with a $0.30 minimum.',
    },
    {
      id: 'confirming-payments',
      heading: 'Confirming a payment properly',
      body: 'A webhook tells your server that something happened. It is a prompt to check, not proof. Before you ship goods or unlock anything, ask the results endpoint what really happened: which wallet was paid, how much, in which token, the state of the payment and its payout date.\n\nThat endpoint is public and needs no key, so the same query serves reconciliation, customer support and replaying anything a webhook missed. [The integration guide](/integrate) shows the calls.',
    },
    {
      id: 'open-source',
      heading: 'Open source, and readable contracts',
      body: 'The contracts, services and front end are open source at [github.com/conduit-ucpi](https://github.com/conduit-ucpi). The deployed contract code is verified on-chain, so you can check what you are building on before you write a line. [Security](/security) summarises what the contract can and cannot do.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-sandbox',
      q: 'Is there a sandbox?',
      a: 'You can test on the live system with a $0.001 payment, which carries no fee and behaves exactly as a larger one does.',
    },
    {
      id: 'do-i-need-an-api-key',
      q: 'Do I need an API key?',
      a: 'For the checkout script, no. To create payments from your own server, yes: keys are issued on the [API keys](/api-keys) page.',
    },
    {
      id: 'which-chain-and-tokens',
      q: 'Which chain and tokens?',
      a: 'Base, with USDC and USDT.',
    },
    {
      id: 'do-users-need-wallets',
      q: 'Do my users need wallets?',
      a: 'No. Signing in with email or Google creates one they own. Users with a wallet can connect it.',
    },
  ],
  actions: [
    { label: 'Open the integration guide', href: '/integrate' },
    { label: 'Get an API key', href: '/api-keys' },
  ],
  related: ['/for/developers/payments-api', '/for/developers/marketplace-payments', '/for/ai-agents/mcp-payments'],
  updated: UPDATED,
};

/** /for/developers/payments-api. Search: "escrow api". */
export const paymentsApi: LandingPage = {
  path: '/for/developers/payments-api',
  search: 'escrow api',
  seo: {
    title: 'Escrow API Alternative: Protected Payments by API | Stabledrop',
    description: 'Looking for an escrow API? Create payments that wait in a non-custodial contract until a payout date, from your own server. No licence to hold funds, 1% fee.',
    keywords: 'escrow api, escrow payment api, escrow service api, escrow api pricing, payment hold api',
  },
  breadcrumbs: [HOME, DEVELOPERS, { label: 'Payments API', href: '/for/developers/payments-api' }],
  eyebrow: 'For developers',
  heading: 'An escrow API alternative: create payments that wait, without holding funds',
  lead: 'An escrow API lets software hold a buyer\'s money until a condition is met. The catch is custody: whoever holds the money needs the licences and controls that go with it. Stabledrop\'s payments API does the holding in a contract instead. Your server creates a payment with an amount, the two parties and a payout date; the payer funds it; the contract releases it on the date unless the payer disputes. You never hold the funds. The fee is 1%.',
  sections: [
    {
      id: 'what-you-can-build',
      heading: 'What you can build with it',
      body: '- **Payment links from your own system.** Create one when an order or invoice is raised, and send it by email or message.\n- **Deposits and staged payments.** One link per stage, each with its own date.\n- **Pay-on-delivery flows.** Close the dispute window after expected delivery, so the buyer can object if nothing arrives.\n- **Payments between two other parties.** The settlement API names a seller and a buyer, by wallet or by email address, for platforms and agents.',
    },
    {
      id: 'the-shape-of-an-integration',
      heading: 'The shape of an integration',
      body: '1. **Get an API key** on the [API keys](/api-keys) page. A key belongs to your account: payments requested with it are paid into your wallet. Keep it on your server, because anyone holding it can create payment requests in your name.\n2. **Request a payment link.** Your server sends the amount, a description and the time the dispute window closes. The answer contains a link to pay.\n3. **Send your customer the link.** They sign in, see the terms and pay.\n4. **Confirm before you act.** Ask the public results endpoint what was really paid, and to whom, before you ship anything.\n5. **Do nothing at the end of the window.** The contract pays you itself.\n\nThe API keys page shows a working request you can copy once you have a key. To set up a payment between two other parties, use the settlement API: its [reference](https://api.stabledrop.me/api/ap2/settle/doc) describes each call.',
    },
    {
      id: 'how-release-works',
      heading: 'How release works, and what it does not do',
      body: 'Release is by date. When the payout date arrives and there is no open dispute, the seller is paid. There is no call to make and no approval to give.\n\nThat is a deliberate difference from an escrow API with a "release" endpoint. Your server cannot release funds early and cannot be made to. If your product needs release to depend on an event, such as a delivery confirmation, model it with the date and the dispute: set the payout date after the event should have happened, and have the payer dispute if it has not.',
    },
    {
      id: 'pricing-and-limits',
      heading: 'Pricing and limits',
      body: 'Every payment costs 1% with a $0.30 minimum, taken when the payment is created. There is no monthly fee and no charge per API call. Network fees are covered.\n\nPayments are in stablecoins on Base. Parties are screened against sanctions lists, and the [terms of service](/terms-of-service) apply to payments created by API as they do to those made on the site.',
    },
  ],
  faq: [
    {
      id: 'is-this-an-escrow-api',
      q: 'Is this an escrow API?',
      a: 'It does the job people want an escrow API for, holding a payment until a date, but no company holds the money. A contract does, so it is not an escrow service in the regulated sense.',
    },
    {
      id: 'can-my-server-release-funds',
      q: 'Can my server release or refund a payment?',
      a: 'No. Funds are released by the payout date or by a dispute being settled between the parties. That is what keeps your product out of custody.',
    },
    {
      id: 'where-is-the-reference',
      q: 'Where is the API reference?',
      a: 'The [API keys](/api-keys) page shows a working example, and the [settlement API reference](https://api.stabledrop.me/api/ap2/settle/doc) describes every call.',
    },
    {
      id: 'is-there-a-per-call-charge',
      q: 'Is there a charge per API call?',
      a: 'No. The only charge is the 1% fee on each payment.',
    },
  ],
  actions: [
    { label: 'Get an API key', href: '/api-keys' },
    { label: 'Open the integration guide', href: '/integrate' },
  ],
  related: ['/for/developers', '/for/developers/marketplace-payments', '/how-it-works/dispute-resolution'],
  updated: UPDATED,
};

/** /for/developers/marketplace-payments. Search: "marketplace escrow service". */
export const marketplacePayments: LandingPage = {
  path: '/for/developers/marketplace-payments',
  search: 'marketplace escrow service',
  seo: {
    title: 'Marketplace Escrow Service Alternative | Stabledrop',
    description: 'Run a marketplace where buyers are protected and you never hold their money. Each order is a payment in a contract, released to the seller on a payout date.',
    keywords: 'marketplace escrow service, marketplace escrow, stripe marketplace escrow, marketplace payment protection, non-custodial marketplace payments',
  },
  breadcrumbs: [HOME, DEVELOPERS, { label: 'Marketplace payments', href: '/for/developers/marketplace-payments' }],
  eyebrow: 'For developers',
  heading: 'A marketplace escrow service alternative that keeps you out of custody',
  lead: 'A marketplace needs buyers to trust sellers they have never heard of, and the usual answer is for the marketplace to hold the money until delivery. That makes the marketplace a holder of other people\'s funds, with the regulatory weight that carries. With Stabledrop each order is a payment in its own contract: the buyer\'s stablecoins go straight there and are released to the seller on a payout date. Your platform arranges the payment and never touches the money.',
  sections: [
    {
      id: 'the-custody-problem',
      heading: 'The custody problem for marketplaces',
      body: 'The moment a platform takes a buyer\'s payment and later passes it to a seller, it is handling money on behalf of others. Depending on the country, that can mean a payments licence, safeguarded accounts, identity checks on every seller, or a contract with a payment provider that does all of that for a share of each sale.\n\nThose providers also decide which of your sellers they will accept. A marketplace for a category they dislike finds its sellers refused one by one.',
    },
    {
      id: 'how-an-order-flows',
      heading: 'How an order flows',
      body: '1. A buyer places an order on your marketplace.\n2. Your site opens the checkout for that order with the seller\'s wallet as the one to be paid, or your server prepares the payment through the settlement API, naming the seller and the buyer. Either way the payout date falls after expected delivery.\n3. The buyer pays. The funds are now in a contract.\n4. Your server confirms the payment and tells the seller to ship.\n5. On the payout date the contract pays the seller directly.\n\nThe seller is identified by wallet or by email address, so onboarding a seller can be as light as collecting an email.',
    },
    {
      id: 'disputes-on-a-marketplace',
      heading: 'Disputes on a marketplace',
      body: 'A buyer can dispute an order before its payout date, which freezes that order\'s funds. Buyer and seller can settle it themselves. If they cannot, a Third Voter decides with one of them.\n\nFor a marketplace this is a useful place to stand. The parties to a payment can name their own Third Voter in place of the default, so a platform that wants to adjudicate its own disputes can be nominated for the role, while one that does not can leave it to the default rules. Either way the funds go only to the buyer or the seller.',
    },
    {
      id: 'what-to-plan-for',
      heading: 'What to plan for',
      body: '- **Your own revenue.** A payment pays the seller. How your marketplace charges its commission is a design decision to settle early, so [talk to us](mailto:info@stabledrop.me) about your model before you build.\n- **Stablecoins only.** Buyers pay in USDC or USDT. Most marketplaces offer this beside cards, not in place of them.\n- **Your brand.** The [white-label guide](/white-label) covers running the payment pages under your own name.\n- **Your rules.** You remain responsible for what is sold on your platform; our [terms](/terms-of-service) forbid goods that are illegal where either party is.',
    },
  ],
  faq: [
    {
      id: 'what-is-marketplace-escrow',
      q: 'What is marketplace escrow?',
      a: 'An arrangement where a buyer\'s payment is held until the seller delivers. Traditionally the marketplace or its payment provider holds it. Here a contract does.',
    },
    {
      id: 'does-the-marketplace-hold-funds',
      q: 'Does my marketplace ever hold the funds?',
      a: 'No. They go from the buyer\'s wallet to the payment contract and from there to the seller or back to the buyer.',
    },
    {
      id: 'do-sellers-need-to-apply',
      q: 'Do sellers need to be approved by Stabledrop?',
      a: 'There is no seller application. Parties to a payment are screened against sanctions lists.',
    },
    {
      id: 'can-we-decide-disputes-ourselves',
      q: 'Can our marketplace decide disputes?',
      a: 'The parties to a payment can nominate a Third Voter other than the default. Ask us how that fits your flow.',
    },
  ],
  actions: [
    { label: 'Read the payments API page', href: '/for/developers/payments-api' },
    { label: 'White-label guide', href: '/white-label' },
  ],
  related: ['/for/developers/payments-api', '/for/developers', '/how-it-works/dispute-resolution'],
  updated: UPDATED,
};

/** /for/b2b: the hub. Search: "b2b stablecoin payments". */
export const b2bHub: LandingPage = {
  path: '/for/b2b',
  search: 'b2b stablecoin payments',
  seo: {
    title: 'B2B Stablecoin Payments With Delivery Protection | Stabledrop',
    description: 'Pay or bill another business in stablecoins with the payment held until an agreed date. For deposits, supplier payments and invoices across borders. 1% fee.',
    keywords: 'b2b stablecoin payments, stablecoin payments for businesses, b2b crypto payments, business usdc payments',
  },
  breadcrumbs: [HOME, B2B],
  eyebrow: 'For business',
  heading: 'B2B stablecoin payments, held until the date you both agreed',
  lead: 'Businesses use stablecoins to pay each other because the money moves in seconds, on any day, between any two countries. What a plain transfer lacks is the thing trade has always needed: assurance that goods will follow payment, or payment will follow goods. Stabledrop adds it. One business pays into a contract, the other can see the funds are committed, and the contract releases them on an agreed date unless the payer disputes. The fee is 1%.',
  sections: [
    {
      id: 'where-it-fits',
      heading: 'Where it fits in business payments',
      body: 'It is not a treasury system or a replacement for your bank. It is for the payments where trust is the obstacle.',
      table: {
        head: ['Situation', 'What usually happens', 'With a protected payment'],
        rows: [
          ['A deposit to a new supplier', 'The buyer wires money and hopes', 'The supplier sees the deposit committed; the buyer can dispute until the date'],
          ['A first order from a new customer', 'The seller asks for payment in advance, and loses some orders', 'The customer pays in advance without handing the money over'],
          ['A cross-border invoice', 'Days in the banking system, fees at both ends', 'Seconds, same cost for any two countries'],
          ['Long payment terms', 'The seller waits 30 to 90 days', 'The payment is funded on day one and can be [turned into cash early](/for/b2b/early-invoice-settlement)'],
        ],
      },
    },
    {
      id: 'how-a-business-payment-runs',
      heading: 'How a business payment runs',
      body: 'The seller issues a payment request for the invoice amount, addressed to the buyer\'s email, with a payout date that matches the agreed terms. The buyer funds it from a company wallet. Both sides see it as funded. On the payout date the seller is paid.\n\nNothing about your invoicing changes. Reference the invoice number in the payment\'s description, and each payment leaves a public record of its time and amount for your books.',
    },
    {
      id: 'questions-finance-teams-ask',
      heading: 'Questions finance teams ask',
      body: '- **Who has custody?** Nobody. The contract holds the funds and can pay only the two parties.\n- **Is the value stable?** USDC and USDT are each designed to hold one US dollar.\n- **How is it recorded?** As a dollar amount at the time of payment. Converting to bank money later is a separate event.\n- **What about approvals?** The wallet that pays is one your company controls; internal approval is whatever you require before someone signs.\n- **What does it cost?** 1% with a $0.30 minimum, and no network fees.',
    },
    {
      id: 'more-for-business',
      heading: 'More for business',
      body: '- [Supplier payments](/for/b2b/supplier-payments): paying a manufacturer or supplier abroad.\n- [Early invoice settlement](/for/b2b/early-invoice-settlement): getting cash now for a payment that is due later.\n- [Payments API](/for/developers/payments-api): creating payments from your own systems.',
    },
  ],
  faq: [
    {
      id: 'can-a-business-pay-in-stablecoins',
      q: 'Can a business pay another business in stablecoins?',
      a: 'Yes. Both need a wallet, which signing in provides, and a way to buy or sell the stablecoin through an exchange.',
    },
    {
      id: 'is-there-a-limit',
      q: 'Is there a limit on the size of a payment?',
      a: 'The fee is 1% with no cap, so for very large payments compare it with your alternatives. Ask us about high-value payments at [info@stabledrop.me](mailto:info@stabledrop.me).',
    },
    {
      id: 'what-if-the-goods-are-wrong',
      q: 'What if the goods are not what was ordered?',
      a: 'Dispute before the payout date. The funds freeze until the two companies agree a split or a Third Voter settles it.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/for/b2b/supplier-payments', '/for/b2b/early-invoice-settlement', '/for/developers/payments-api'],
  updated: UPDATED,
};

/** /for/b2b/supplier-payments. Search: "pay suppliers in china". */
export const supplierPayments: LandingPage = {
  path: '/for/b2b/supplier-payments',
  search: 'pay suppliers in china',
  seo: {
    title: 'Pay Suppliers in China and Overseas With a Hold | Stabledrop',
    description: 'Paying an overseas supplier a deposit before production? Have it held in a contract until an agreed date, so the supplier sees the funds and you keep a way back.',
    keywords: 'pay suppliers in china, pay overseas suppliers, supplier deposit protection, pay manufacturer safely, pay supplier with usdt',
  },
  breadcrumbs: [HOME, B2B, { label: 'Supplier payments', href: '/for/b2b/supplier-payments' }],
  eyebrow: 'For business',
  heading: 'Pay suppliers in China and overseas without sending the deposit blind',
  lead: 'Importers usually pay a supplier a deposit by bank wire before production and the balance before shipping. Each wire is final, takes days and costs fees at both ends. If your supplier accepts stablecoins, as many exporters now do, there is another way. You pay the deposit into a contract. The supplier can see it is committed and starts production, and the contract releases it on a date you agreed unless you dispute first.',
  sections: [
    {
      id: 'the-usual-terms',
      heading: 'The usual terms, and where the risk sits',
      body: 'A typical order runs 30% on placing the order and 70% before the goods leave. The buyer is exposed twice: the deposit is paid before anything is made, and the balance before anything has been received.\n\nTrade platforms and letters of credit exist to manage this, and they suit large or repeat orders. For a first order of a few thousand dollars from a factory found online, they are often unavailable or cost too much, and the buyer wires the deposit and waits.',
    },
    {
      id: 'structuring-the-payments',
      heading: 'Structuring the two payments',
      body: 'Use one protected payment for each stage, with a payout date tied to something you can check.',
      table: {
        head: ['Payment', 'Amount', 'Payout date', 'What you check before then'],
        rows: [
          ['Deposit', '30%', 'After the agreed date for production samples or photographs', 'That production has genuinely started'],
          ['Balance', '70%', 'After the goods should have shipped, with a margin', 'The shipping documents and tracking'],
        ],
      },
    },
    {
      id: 'what-it-does-and-does-not-cover',
      heading: 'What it does and does not cover',
      body: 'The payout date gives you a window to object before each payment is released. If the factory goes silent after the deposit, you dispute and the deposit is frozen. If the shipping documents do not appear, the same applies to the balance.\n\nIt does not inspect goods. A contract cannot tell whether 2,000 units match the sample. For quality, use an inspection company before the balance\'s payout date, and dispute if the report is bad. It also cannot help after release: once a payout date has passed without a dispute, the payment is final.',
    },
    {
      id: 'practicalities',
      heading: 'Practicalities',
      body: '- **Ask the supplier first.** Many exporters accept USDT; fewer know USDC. Either works here, and both must be on Base.\n- **Put the terms in the description:** the order number, what is being made, and the dates.\n- **Agree the dispute route in your purchase order,** including who you would both accept as Third Voter if you cannot settle it yourselves.\n- **Mind your own rules.** Paying for imports in stablecoins has tax and reporting consequences that differ by country. Ask your accountant.',
    },
  ],
  faq: [
    {
      id: 'what-is-the-safest-way-to-pay-a-supplier',
      q: 'What is the safest way to pay an overseas supplier?',
      a: 'One where each payment is released only after you have evidence of the stage it pays for. Trade platforms, letters of credit and payments with a payout date all do this in different ways.',
    },
    {
      id: 'will-my-supplier-accept-it',
      q: 'Will my supplier accept this?',
      a: 'They need only an email address to be paid. Whether they are willing is a commercial question: suppliers who already take stablecoins usually are, because they can see the funds before starting.',
    },
    {
      id: 'what-does-it-cost-compared-with-a-wire',
      q: 'How does the cost compare with a wire?',
      a: '1% of the amount. On small orders that is often less than wire and conversion charges; on large ones a wire may be cheaper, though slower and with no hold.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'For business', href: '/for/b2b' },
  ],
  related: ['/for/b2b', '/compare/usdt-escrow', '/how-it-works/dispute-resolution'],
  updated: UPDATED,
};

/** /for/b2b/early-invoice-settlement. Search: "early payment discount". */
export const earlyInvoiceSettlement: LandingPage = {
  path: '/for/b2b/early-invoice-settlement',
  search: 'early payment discount',
  seo: {
    title: 'Early Payment Discount vs Selling a Funded Invoice | Stabledrop',
    description: 'An early payment discount gets you cash sooner if the customer agrees. A funded payment can be sold for cash today with no borrowing. How the two compare.',
    keywords: 'early payment discount, get paid early on invoices, invoice factoring alternative, early invoice settlement',
  },
  breadcrumbs: [HOME, B2B, { label: 'Early invoice settlement', href: '/for/b2b/early-invoice-settlement' }],
  eyebrow: 'For business',
  heading: 'Early payment discounts, and another way to be paid early',
  lead: 'An early payment discount, such as 2% off for paying within ten days, is the traditional way to turn a 30 or 60-day invoice into cash sooner. It works only if the customer chooses to take it. Stabledrop offers a different route. When a customer pays into a protected payment up front, with a payout date at the end of the usual terms, you hold something that can be sold: funders can offer you cash today for the right to that payout. You are not borrowing, and the customer is not asked to pay sooner.',
  sections: [
    {
      id: 'how-a-discount-works',
      heading: 'How an early payment discount works',
      body: 'Terms written "2/10 net 30" mean the customer may take 2% off if they pay within ten days; otherwise the full amount is due in thirty. For the seller, giving up 2% to be paid twenty days sooner is expensive money when worked out as an annual rate, but it can be worth it to a business short of cash.\n\nThe weakness is that the decision is the customer\'s. Large customers with their own cash plans often ignore the discount, or take it and pay late anyway.',
    },
    {
      id: 'the-three-routes',
      heading: 'Three ways to be paid early, compared',
      body: 'Each gets cash to the seller before the invoice falls due. They differ in who decides and who carries the risk.',
      table: {
        head: ['', 'Early payment discount', 'Invoice factoring', 'Selling a funded payment'],
        rows: [
          ['Who decides', 'The customer', 'The factoring company', 'You, by accepting an offer'],
          ['Is the customer\'s money already committed?', 'No', 'No', 'Yes: it is in the contract'],
          ['Is it borrowing?', 'No', 'Often treated like it, with recourse to you', 'No'],
          ['Depends on your credit record', 'No', 'Yes, and your customer\'s', 'No'],
          ['Cost', 'The discount you offer', 'A fee and interest', 'The discount a funder offers'],
        ],
      },
    },
    {
      id: 'how-selling-a-payment-works',
      heading: 'How selling a funded payment works',
      body: 'Your customer agrees to pay on your normal terms, say sixty days, but funds the payment on day one. The money is in a contract, with a payout date on day sixty. Nothing else has changed for them: they keep their sixty days to raise a dispute.\n\nYou now hold a payment that is already funded. On the liquidity marketplace, funders can offer to buy the right to its payout at a discount, and if you accept an offer you receive cash now. [The early payment page](/early-payment-offer) lets you model the discount and what faster cash does to your working capital.',
    },
    {
      id: 'what-to-weigh',
      heading: 'What to weigh',
      body: '- **Your customer has to fund up front.** That is a real ask. It is easiest where they would otherwise have paid a deposit, or where you offer a small price reduction in return.\n- **An offer is not guaranteed.** Whether a funder bids, and at what discount, depends on the payment.\n- **Disputes still apply.** The customer can dispute before the payout date, and that risk is part of what a funder prices.\n- **It is in stablecoins.** Both the payment and the cash you receive.',
    },
  ],
  faq: [
    {
      id: 'what-is-an-early-payment-discount',
      q: 'What is an early payment discount?',
      a: 'A reduction in an invoice offered to a customer for paying before the due date, commonly written as terms like 2/10 net 30.',
    },
    {
      id: 'is-selling-a-payment-factoring',
      q: 'Is selling a funded payment the same as factoring?',
      a: 'No. Factoring advances money against an invoice the customer has not yet paid. Here the customer\'s money is already in the contract, so there is no credit risk on the customer to price.',
    },
    {
      id: 'do-i-have-to-sell',
      q: 'Do I have to sell the payment?',
      a: 'No. If you take no offer, you are simply paid in full on the payout date.',
    },
  ],
  actions: [
    { label: 'Model an early payment', href: '/early-payment-offer' },
    { label: 'For business', href: '/for/b2b' },
  ],
  related: ['/for/b2b', '/for/b2b/supplier-payments', '/pricing'],
  updated: UPDATED,
};
