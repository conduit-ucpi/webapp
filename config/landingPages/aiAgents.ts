import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const HUB = { label: 'For AI agents', href: '/for/ai-agents' };
const UPDATED = '2026-11-30';

/** /for/ai-agents: the hub. Search: "ai agent payments". */
export const aiAgentPayments: LandingPage = {
  path: '/for/ai-agents',
  search: 'ai agent payments',
  seo: {
    title: 'AI Agent Payments a Person Can Dispute | Stabledrop',
    description: 'Let an AI agent pay in stablecoins while a person keeps the right to object. Funds wait in a payment contract until the payout date. 1% fee.',
    keywords: 'ai agent payments, agentic payments, agent to agent payments, ai agents usdc payments, stablecoin payments for ai agents, mcp payments',
  },
  breadcrumbs: [HOME, HUB],
  eyebrow: 'For AI agents',
  heading: 'AI agent payments that a person can still dispute',
  lead: 'An AI agent can pay for you with Stabledrop, and you keep the veto. The money goes into a payment contract on Base, waits there until a payout date you set, and only you, the named buyer, can dispute it before then. The agent that paid cannot, and neither can we.',
  sections: [
    {
      id: 'the-problem',
      heading: 'What goes wrong when an agent pays',
      body: 'Most ways for an agent to pay are final the moment they happen. A stablecoin transfer cannot be recalled, and the agent protocols published so far record who authorised a payment without saying what happens if the purchase was wrong.\n\nThat matters more for an agent than for a person. An agent can misread an instruction, buy from the wrong seller, or be talked into a purchase by text it read on a web page. The person it acts for usually finds out afterwards, from a report.\n\nA payment that waits fixes this without slowing the agent down. The agent pays now. The seller sees the money is committed. The person has until the payout date to read what happened and object.',
    },
    {
      id: 'how-it-works',
      heading: 'How an agent pays through Stabledrop',
      body: '1. **The agent asks where the money must go.** It gives the terms: the token, the amount, the seller, the payout date and who may dispute. Stabledrop answers with the payment address and what the seller will receive after the fee.\n2. **The payment is funded.** Either the tokens are sent to that address from any wallet, or the payer signs an authorisation and we relay it, in which case the payer needs no gas.\n3. **The agent gets a signed receipt.** It is in the AP2 receipt format, names the payout and the fee, and anyone can verify it.\n4. **The person can dispute until the payout date.** A dispute freezes the funds. If nobody disputes, the seller is paid automatically on the date.\n\nThe seller and the buyer can each be named by email address. Stabledrop converts an email to the wallet that person owns, creating one if they have never signed in, so an agent never needs to know anyone\'s wallet address.',
    },
    {
      id: 'who-can-do-what',
      heading: 'Who can do what',
      body: 'The design keeps the agent useful and the person in charge.',
      table: {
        head: ['', 'The agent', 'The person (named buyer)', 'Stabledrop'],
        rows: [
          ['Work out where a payment goes', 'Yes', 'Yes', 'Answers the question'],
          ['Move the money', 'Only with a signed authorisation or funds it was given', 'Yes', 'No: the server holds no key and cannot sign'],
          ['Dispute before the payout date', 'No', 'Yes, and nobody else', 'No'],
          ['Take the funds', 'No', 'Only a refund agreed in a dispute', 'No: the contract pays the buyer or the seller, nobody else'],
          ['Check what happened', 'Yes, from the receipt', 'Yes, in the dashboard', 'Signs the receipt'],
        ],
      },
    },
    {
      id: 'disputes',
      heading: 'What a dispute does',
      body: 'A dispute freezes the money; it never moves it. The funds are released when any two of the buyer, the seller and the Third Voter enter the same split. Buyer and seller can settle it between themselves, and if they cannot, the Third Voter\'s vote decides it with either one of them.\n\nStabledrop provides a default Third Voter that follows [published rules](/dispute-policy), and the two parties can name a different one. At no point does anyone but the contract hold the funds.\n\nOne setting deserves care. A payment made with no waiting period has no recourse at all, on purpose and for good. There is no default: the agent has to say which it wants.',
    },
    {
      id: 'connect',
      heading: 'Connect your agent',
      body: 'Stabledrop is an MCP server, so Claude, ChatGPT, Cursor and any other MCP client can use it in plain conversation. It is published in the official MCP registry and at `/.well-known/mcp.json` on this site. The same operations are available over plain HTTP for agents that do not use MCP.\n\nSetup is one address. [MCP setup](/plugins#mcp) shows the configuration for each client, and [MCP payments](/for/ai-agents/mcp-payments) explains what the tools do.',
    },
  ],
  faq: [
    {
      id: 'can-ai-agents-make-payments',
      q: 'Can AI agents make payments?',
      a: 'Yes. An agent with a payment tool can pay in stablecoins today. The open question is what protects the person it acts for. With Stabledrop the payment waits in a contract until a payout date, and the person can dispute it before then.',
    },
    {
      id: 'can-the-agent-take-my-money',
      q: 'Can the agent move money I did not approve?',
      a: 'Not through Stabledrop. The server holds no key and cannot sign anything. A payment is funded either by tokens sent to the payment address or by an authorisation the payer signed for that exact payment.',
    },
    {
      id: 'who-can-dispute',
      q: 'Who can dispute a payment an agent made?',
      a: 'Only the wallet named as the buyer when the payment was prepared. For a payment made on someone\'s behalf that should be the person, not the agent, so the agent names the person by email address or wallet.',
    },
    {
      id: 'what-does-it-cost',
      q: 'What does it cost?',
      a: '1% of the amount, with a $0.30 minimum, taken when the payment is created. The receipt states the fee and what the seller receives. There are no monthly or setup costs. See [pricing](/pricing).',
    },
    {
      id: 'which-tokens',
      q: 'Which tokens and which chain?',
      a: 'Payments an agent makes settle in USDC or USDT on Base. Network fees are covered, so neither the payer nor the seller needs ETH.',
    },
    {
      id: 'agent-to-agent',
      q: 'Does this work for agent-to-agent payments?',
      a: 'Yes. Both sides can be agents, as long as each payment names a buyer who may dispute. For very small, instant payments between machines a dispute window adds nothing; see [x402 refunds](/for/ai-agents/x402-refunds) for where each fits.',
    },
  ],
  actions: [
    { label: 'Set up the MCP server', href: '/plugins#mcp' },
    { label: 'How a protected payment works', href: '/how-it-works' },
  ],
  related: ['/for/ai-agents/mcp-payments', '/for/ai-agents/x402-refunds', '/for/ai-agents/x402-vs-ap2', '/security'],
  updated: UPDATED,
};

/** /for/ai-agents/mcp-payments. Search: "mcp payments". */
export const mcpPayments: LandingPage = {
  path: '/for/ai-agents/mcp-payments',
  search: 'mcp payments',
  seo: {
    title: 'MCP Payments: a Payment Server for AI Agents | Stabledrop',
    description: 'An MCP server that lets Claude, ChatGPT or any MCP client make stablecoin payments a person can dispute. One address to connect, 1% fee.',
    keywords: 'mcp payments, mcp payment gateway, mcp server payments, mcp server stablecoin, claude payments mcp',
  },
  breadcrumbs: [HOME, HUB, { label: 'MCP payments', href: '/for/ai-agents/mcp-payments' }],
  eyebrow: 'For AI agents',
  heading: 'MCP payments: give your agent a payment tool with a human veto',
  lead: 'Stabledrop is an MCP server for payments. Connect one address to Claude, ChatGPT, Cursor or any MCP client and your agent can prepare a stablecoin payment, settle it and prove what happened. The money waits in a payment contract until the payout date, so the person the agent acts for can still object.',
  sections: [
    {
      id: 'what-mcp-payments-are',
      heading: 'What MCP payments are',
      body: 'The Model Context Protocol (MCP) is the standard that lets an AI agent use outside tools. An MCP payment server gives the agent tools for paying: it asks the server what a payment involves, makes it, and checks the result, all inside the conversation.\n\nMost payment servers stop there, and the payment is final. Stabledrop adds a waiting period. The agent pays into a contract, the seller can see the money is committed, and a named person has until the payout date to dispute.',
    },
    {
      id: 'the-tools',
      heading: 'The tools your agent gets',
      body: 'The server offers a small set of tools. An agent normally calls them in this order.',
      table: {
        head: ['Tool', 'What it does'],
        rows: [
          ['`prepare_escrow_payment`', 'Answers where the money must go and what the seller will receive, before anybody signs or sends anything.'],
          ['`settle_escrow_payment`', 'Settles the payment, from funds sent to the address or from the payer\'s signed authorisation, and returns a signed receipt.'],
          ['`check_escrow_payment`', 'Reports the state of a payment: funded, disputed, paid out.'],
          ['`verify_escrow_receipt`', 'Checks that a receipt is genuine and says what it attests.'],
          ['`payment_qr`', 'Makes a QR code a person can scan to fund the payment from their own wallet.'],
        ],
      },
    },
    {
      id: 'what-makes-it-safe',
      heading: 'Why it is safe to hand to an agent',
      body: '- **The server holds no key.** It cannot sign or move money. It is handed a signature, or the funds arrive at the address directly.\n- **The terms are the address.** The payment address is worked out from the terms themselves: token, buyer, seller, amount, payout date and Third Voter. A request whose terms lead anywhere else is refused, so an agent cannot be tricked into paying a different address for the same deal.\n- **Only the named buyer can dispute.** Not the agent that paid and not whoever holds the receipt.\n- **Every payment leaves a receipt.** It is signed, in the AP2 format, and states the payout and the fee.',
    },
    {
      id: 'connect',
      heading: 'Connect it',
      body: 'The server speaks streamable HTTP at `https://api.stabledrop.me/api/ap2/mcp`. Add that address to your client as a remote MCP server or custom connector. [MCP setup](/plugins#mcp) has the exact configuration for Claude Code, Cursor, Claude.ai and ChatGPT.\n\nThe first time your agent calls a tool, the server tells it how its person gets a free access code, which takes about a minute. Using the server means accepting the [terms of service](/terms-of-service).\n\nAgents that do not use MCP can call the same operations over plain HTTP: see the [API reference](https://api.stabledrop.me/api/ap2/settle/doc).',
    },
    {
      id: 'an-example',
      heading: 'A payment from start to finish',
      body: 'Suppose you ask your agent to pay a designer $800 for a logo, and you want two weeks to check the work.\n\n1. **You ask.** "Pay sam@example.com $800 for the logo, and give me 14 days to object."\n2. **The agent prepares the payment.** It calls the prepare tool with the amount, the designer\'s email as the seller, your email as the buyer and a payout date 14 days away. The server answers with the payment address, the fee ($8) and what the designer will receive ($792).\n3. **You fund it.** The agent shows you a QR code or a link, and you approve the payment from your own wallet. Your agent never held your money.\n4. **The agent settles and reports.** It gets a signed receipt and tells you the payment is in place. The designer can see that $792 is committed to them.\n5. **Two weeks pass.** If the logo is fine, you do nothing and the designer is paid on the date. If it never arrives, you raise a dispute from your dashboard and the money is frozen.\n\nThe agent did the tedious part. The decision that matters, whether the work was delivered, stayed with you.',
    },
    {
      id: 'when-to-use',
      heading: 'When this is the right payment tool',
      body: 'Use it when an agent pays on behalf of a real person and the amount is large enough that somebody would want to check it: a supplier invoice, a freelancer, a booking, a purchase from a seller the person has never dealt with.\n\nIt is the wrong tool for fractions of a cent paid per request between machines. Those payments should be instant, and a waiting period would only get in the way. [x402 refunds](/for/ai-agents/x402-refunds) explains the difference.',
    },
  ],
  faq: [
    {
      id: 'is-there-an-mcp-server-for-crypto-payments',
      q: 'Is there an MCP server for crypto payments?',
      a: 'Yes. Stabledrop is one: a remote MCP server for stablecoin payments on Base, with a waiting period in which the buyer can dispute. It is listed in the official MCP registry.',
    },
    {
      id: 'which-clients',
      q: 'Which MCP clients does it work with?',
      a: 'Any client that supports remote MCP servers over streamable HTTP, including Claude, Claude Code, ChatGPT and Cursor.',
    },
    {
      id: 'does-my-agent-need-a-wallet',
      q: 'Does my agent need its own wallet?',
      a: 'No. The payment can be funded from the person\'s wallet, by a signed authorisation or by scanning a QR code. An agent that does hold funds can send them to the payment address directly.',
    },
    {
      id: 'who-pays-gas',
      q: 'Who pays the network fee?',
      a: 'We do. When the payer signs an authorisation, Stabledrop relays it, so the payer needs no ETH.',
    },
    {
      id: 'cost',
      q: 'What does an MCP payment cost?',
      a: '1% of the amount, with a $0.30 minimum. Connecting the server and calling its tools is free. See [pricing](/pricing).',
    },
    {
      id: 'can-i-pay-an-email-address',
      q: 'Can my agent pay someone by email address?',
      a: 'Yes. Wherever a tool asks for the seller or the buyer, an email address works in place of a wallet. The same email always leads to the same wallet, and the person collects the money by signing in with that email.',
    },
  ],
  actions: [
    { label: 'MCP setup', href: '/plugins#mcp' },
    { label: 'All AI agent pages', href: '/for/ai-agents' },
  ],
  related: ['/for/ai-agents', '/for/ai-agents/x402-vs-ap2', '/pricing'],
  updated: UPDATED,
};

/** /for/ai-agents/x402-refunds. Search: "x402 refund". */
export const x402Refunds: LandingPage = {
  path: '/for/ai-agents/x402-refunds',
  search: 'x402 refund',
  seo: {
    title: 'x402 Refunds: When an Agent Pays Wrongly | Stabledrop',
    description: 'x402 payments settle at once and the protocol defines no refund or hold. What that means for AI agents, and how to add a dispute window for larger payments.',
    keywords: 'x402 refund, x402 escrow, x402 dispute, x402 chargeback, x402 payments refund',
  },
  breadcrumbs: [HOME, HUB, { label: 'x402 refunds', href: '/for/ai-agents/x402-refunds' }],
  eyebrow: 'For AI agents',
  heading: 'x402 refunds: there are none, and when that matters',
  lead: 'An x402 payment cannot be refunded by the protocol. It settles on-chain as part of the request, and x402 defines no hold, refund or dispute step. That is the right design for tiny payments between machines. For a larger payment an agent makes for a person, use a payment that waits: Stabledrop holds the funds in a contract until a payout date and lets the person dispute before then.',
  sections: [
    {
      id: 'why-no-refund',
      heading: 'Why x402 has no refund',
      body: 'x402 revives the HTTP status code 402, Payment Required. A server answers a request with a price. The client attaches a signed stablecoin payment and asks again. The payment is settled on-chain and the server returns what was bought.\n\nThe protocol covers that exchange and nothing after it. Once the transfer settles, the money belongs to the seller. Getting it back means the seller choosing to send it, exactly as with any stablecoin transfer. Some projects build refund or hold features on top of x402, but they are separate from the protocol and each works its own way.',
    },
    {
      id: 'when-it-matters',
      heading: 'When the missing refund matters',
      body: 'It depends on what is being bought and for whom.',
      table: {
        head: ['Kind of payment', 'Typical amount', 'Is a final payment acceptable?'],
        rows: [
          ['An agent paying per API call or per page', 'Fractions of a cent', 'Yes. The loss from a bad call is trivial and speed is the point.'],
          ['An agent buying a dataset or a report', 'A few dollars', 'Usually. A bad purchase is an annoyance.'],
          ['An agent paying an invoice, a freelancer or a booking for a person', 'Tens to thousands of dollars', 'No. Somebody will want to check it, and a mistake is expensive.'],
          ['A purchase from a seller nobody has dealt with before', 'Any real amount', 'No. Delivery has not happened when the payment is made.'],
        ],
      },
    },
    {
      id: 'a-payment-that-waits',
      heading: 'The alternative: a payment that waits',
      body: 'People searching for x402 escrow want the same thing escrow gives a person: the seller can see the money, and the buyer can stop it if the goods never come. Stabledrop does that with a contract in place of a company holding the funds.\n\n- The agent pays into a payment contract on Base. The seller can see the funds are committed.\n- The contract releases to the seller on the payout date the two sides agreed.\n- Until then the named buyer can dispute, which freezes the funds.\n- A frozen payment is released when any two of the buyer, the seller and the Third Voter enter the same split.\n\nStabledrop never holds the money, and the contract can pay only the buyer or the seller. The fee is 1%, with a $0.30 minimum.',
    },
    {
      id: 'before-an-agent-pays',
      heading: 'Questions to settle before an agent pays',
      body: 'Whichever way your agent pays, four questions decide whether a final payment is acceptable.\n\n- **Could you shrug off the loss?** If a wrong payment would not be worth five minutes of your time, pay instantly.\n- **Has delivery already happened?** Paying for a response you have just received is different from paying for goods that will arrive next week.\n- **Do you know the seller?** A first purchase from a stranger is where most payment fraud happens, for people and for agents alike.\n- **Will a person read the report?** If somebody is going to check what the agent bought, give them a window in which checking can still change something.\n\nWhen the answers point to caution, the cost of waiting is small. A protected payment still commits the money at once, so the seller can start work or ship. Only the release is delayed.',
    },
    {
      id: 'use-both',
      heading: 'Use each where it fits',
      body: 'These are not rivals. An agent can pay per request with x402 all day and still use a protected payment for the one purchase that matters. Stabledrop is deliberately not built for micropayments: a dispute window on a one-cent payment would be absurd.\n\nThe two even share a mechanism. Both can be funded by the payer signing a token authorisation that somebody else submits, so the payer needs no gas. The difference is where the money goes: straight to the seller, or into a contract that waits.',
    },
  ],
  faq: [
    {
      id: 'can-you-refund-an-x402-payment',
      q: 'Can you refund an x402 payment?',
      a: 'Only if the seller sends the money back. The protocol has no refund step, and a settled stablecoin transfer cannot be reversed by the payer.',
    },
    {
      id: 'does-x402-have-escrow',
      q: 'Does x402 have escrow built in?',
      a: 'No. x402 pays the seller directly. Holding funds until delivery needs something on top of it or beside it, such as a payment contract with a payout date.',
    },
    {
      id: 'is-stabledrop-an-x402-facilitator',
      q: 'Does Stabledrop support x402?',
      a: 'No, and it is not meant to. Stabledrop is for payments worth checking, made on behalf of people. It settles in the AP2 receipt format and is reached through an MCP server or plain HTTP.',
    },
    {
      id: 'how-long-is-the-dispute-window',
      q: 'How long does the buyer have to dispute?',
      a: 'Until the payout date in the payment\'s terms. Whoever prepares the payment chooses it, and it can be zero, which means no recourse at all. The request has to state it; there is no default.',
    },
    {
      id: 'who-decides-a-dispute',
      q: 'Who decides a dispute?',
      a: 'The funds move when any two of the buyer, the seller and the Third Voter agree on the same split. See the [dispute rules](/dispute-policy).',
    },
  ],
  actions: [
    { label: 'See how agents pay with Stabledrop', href: '/for/ai-agents' },
    { label: 'x402 compared with AP2', href: '/for/ai-agents/x402-vs-ap2' },
  ],
  related: ['/for/ai-agents/x402-vs-ap2', '/for/ai-agents/mcp-payments', '/for/ai-agents'],
  updated: UPDATED,
};

/** /for/ai-agents/x402-vs-ap2. Search: "x402 vs ap2". */
export const x402VsAp2: LandingPage = {
  path: '/for/ai-agents/x402-vs-ap2',
  search: 'x402 vs ap2',
  seo: {
    title: 'x402 vs AP2: Agent Payment Protocols Compared | Stabledrop',
    description: 'x402 moves the money; AP2 proves who authorised the payment. A plain comparison of the two agent payment protocols, and the piece neither defines: recourse.',
    keywords: 'x402 vs ap2, x402 protocol, ap2 protocol, agentic payments protocol, agent payment protocols compared',
  },
  breadcrumbs: [HOME, HUB, { label: 'x402 vs AP2', href: '/for/ai-agents/x402-vs-ap2' }],
  eyebrow: 'For AI agents',
  heading: 'x402 vs AP2: two agent payment protocols, and what both leave out',
  lead: 'x402 and AP2 answer different questions. x402 answers "how does software pay for this request?" by settling a stablecoin payment inside an HTTP exchange. AP2 answers "who authorised this purchase?" with signed mandates that travel with the payment. Neither says what happens when the purchase turns out to be wrong. That part, recourse, has to be added.',
  sections: [
    {
      id: 'side-by-side',
      heading: 'Side by side',
      body: 'The two are often mentioned together because both are about agents paying. They sit at different layers.',
      table: {
        head: ['', 'x402', 'AP2'],
        rows: [
          ['What it is', 'A way to pay over HTTP using the 402 Payment Required status', 'The Agent Payments Protocol: a way to prove what a person authorised an agent to buy'],
          ['Question it answers', 'How is this request paid for?', 'Who approved this purchase, and on what terms?'],
          ['Core object', 'A signed stablecoin payment attached to a request', 'A chain of signed mandates: the intent, the checkout and the payment'],
          ['Money it moves', 'Stablecoins, settled on-chain', 'None by itself; it works with cards, bank transfers and stablecoins'],
          ['Best at', 'Small, instant payments between machines', 'Purchases made for a person, where proof of consent matters'],
          ['After settlement', 'Final. No refund or dispute step', 'A receipt that says success or error. No dispute step'],
        ],
      },
    },
    {
      id: 'x402',
      heading: 'What x402 does',
      body: 'A server that wants paying answers a request with status 402 and a price. The client signs a stablecoin payment, attaches it and repeats the request. The payment settles on-chain and the server responds with what was bought.\n\nThere are no accounts, no API keys and no invoices, which is why it suits an agent paying a fraction of a cent for an API call. The payment is final when it settles. [x402 refunds](/for/ai-agents/x402-refunds) covers what that means in practice.',
    },
    {
      id: 'ap2',
      heading: 'What AP2 does',
      body: 'AP2 does not move money. It standardises the evidence around a payment: signed mandates recording what the person asked the agent to do, the checkout they approved and the payment that followed. A merchant or a payment provider can check those and know the agent was acting with authority.\n\nIt is payment-method neutral. The mandates can accompany a card payment or a stablecoin transfer. What AP2 produces at the end is a receipt of what happened.',
    },
    {
      id: 'what-neither-defines',
      heading: 'What neither defines: recourse',
      body: 'Both protocols end at settlement. x402 has paid the seller. AP2 has recorded who authorised what. If the agent bought the wrong thing, or the seller never delivers, neither gives the person a window to reconsider.\n\nCard payments solve this with chargebacks, at a cost to sellers. A stablecoin payment has no chargeback. The alternative is to make the payment wait: put the funds in a contract that pays the seller on an agreed date unless the buyer disputes first.\n\nThat is what Stabledrop adds. It takes a payment, holds it in a non-custodial payment contract on Base for a stated period, and signs a statement of what happened in the AP2 receipt format, so an AP2 verifier can read the result unchanged. A dispute freezes the funds, and they are released when any two of the buyer, the seller and the Third Voter agree on a split.',
    },
    {
      id: 'a-worked-example',
      heading: 'A worked example',
      body: 'A research agent is asked to commission a market report from a freelance analyst for $600.\n\n- **Along the way it pays for data.** It queries three paid APIs at a cent or two per call. x402 suits this: the amounts are trivial and each response is delivered as it is paid for.\n- **It carries proof of its instructions.** The mandates say the person asked for a report on this subject, up to this budget. That is AP2\'s job, and it lets the analyst trust that the agent is acting for somebody.\n- **It pays the analyst.** This is the payment that could go wrong: $600, a stranger, and delivery a week away. Sent directly, the money is gone whether or not the report arrives. Sent as a protected payment, it is committed to the analyst today and released on the payout date, unless the person disputes first.\n\nThree different jobs, and no single protocol does all of them.',
    },
    {
      id: 'which-to-use',
      heading: 'Which to use',
      body: '- **Paying per request, in tiny amounts, between machines:** x402.\n- **Proving a person authorised a purchase:** AP2, with whichever payment method suits.\n- **A purchase a person would want to check before the seller is paid:** a payment with a dispute window, which is what [Stabledrop provides for agents](/for/ai-agents).\n\nThey combine. An agent can carry AP2 mandates, pay small costs with x402 along the way, and settle the purchase itself as a protected payment.',
    },
  ],
  faq: [
    {
      id: 'is-ap2-a-competitor-to-x402',
      q: 'Is AP2 a competitor to x402?',
      a: 'No. AP2 is about authorisation and evidence, and x402 is about settlement. A stablecoin payment made under AP2 can be settled the same way an x402 payment is.',
    },
    {
      id: 'who-made-them',
      q: 'Who is behind each protocol?',
      a: 'x402 was started by Coinbase and is developed in the open. AP2 was published by Google with partners from the payments industry. Both are open specifications.',
    },
    {
      id: 'can-an-agent-payment-be-disputed',
      q: 'Can a payment made under x402 or AP2 be disputed?',
      a: 'Not through either protocol. A dispute needs the funds to still be somewhere they can be frozen, which means paying into a contract with a payout date in place of paying the seller directly.',
    },
    {
      id: 'does-stabledrop-implement-ap2',
      q: 'Does Stabledrop implement AP2?',
      a: 'It produces AP2 receipts. It settles a payment into a contract with a dispute window and signs the result in AP2\'s receipt format. It does not verify mandates; a caller that has them remains responsible for checking them.',
    },
    {
      id: 'what-is-a-mandate',
      q: 'What is an AP2 mandate?',
      a: 'A signed statement of consent. One records what the person asked for, another the checkout they approved, another the payment. Together they show the agent did what it was told.',
    },
  ],
  actions: [
    { label: 'How agents pay with Stabledrop', href: '/for/ai-agents' },
    { label: 'MCP payments', href: '/for/ai-agents/mcp-payments' },
  ],
  related: ['/for/ai-agents/x402-refunds', '/for/ai-agents/mcp-payments', '/for/ai-agents'],
  updated: UPDATED,
};
