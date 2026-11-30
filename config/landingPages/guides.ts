import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const HUB = { label: 'Guides', href: '/guides' };
const GLOSSARY = { label: 'Glossary', href: '/guides/glossary' };
const UPDATED = '2026-11-30';

/**
 * Guides answer a general question first and mention Stabledrop second: they exist so the product
 * pages have something to link to, and so that a search engine or an assistant quoting an answer
 * has one to quote. The glossary entries are short on purpose, one term each.
 */

/** /guides: the hub. Search: "stablecoin payment guides". */
export const guidesHub: LandingPage = {
  path: '/guides',
  search: 'stablecoin payment guides',
  seo: {
    title: 'Guides to Stablecoin Payments and Payment Protection | Stabledrop',
    description: 'Plain-language guides to stablecoin payments: whether they can be reversed, how to send USDC, USDC against USDT, and a glossary of the terms you will meet.',
    keywords: 'stablecoin payment guides, stablecoin payments explained, usdc guide, crypto payment protection guide',
  },
  breadcrumbs: [HOME, HUB],
  eyebrow: 'Guides',
  heading: 'Guides to stablecoin payments and how to protect them',
  lead: 'These guides answer the questions people ask before they make or accept a stablecoin payment. Each one gives the general answer first, so it is useful whether or not you ever use Stabledrop, and then says where a protected payment fits. The glossary explains the terms used across the site.',
  sections: [
    {
      id: 'the-guides',
      heading: 'The guides',
      body: 'Start with whichever question is yours. The first is the general introduction, and the rest each take one question that people ask before making or accepting a payment. None assumes you have used a stablecoin before, and each one ends by pointing to the page on this site that deals with the practical side.',
      table: {
        head: ['Question', 'Guide'],
        rows: [
          ['What are stablecoin payments and how do they work?', '[Stablecoin payments](/guides/stablecoin-payments)'],
          ['Can a stablecoin payment be reversed?', '[Can stablecoin payments be reversed?](/guides/can-stablecoin-payments-be-reversed)'],
          ['Can I charge back a crypto payment?', '[Can you chargeback crypto?](/guides/can-you-chargeback-crypto)'],
          ['How do I send USDC to someone?', '[How to send USDC](/guides/how-to-send-usdc)'],
          ['Which should I use, USDC or USDT?', '[USDC vs USDT](/guides/usdc-vs-usdt)'],
        ],
      },
    },
    {
      id: 'the-glossary',
      heading: 'The glossary',
      body: 'Short definitions of the terms that come up when a payment is held until a date: [dispute window](/guides/glossary/dispute-window), [Third Voter](/guides/glossary/third-voter), [non-custodial payment](/guides/glossary/non-custodial-payment), [smart contract escrow](/guides/glossary/smart-contract-escrow), [chargeback](/guides/glossary/chargeback), [gasless payment](/guides/glossary/gasless-payment) and [payment request](/guides/glossary/payment-request). The [glossary index](/guides/glossary) lists them all.',
    },
    {
      id: 'how-these-are-written',
      heading: 'How these are written',
      body: 'Every guide is written to be checked. Where a figure about another company appears anywhere on this site, it was read from that company\'s own published page and dated. Where something is our own judgement, it says so. Nothing here is legal, tax or investment advice.\n\nIf you find an error, write to [info@stabledrop.me](mailto:info@stabledrop.me) and it will be corrected.\n\nThe guides are kept short on purpose. Each one answers its question in the first paragraph, so you can stop reading as soon as you have what you came for, and the detail that follows is there for anyone who wants to check the reasoning.',
    },
  ],
  faq: [
    {
      id: 'who-writes-these',
      q: 'Who writes these guides?',
      a: 'Stabledrop, the service that runs protected payments on Base. The guides explain the subject generally and say plainly where our own product comes in.',
    },
    {
      id: 'are-the-guides-advice',
      q: 'Are the guides financial advice?',
      a: 'No. They explain how payments work. For decisions about tax, law or investment, ask a professional.',
    },
    {
      id: 'where-do-i-start',
      q: 'Where should I start if I am new to stablecoins?',
      a: 'With [stablecoin payments](/guides/stablecoin-payments), then [how to send USDC](/guides/how-to-send-usdc).',
    },
  ],
  actions: [
    { label: 'How Stabledrop works', href: '/how-it-works' },
    { label: 'Frequently asked questions', href: '/faq' },
  ],
  related: ['/guides/stablecoin-payments', '/guides/can-stablecoin-payments-be-reversed', '/guides/glossary'],
  updated: UPDATED,
};

/** /guides/stablecoin-payments. Search: "stablecoin payments". */
export const stablecoinPayments: LandingPage = {
  path: '/guides/stablecoin-payments',
  search: 'stablecoin payments',
  seo: {
    title: 'Stablecoin Payments Explained: How They Work | Stabledrop',
    description: 'What a stablecoin payment is, how one moves from payer to payee, what it costs, and the one thing it lacks compared with a card: a way to reverse it.',
    keywords: 'stablecoin payments, how do stablecoin payments work, what is a stablecoin payment, how to accept stablecoin payments, how to pay with stablecoins',
  },
  breadcrumbs: [HOME, HUB, { label: 'Stablecoin payments', href: '/guides/stablecoin-payments' }],
  eyebrow: 'Guide',
  heading: 'Stablecoin payments explained: what they are and how they work',
  lead: 'A stablecoin payment is a transfer of a digital coin designed to hold a fixed value, usually one US dollar, sent directly from the payer\'s wallet to the payee\'s over a blockchain network. It settles in seconds, at any hour, between any two countries, for a network fee that is often a fraction of a cent. What it does not have is a bank in the middle, which is both its advantage and the reason it cannot be reversed.',
  sections: [
    {
      id: 'what-a-stablecoin-is',
      heading: 'What a stablecoin is',
      body: 'A stablecoin is a token on a blockchain whose issuer aims to keep it worth a set amount of ordinary money. The two most used, USDC and USDT, are each meant to be worth one US dollar and are backed by reserves held by their issuers.\n\nUnlike Bitcoin, a stablecoin is not something people hold hoping the price rises. It is a way to hold and move dollars without a bank account doing the moving.',
    },
    {
      id: 'how-a-payment-moves',
      heading: 'How a payment moves',
      body: '1. **The payer has a wallet** holding the stablecoin. A wallet is a pair of keys: an address others can pay, and a private key only the owner holds.\n2. **The payer signs a transfer** to the payee\'s address, for an amount.\n3. **The network confirms it,** typically within seconds, and records that the coins now belong to the payee\'s address.\n4. **The payee has the money.** There is no clearing period.\n\nEach step is visible on the public record, so either side can check that a payment happened and when.',
    },
    {
      id: 'compared-with-cards-and-wires',
      heading: 'Compared with cards and bank transfers',
      body: 'The differences come from removing the intermediaries.',
      table: {
        head: ['', 'Card', 'International bank transfer', 'Stablecoin'],
        rows: [
          ['Time to arrive', 'Days to the merchant', 'One to five days', 'Seconds'],
          ['Cost', 'A percentage plus a fixed charge', 'Fees at both ends, plus conversion', 'A small network fee'],
          ['Works at weekends', 'Yes', 'No', 'Yes'],
          ['Can be reversed', 'Yes, by chargeback', 'Rarely', 'No'],
          ['Who can block it', 'The processor or the bank', 'Either bank', 'In general, nobody in the middle'],
        ],
      },
    },
    {
      id: 'paying-and-accepting',
      heading: 'Paying with stablecoins, and accepting them',
      body: 'To **pay**, you need a wallet with the right coin on the right network, and the payee\'s address or a payment link. Getting the coin means buying it from an exchange or an on-ramp. [How to send USDC](/guides/how-to-send-usdc) covers the steps and the mistakes to avoid.\n\nTo **accept**, you need a wallet address to give out, or a checkout that does it for you. A business will also want a way to turn stablecoins into bank money, and a record for its accounts. [For merchants](/for/merchants) covers the options.',
    },
    {
      id: 'the-missing-piece',
      heading: 'The missing piece: recourse',
      body: 'Everything that makes a stablecoin payment fast also makes it final. With no bank between the two parties, nobody can pull a payment back. That is fine between people who trust each other and a real problem between people who do not.\n\nThe fix is to change where the payment goes. If the coins are sent to a contract that pays the payee on an agreed date, the payer has until that date to object. That is what a protected payment is, and [buyer protection](/how-it-works/buyer-protection) explains how it works.',
    },
  ],
  faq: [
    {
      id: 'what-are-stablecoin-payments',
      q: 'What are stablecoin payments?',
      a: 'Payments made in a digital coin that holds a fixed value, such as one US dollar, sent directly between wallets over a blockchain.',
    },
    {
      id: 'are-stablecoin-payments-safe',
      q: 'Are stablecoin payments safe?',
      a: 'The transfer itself is reliable. The risks are human: sending to the wrong address or network, or paying someone who then does not deliver.',
    },
    {
      id: 'do-i-need-a-bank-account',
      q: 'Do I need a bank account to use stablecoins?',
      a: 'Not to hold or send them. You need one, or an exchange, to move between stablecoins and ordinary money.',
    },
    {
      id: 'which-stablecoin-should-i-use',
      q: 'Which stablecoin should I use?',
      a: 'Usually whichever the other party already holds. See [USDC vs USDT](/guides/usdc-vs-usdt).',
    },
  ],
  actions: [
    { label: 'How buyer protection works', href: '/how-it-works/buyer-protection' },
    { label: 'All guides', href: '/guides' },
  ],
  related: ['/guides/how-to-send-usdc', '/guides/can-stablecoin-payments-be-reversed', '/guides/usdc-vs-usdt'],
  updated: UPDATED,
};

/** /guides/can-stablecoin-payments-be-reversed. Search: "are stablecoin payments reversible". */
export const reversible: LandingPage = {
  path: '/guides/can-stablecoin-payments-be-reversed',
  search: 'are stablecoin payments reversible',
  seo: {
    title: 'Are Stablecoin Payments Reversible? | Stabledrop',
    description: 'No: a stablecoin payment cannot be reversed by the sender, a bank or the network. The narrow exceptions, and how to make a payment you can still stop.',
    keywords: 'are stablecoin payments reversible, is usdc reversible, can stablecoin payments be reversed, reverse usdc transaction',
  },
  breadcrumbs: [HOME, HUB, { label: 'Can stablecoin payments be reversed?', href: '/guides/can-stablecoin-payments-be-reversed' }],
  eyebrow: 'Guide',
  heading: 'Are stablecoin payments reversible? No, with two narrow exceptions',
  lead: 'A stablecoin payment is not reversible. Once the network confirms it, the sender cannot recall it, no bank can pull it back, and the network will not undo it. There are two narrow exceptions: the recipient can choose to return it, and the issuer of some stablecoins can freeze coins at an address in cases such as a court order. Neither helps an ordinary buyer. If you need to be able to stop a payment, it has to be made in a way that waits.',
  sections: [
    {
      id: 'why-not',
      heading: 'Why a payment cannot be reversed',
      body: 'Reversing a card payment works because a bank holds the merchant\'s money and can take it back. A stablecoin transfer has no such party. The network\'s whole job is to record that coins moved from one address to another, and to make that record impossible to change afterwards.\n\nThis is deliberate. A record that could be rewritten on request would need someone to decide whose requests to honour, and the design removes that role.',
    },
    {
      id: 'the-exceptions',
      heading: 'The two exceptions, and why they rarely help',
      body: 'Neither is a refund mechanism you can rely on.',
      table: {
        head: ['Exception', 'How it works', 'Why it rarely helps you'],
        rows: [
          ['The recipient sends it back', 'They make a new payment to you', 'It depends entirely on their goodwill'],
          ['The issuer freezes the coins', 'The companies behind USDC and USDT can block specific addresses', 'It is used for sanctions and serious crime, on request from authorities, not for a disputed purchase'],
        ],
      },
    },
    {
      id: 'what-this-means',
      heading: 'What this means when you pay',
      body: '- **Check the address and the network before sending.** A mistake is as final as a correct payment.\n- **Do not pay a stranger for something you have not received,** unless the payment is protected.\n- **Ignore recovery services.** Anyone promising to reverse a transfer for a fee is lying.\n\nAnd when you are paid: a stablecoin payment that has reached you cannot be clawed back months later, which is why merchants who suffer from card chargebacks like them.',
    },
    {
      id: 'a-payment-you-can-stop',
      heading: 'How to make a payment you can still stop',
      body: 'Reversal is impossible after the money arrives, so the protection has to come before. Send the coins to a contract that pays the recipient on a set date. Until that date you can dispute, which freezes the funds, and they are released only when two of you, the recipient and a Third Voter agree how to divide them.\n\nNothing is reversed. The payment simply has not finished yet. This is how a Stabledrop protected payment works; see [buyer protection](/how-it-works/buyer-protection).',
    },
  ],
  faq: [
    {
      id: 'is-usdc-reversible',
      q: 'Is a USDC payment reversible?',
      a: 'No. Once confirmed it cannot be recalled by the sender. Only the recipient can send it back.',
    },
    {
      id: 'can-my-bank-reverse-it',
      q: 'Can my bank or exchange reverse it?',
      a: 'No. They may be able to stop a withdrawal that has not yet been sent, but not a transfer the network has confirmed.',
    },
    {
      id: 'what-if-i-sent-to-the-wrong-address',
      q: 'What if I sent to the wrong address?',
      a: 'If you know who owns it, ask them to return it. If nobody controls the address, the funds are lost.',
    },
    {
      id: 'can-usdc-be-frozen',
      q: 'Can USDC or USDT be frozen?',
      a: 'Their issuers can block particular addresses, which they do in response to legal orders and sanctions. It is not a way to resolve a commercial dispute.',
    },
  ],
  actions: [
    { label: 'How buyer protection works', href: '/how-it-works/buyer-protection' },
    { label: 'All guides', href: '/guides' },
  ],
  related: ['/guides/can-you-chargeback-crypto', '/how-it-works/buyer-protection', '/compare/direct-crypto-transfers'],
  updated: UPDATED,
};

/** /guides/can-you-chargeback-crypto. Search: "can you chargeback crypto". */
export const chargebackCrypto: LandingPage = {
  path: '/guides/can-you-chargeback-crypto',
  search: 'can you chargeback crypto',
  seo: {
    title: 'Can You Chargeback Crypto? What Is Possible | Stabledrop',
    description: 'You cannot charge back a crypto transfer. You may be able to dispute the card or bank payment you used to buy the crypto. What each route can and cannot do.',
    keywords: 'can you chargeback crypto, can you dispute crypto transactions, can crypto transactions be refunded, crypto chargeback',
  },
  breadcrumbs: [HOME, HUB, { label: 'Can you chargeback crypto?', href: '/guides/can-you-chargeback-crypto' }],
  eyebrow: 'Guide',
  heading: 'Can you chargeback crypto? Not the transfer, sometimes the purchase',
  lead: 'You cannot charge back a crypto transfer: a chargeback is a card-network process, and a transfer between wallets involves no card network. What you can sometimes dispute is the card or bank payment you used to buy the crypto in the first place, and only in limited cases. This guide separates the two, because confusing them is how people lose time, and money to "recovery" scams.',
  sections: [
    {
      id: 'two-different-payments',
      heading: 'Two different payments',
      body: 'Buying something with crypto often involves two steps, and they have completely different rules.',
      table: {
        head: ['Step', 'What it is', 'Can it be disputed?'],
        rows: [
          ['1. You buy crypto from an exchange with a card or bank transfer', 'An ordinary payment to the exchange', 'Through your card issuer or bank, in limited cases'],
          ['2. You send that crypto to someone', 'A transfer on a blockchain', 'No. There is nobody to dispute it with'],
        ],
      },
    },
    {
      id: 'disputing-the-purchase',
      heading: 'Disputing the card payment to an exchange',
      body: 'A card dispute covers the transaction between you and the exchange. If your card was used without your permission, or the exchange took your money and never gave you the crypto, you have a case.\n\nIf the exchange delivered the crypto and you then sent it to a fraudster, the exchange did what you paid for. Card issuers generally refuse those disputes, and exchanges may close the accounts of customers who raise them. Rules vary by country and by issuer, so ask yours, but do not count on it.',
    },
    {
      id: 'if-you-have-been-scammed',
      heading: 'If you have been scammed',
      body: '- **Report it quickly** to your bank or card issuer, to the exchange you used, and to the police or your national fraud reporting service. Speed matters if anything can still be stopped.\n- **Keep the transaction details:** addresses, amounts, dates and every message.\n- **Do not pay anyone to recover it.** Recovery services that ask for an upfront fee are a second scam aimed at people who have just lost money.\n- **Expect honesty about the odds.** Funds sent to a fraudster\'s wallet are seldom recovered.',
    },
    {
      id: 'protection-you-arrange-in-advance',
      heading: 'The protection that works is arranged in advance',
      body: 'Because nothing can be done afterwards, the useful question is how to pay so that a chargeback is not needed. A payment into a contract with a payout date gives the buyer a window to dispute before the seller is paid. During that window a dispute freezes the funds; after it, the payment is final for both sides.\n\nIt is not a chargeback. It happens before the money moves on, it costs no fee, and it is settled between buyer, seller and a Third Voter instead of by a bank. [Buyer protection](/how-it-works/buyer-protection) explains it in full.',
    },
  ],
  faq: [
    {
      id: 'can-you-dispute-a-crypto-transaction',
      q: 'Can you dispute a crypto transaction?',
      a: 'Not the transfer itself. There is no authority that can reverse it. You may be able to dispute how you paid the exchange, in limited circumstances.',
    },
    {
      id: 'can-crypto-transactions-be-refunded',
      q: 'Can crypto transactions be refunded?',
      a: 'Only by the person who received the funds sending them back.',
    },
    {
      id: 'will-my-bank-refund-a-crypto-scam',
      q: 'Will my bank refund me if I was scammed?',
      a: 'Sometimes, depending on your country\'s rules and how you paid. Report it at once and ask, but many such claims are refused.',
    },
    {
      id: 'is-there-crypto-with-buyer-protection',
      q: 'Is there a way to pay in crypto with buyer protection?',
      a: 'Yes, if the payment is made into a contract that waits before paying the seller. See [buyer protection](/how-it-works/buyer-protection).',
    },
  ],
  actions: [
    { label: 'How buyer protection works', href: '/how-it-works/buyer-protection' },
    { label: 'All guides', href: '/guides' },
  ],
  related: ['/guides/can-stablecoin-payments-be-reversed', '/compare/direct-crypto-transfers', '/guides/glossary/chargeback'],
  updated: UPDATED,
};

/** /guides/usdc-vs-usdt. Search: "usdc vs usdt". */
export const usdcVsUsdt: LandingPage = {
  path: '/guides/usdc-vs-usdt',
  search: 'usdc vs usdt',
  seo: {
    title: 'USDC vs USDT for Payments: Which to Use | Stabledrop',
    description: 'USDC and USDT both aim to be worth one dollar. For making or taking a payment, the practical differences are who holds which, the network, and cashing out.',
    keywords: 'usdc vs usdt, is usdc safer than usdt, usdc or usdt for payments, difference between usdc and usdt',
  },
  breadcrumbs: [HOME, HUB, { label: 'USDC vs USDT', href: '/guides/usdc-vs-usdt' }],
  eyebrow: 'Guide',
  heading: 'USDC vs USDT for payments: which should you use?',
  lead: 'For a payment, USDC and USDT do the same job: each is a digital coin meant to be worth one US dollar. The choice usually comes down to practical things. Use the one the other party already holds, check you both mean the same network, and think about how you will turn it back into bank money. This guide covers those, and does not try to tell you which is the better investment, because neither is an investment.',
  sections: [
    {
      id: 'what-they-have-in-common',
      heading: 'What they have in common',
      body: 'Both are issued by a company that holds reserves and promises to redeem one coin for one dollar. Both exist on many blockchain networks. Both move in seconds for a small network fee, and neither pays you for holding it.\n\nFor the person making a single payment, they behave identically. The differences are around the edges.',
    },
    {
      id: 'the-practical-differences',
      heading: 'The practical differences',
      body: 'These are general characteristics, not a ranking.',
      table: {
        head: ['', 'USDC', 'USDT'],
        rows: [
          ['Issuer', 'Circle', 'Tether'],
          ['Where it is most used', 'North America and Europe, and by businesses', 'Worldwide, especially Asia, Latin America and in trading'],
          ['Amount in circulation', 'Smaller', 'Larger'],
          ['Turning it into bank money', 'Often cheaper, particularly in the United States', 'Widely supported; a small exchange fee is common'],
          ['Who tends to ask for it', 'Companies and their accountants', 'Traders and overseas suppliers'],
        ],
      },
    },
    {
      id: 'is-one-safer',
      heading: 'Is one safer than the other?',
      body: 'People ask this because both depend on their issuer keeping enough reserves. Each has had moments when its price moved away from a dollar for a short time, and each recovered. The issuers publish information about their reserves, in different amounts of detail, and regulators in different countries treat them differently.\n\nWe do not rate them. For a payment that is made and received within days, the risk that matters is far more often the other party, or a mistake with an address or network, than the coin. If you plan to hold a large balance for a long time, read each issuer\'s own disclosures and take advice.',
    },
    {
      id: 'the-network-matters-more',
      heading: 'The network matters more than the coin',
      body: 'The commonest way to lose money with either coin is to send it on a network the recipient cannot receive on. "USDT" on one network and "USDT" on another are separate, and a payment sent to the wrong one is usually lost.\n\nAlways agree the network as well as the coin. A Stabledrop protected payment uses Base for both USDC and USDT.',
    },
  ],
  faq: [
    {
      id: 'is-usdc-safer-than-usdt',
      q: 'Is USDC safer than USDT?',
      a: 'Both aim to hold one dollar and both rely on their issuer\'s reserves. We do not rank them. For a short-lived payment, the practical risks lie elsewhere.',
    },
    {
      id: 'which-is-better-for-business',
      q: 'Which is better for business payments?',
      a: 'Whichever your counterparty uses. Businesses in the United States and Europe more often prefer USDC; many overseas suppliers prefer USDT.',
    },
    {
      id: 'can-i-swap-between-them',
      q: 'Can I swap one for the other?',
      a: 'Yes, on most exchanges, for a small fee.',
    },
    {
      id: 'does-the-fee-differ',
      q: 'Does Stabledrop charge differently for each?',
      a: 'No. The fee is 1% with a $0.30 minimum for either.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'All guides', href: '/guides' },
  ],
  related: ['/compare/usdc-escrow', '/compare/usdt-escrow', '/guides/how-to-send-usdc'],
  updated: UPDATED,
};

/** /guides/how-to-send-usdc. Search: "how to send usdc". */
export const howToSendUsdc: LandingPage = {
  path: '/guides/how-to-send-usdc',
  search: 'how to send usdc',
  seo: {
    title: 'How to Send USDC to Someone, Step by Step | Stabledrop',
    description: 'How to send USDC: the wallet, the address, the network and the fee, the mistakes that lose money, and how to pay someone using only their email address.',
    keywords: 'how to send usdc, how to pay someone in usdc, how to pay with usdc, how to receive usdc, send usdc to another wallet',
  },
  breadcrumbs: [HOME, HUB, { label: 'How to send USDC', href: '/guides/how-to-send-usdc' }],
  eyebrow: 'Guide',
  heading: 'How to send USDC to someone, step by step',
  lead: 'To send USDC you need four things: a wallet holding USDC, the recipient\'s address, agreement on which network to use, and a little of that network\'s own coin to pay the fee. Get the address and network right and the payment arrives in seconds. Get either wrong and the money is usually gone. This guide walks through each step, then shows two ways to avoid the awkward parts.',
  sections: [
    {
      id: 'the-steps',
      heading: 'The steps',
      body: '1. **Get USDC into a wallet.** Buy it on an exchange, or in a wallet app that sells it. A balance on an exchange can usually be sent from there directly.\n2. **Ask the recipient for their address and network.** The address is a long string starting with 0x on most networks. The network is a separate fact, such as Base or Ethereum.\n3. **Paste the address into the send screen.** Do not type it. Compare the first and last four characters with what you were given.\n4. **Choose the same network the recipient named.**\n5. **Enter the amount and review.** The screen shows the network fee.\n6. **Confirm.** The transfer usually completes within a minute.\n7. **Tell the recipient,** and share the transaction link so they can see it.',
    },
    {
      id: 'the-mistakes',
      heading: 'The mistakes that lose money',
      body: 'Each of these is common and none can be undone.',
      table: {
        head: ['Mistake', 'What happens', 'How to avoid it'],
        rows: [
          ['Wrong network', 'The USDC goes somewhere the recipient cannot reach', 'Agree the network explicitly, every time'],
          ['A changed address', 'Malware swaps a copied address for a thief\'s', 'Check the first and last characters after pasting'],
          ['No coin for the fee', 'The payment will not send', 'Keep a little of the network\'s coin, or use a service that pays the fee'],
          ['Sending to an exchange without a required note', 'The deposit is not credited', 'Read the exchange\'s deposit instructions'],
          ['Paying a stranger up front', 'They keep the money and send nothing', 'Use a payment that waits'],
        ],
      },
    },
    {
      id: 'send-a-test-first',
      heading: 'Send a small test first',
      body: 'For any payment that matters, to an address you have not used before, send a dollar first and ask the recipient to confirm it arrived. It costs a second network fee and a few minutes, and it catches a wrong address or network before the real money moves.',
    },
    {
      id: 'two-easier-ways',
      heading: 'Two easier ways',
      body: 'If the steps above seem a lot to ask of the other person, there are ways around them.\n\n- **Pay an email address.** With Stabledrop you can pay someone knowing only their email. It leads to a wallet they own, and neither of you needs the network\'s own coin, because the fee is paid for you. See [pay by email](/how-it-works/pay-by-email-and-gasless).\n- **Use a payment link.** The recipient creates a request and sends you a link. The address, network and amount are already filled in, so there is nothing to mistype.\n\nBoth can also hold the payment until a date, so you can dispute if what you paid for does not arrive.',
    },
  ],
  faq: [
    {
      id: 'what-network-should-i-send-usdc-on',
      q: 'Which network should I send USDC on?',
      a: 'The one the recipient tells you they can receive on. There is no universally right answer, only the one you both agree.',
    },
    {
      id: 'how-much-does-it-cost-to-send-usdc',
      q: 'How much does it cost to send USDC?',
      a: 'A network fee that depends on the network: fractions of a cent on some, more on others. Exchanges may add a withdrawal charge.',
    },
    {
      id: 'how-long-does-it-take',
      q: 'How long does a USDC transfer take?',
      a: 'Usually seconds to a minute once sent. An exchange may take longer to process the withdrawal first.',
    },
    {
      id: 'how-do-i-receive-usdc',
      q: 'How do I receive USDC?',
      a: 'Give the sender your wallet address and the network. With Stabledrop you can give your email address instead.',
    },
  ],
  actions: [
    { label: 'Pay someone by email', href: '/how-it-works/pay-by-email-and-gasless' },
    { label: 'All guides', href: '/guides' },
  ],
  related: ['/how-it-works/pay-by-email-and-gasless', '/guides/usdc-vs-usdt', '/guides/stablecoin-payments'],
  updated: UPDATED,
};

// ---------------------------------------------------------------------------
// Glossary
// ---------------------------------------------------------------------------

const term = (slug: string, label: string) => [HOME, HUB, GLOSSARY, { label, href: `/guides/glossary/${slug}` }];

/** /guides/glossary: the index. Search: "stablecoin payment glossary". */
export const glossaryIndex: LandingPage = {
  path: '/guides/glossary',
  search: 'stablecoin payment glossary',
  seo: {
    title: 'Glossary of Protected Payment Terms | Stabledrop',
    description: 'Short definitions of the terms used when a stablecoin payment is held until a date: dispute window, Third Voter, non-custodial, gasless, chargeback and more.',
    keywords: 'stablecoin payment glossary, crypto payment terms, payment protection glossary',
  },
  breadcrumbs: [HOME, HUB, GLOSSARY],
  eyebrow: 'Glossary',
  heading: 'Glossary: the terms used in protected payments',
  lead: 'This glossary defines the words that come up when a payment is held until a date instead of being sent straight to the seller. Each entry gives a one-sentence definition, then enough explanation to use the term correctly.',
  sections: [
    {
      id: 'the-terms',
      heading: 'The terms',
      body: 'Seven terms cover almost everything on this site. They are listed alphabetically. If you are new to the subject, read dispute window, Third Voter and non-custodial payment first: between them they describe how a payment can be held without anyone holding it, and what happens when buyer and seller disagree. The other four explain words you will meet along the way.',
      table: {
        head: ['Term', 'In one line'],
        rows: [
          ['[Chargeback](/guides/glossary/chargeback)', 'A card payment reversed by the cardholder\'s bank'],
          ['[Dispute window](/guides/glossary/dispute-window)', 'The time in which a buyer can object before the seller is paid'],
          ['[Gasless payment](/guides/glossary/gasless-payment)', 'A blockchain payment whose network fee someone else pays'],
          ['[Non-custodial payment](/guides/glossary/non-custodial-payment)', 'A payment no company ever holds'],
          ['[Payment request](/guides/glossary/payment-request)', 'A seller\'s invitation to pay, with the terms attached'],
          ['[Smart contract escrow](/guides/glossary/smart-contract-escrow)', 'Code, not a company, holding funds until a condition is met'],
          ['[Third Voter](/guides/glossary/third-voter)', 'The party whose vote can settle a dispute with one side'],
        ],
      },
    },
    {
      id: 'two-words-we-use-carefully',
      heading: 'Two words we use carefully',
      body: '**Escrow** is a regulated activity in many places: a licensed company holding money for two parties. Stabledrop is not that, so we describe what we offer as a protected payment and use "escrow" only when comparing.\n\n**Payout date** is the term for the date the contract pays the seller. You may see "expiry" or "release date" used for the same thing elsewhere.\n\n**Third Voter** is always written that way. It is a role with one narrow power, to agree with one of the two parties, and words such as judge or referee would suggest more than it can do.',
    },
  ],
  faq: [
    {
      id: 'what-is-a-protected-payment',
      q: 'What is a protected payment?',
      a: 'A stablecoin payment sent to a contract that pays the seller on an agreed date, with the buyer able to dispute before then. Nobody holds the funds in between.',
    },
    {
      id: 'what-is-a-payout-date',
      q: 'What is a payout date?',
      a: 'The date written into a protected payment on which the seller is paid automatically, unless a dispute has frozen the funds.',
    },
    {
      id: 'where-are-the-rules',
      q: 'Where are the full rules?',
      a: 'In the [dispute rules](/dispute-policy) and the [terms of service](/terms-of-service).',
    },
  ],
  actions: [
    { label: 'All guides', href: '/guides' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/guides', '/how-it-works/dispute-resolution', '/security'],
  updated: UPDATED,
};

/** Glossary: "what is a dispute window". */
export const glossDisputeWindow: LandingPage = {
  path: '/guides/glossary/dispute-window',
  search: 'what is a dispute window',
  seo: {
    title: 'What Is a Dispute Window? Definition | Stabledrop Glossary',
    description: 'A dispute window is the period in which a buyer can object to a payment before the seller receives it. How it differs from a chargeback period, with examples.',
    keywords: 'dispute window, payment dispute window, what is a dispute window, dispute period',
  },
  breadcrumbs: term('dispute-window', 'Dispute window'),
  eyebrow: 'Glossary',
  heading: 'Dispute window',
  lead: 'A dispute window is the period during which a buyer can object to a payment before the seller receives it. In a protected payment it runs from the moment the buyer pays until the payout date. A dispute raised inside the window freezes the funds; once the window closes, the seller is paid and the payment is final.',
  sections: [
    {
      id: 'how-it-differs-from-a-chargeback-period',
      heading: 'How it differs from a chargeback period',
      body: 'A card chargeback period runs after the merchant has been paid, often for months, and a successful chargeback takes the money back. A dispute window runs before the seller is paid and ends on a known date. The buyer has less time, the seller has certainty, and nothing is ever clawed back.',
    },
    {
      id: 'choosing-its-length',
      heading: 'Choosing its length',
      body: 'The window should cover delivery plus enough time to check what arrived. A day or two suits a digital download. A shipped parcel needs the delivery time and several days more. An account or a domain needs long enough for the handover to prove it has held.\n\nA window can be zero. That makes the payment final at once, with no recourse, and has to be chosen on purpose.',
    },
    {
      id: 'an-example',
      heading: 'An example',
      body: 'A buyer pays $300 on the first of the month with a payout date of the twelfth. Goods are due on the eighth. If they have not come by the eleventh, the buyer disputes and the $300 stays frozen. If the buyer does nothing, the seller is paid on the twelfth.',
    },
  ],
  faq: [
    {
      id: 'who-sets-the-dispute-window',
      q: 'Who sets the dispute window?',
      a: 'Whoever creates the payment proposes the payout date, and the buyer accepts it by paying. If it is too short, ask for a new request before funding.',
    },
    {
      id: 'can-it-be-extended',
      q: 'Can the window be extended once a payment is funded?',
      a: 'Not directly. A buyer who needs more time raises a dispute before the payout date, which keeps the funds frozen while the two sides sort it out.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Buyer protection', href: '/how-it-works/buyer-protection' }],
  related: ['/guides/glossary/third-voter', '/guides/glossary/chargeback', '/how-it-works/buyer-protection'],
  updated: UPDATED,
};

/** Glossary: "what is a third voter". */
export const glossThirdVoter: LandingPage = {
  path: '/guides/glossary/third-voter',
  search: 'what is a third voter',
  seo: {
    title: 'What Is a Third Voter? Definition | Stabledrop Glossary',
    description: 'The Third Voter is the party, besides buyer and seller, whose vote can settle a disputed payment. What it can and cannot do, and who fills the role.',
    keywords: 'third voter, dispute third party, two of three dispute resolution, payment dispute voter',
  },
  breadcrumbs: term('third-voter', 'Third Voter'),
  eyebrow: 'Glossary',
  heading: 'Third Voter',
  lead: 'The Third Voter is the party, alongside the buyer and the seller, whose vote can settle a disputed protected payment. Disputed funds are released when any two of the three enter the same split. The Third Voter therefore cannot decide alone: its vote has effect only when it matches the buyer\'s or the seller\'s.',
  sections: [
    {
      id: 'why-it-exists',
      heading: 'Why it exists',
      body: 'Without a third party, a dispute between two people who will not agree would stay frozen for ever, and so would one where a party simply stops answering. The Third Voter is the way out of that deadlock. In most disputes it is never needed, because buyer and seller settle between themselves.',
    },
    {
      id: 'what-it-can-and-cannot-do',
      heading: 'What it can and cannot do',
      body: 'It can enter a figure for how the funds should be divided. It cannot move money by itself, cannot send funds to anyone but the buyer and the seller, and cannot act on a payment that is not in dispute.\n\nThis is the difference from a judge or an escrow agent, who decide alone. Here the most the Third Voter can do is agree with one of the two parties.',
    },
    {
      id: 'who-it-is',
      heading: 'Who it is',
      body: 'Stabledrop provides a default Third Voter, which reaches its vote by the published [dispute rules](/dispute-policy). The buyer and seller can nominate a different one for their payment. The Third Voter is part of the payment\'s terms from the start, so both sides know who it is before any money moves.',
    },
  ],
  faq: [
    {
      id: 'is-the-third-voter-a-person',
      q: 'Is the Third Voter a person?',
      a: 'It is a role. The default is operated by Stabledrop under published rules; a nominated one can be anyone the two parties agree on.',
    },
    {
      id: 'can-the-third-voter-take-the-money',
      q: 'Can the Third Voter take the money?',
      a: 'No. The contract can pay only the buyer and the seller, whatever anyone votes.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'How disputes are resolved', href: '/how-it-works/dispute-resolution' }],
  related: ['/guides/glossary/dispute-window', '/how-it-works/dispute-resolution', '/guides/glossary/non-custodial-payment'],
  updated: UPDATED,
};

/** Glossary: "what is a non-custodial payment". */
export const glossNonCustodial: LandingPage = {
  path: '/guides/glossary/non-custodial-payment',
  search: 'what is a non-custodial payment',
  seo: {
    title: 'What Is a Non-Custodial Payment? | Stabledrop Glossary',
    description: 'A non-custodial payment is one that no company holds at any point: funds go from the payer to a contract or to the payee. Why that matters, and how to tell.',
    keywords: 'non-custodial payment, non custodial meaning, custodial vs non-custodial payment, non-custodial crypto payment',
  },
  breadcrumbs: term('non-custodial-payment', 'Non-custodial payment'),
  eyebrow: 'Glossary',
  heading: 'Non-custodial payment',
  lead: 'A non-custodial payment is one in which no company ever has control of the money. The funds move from the payer\'s own wallet to the payee, or to a contract that will pay the payee, without resting in an account belonging to a payment provider. The opposite is a custodial payment, where a provider receives the money first and passes it on.',
  sections: [
    {
      id: 'custodial-and-non-custodial',
      heading: 'Custodial and non-custodial compared',
      body: 'Custody means being able to move the money. A card processor, a bank and a traditional escrow company are all custodians: for a time, your money is theirs to hold. That gives them duties, which is why they are licensed, and powers, which is why they can freeze, delay or reverse a payment.\n\nIn a non-custodial arrangement those powers do not exist, because nobody is in a position to use them.',
      table: {
        head: ['', 'Custodial', 'Non-custodial'],
        rows: [
          ['Who can move the funds', 'The provider', 'Only the parties, or code they agreed to'],
          ['Can the provider freeze them', 'Yes', 'No'],
          ['If the provider fails', 'Funds may be tied up', 'Funds are unaffected'],
          ['Who is responsible for mistakes', 'Often the provider', 'The user'],
        ],
      },
    },
    {
      id: 'how-to-tell',
      heading: 'How to tell which you are using',
      body: 'Ask where the money is between leaving the payer and reaching the payee. If the answer is "with us" or "in your balance", it is custodial. If the answer is an address on a public blockchain whose rules anyone can read, it is non-custodial.\n\nA Stabledrop protected payment is the second kind: the funds are in a contract made for that payment, and it can pay only the buyer or the seller.',
    },
  ],
  faq: [
    {
      id: 'is-non-custodial-safer',
      q: 'Is non-custodial safer?',
      a: 'It removes the risk of a provider failing, freezing or misusing funds. It puts more responsibility on you: nobody can correct your mistakes.',
    },
    {
      id: 'does-non-custodial-mean-unregulated',
      q: 'Does non-custodial mean unregulated?',
      a: 'No. Other rules still apply, such as sanctions law and consumer law. It means the specific rules for holding other people\'s money are not engaged.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Security', href: '/security' }],
  related: ['/guides/glossary/smart-contract-escrow', '/security', '/guides/glossary/third-voter'],
  updated: UPDATED,
};

/** Glossary: "what is smart contract escrow". */
export const glossSmartContractEscrow: LandingPage = {
  path: '/guides/glossary/smart-contract-escrow',
  search: 'what is smart contract escrow',
  seo: {
    title: 'What Is Smart Contract Escrow? | Stabledrop Glossary',
    description: 'Smart contract escrow means code on a blockchain holding funds until a condition is met, in place of a company. How it works, its limits and what to check.',
    keywords: 'smart contract escrow, what is smart contract escrow, blockchain escrow, escrow smart contract meaning',
  },
  breadcrumbs: term('smart-contract-escrow', 'Smart contract escrow'),
  eyebrow: 'Glossary',
  heading: 'Smart contract escrow',
  lead: 'Smart contract escrow is the common name for an arrangement in which a program on a blockchain holds funds and releases them when a condition is met, doing the job a company does in traditional escrow. The condition is written into the code, so neither party has to trust the other, or a middleman, to honour it.',
  sections: [
    {
      id: 'how-it-works',
      heading: 'How it works',
      body: 'A smart contract is code deployed to a blockchain, with its own address that can hold funds. Once deployed, it does only what its code allows. A contract written to hold a payment might say: release to the seller after this date, unless the buyer has objected; and if the buyer has objected, release only as two of three named parties direct.\n\nBecause the code is public, anyone can read exactly what can happen to the money before sending any.',
    },
    {
      id: 'its-limits',
      heading: 'Its limits',
      body: 'A contract knows only what is on the blockchain. It can check a date or a signature. It cannot see whether a parcel arrived or whether work was good. So real-world conditions are handled indirectly, usually by a waiting period in which a person can object.\n\nIt is also only as sound as its code. A flaw can lose funds, which is why published, verified and widely used code is preferable to something written for one deal.',
    },
    {
      id: 'a-note-on-the-word',
      heading: 'A note on the word escrow',
      body: 'In law, escrow usually means a licensed third party holding assets. A smart contract arrangement has no such third party, which is why it does not fit the regulated meaning. Stabledrop uses contracts in this way and calls the result a protected payment, to avoid suggesting it is a licensed escrow service.',
    },
  ],
  faq: [
    {
      id: 'is-smart-contract-escrow-safe',
      q: 'Is smart contract escrow safe?',
      a: 'It removes the risk of a dishonest or failing middleman. The remaining risks are in the code and in the rules you agreed to, so check both.',
    },
    {
      id: 'can-a-smart-contract-be-changed',
      q: 'Can the rules be changed after I pay?',
      a: 'That depends on how the contract was written. Look for code that is verified and cannot be altered for a payment already made.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Crypto escrow alternative', href: '/compare/crypto-escrow' }],
  related: ['/compare/crypto-escrow', '/guides/glossary/non-custodial-payment', '/security'],
  updated: UPDATED,
};

/** Glossary: "what is a chargeback". */
export const glossChargeback: LandingPage = {
  path: '/guides/glossary/chargeback',
  search: 'what is a chargeback',
  seo: {
    title: 'What Is a Chargeback? Definition and Costs | Stabledrop Glossary',
    description: 'A chargeback is a card payment reversed by the cardholder\'s bank. Who starts one, what it costs a merchant, and why stablecoin payments do not have them.',
    keywords: 'what is a chargeback, chargeback meaning, chargeback definition, chargeback fee',
  },
  breadcrumbs: term('chargeback', 'Chargeback'),
  eyebrow: 'Glossary',
  heading: 'Chargeback',
  lead: 'A chargeback is the reversal of a card payment by the cardholder\'s bank. The cardholder disputes a charge, the bank takes the money back from the merchant, and the merchant then has a limited time to contest it. Chargebacks exist to protect cardholders from fraud and from merchants who do not deliver.',
  sections: [
    {
      id: 'how-one-happens',
      heading: 'How one happens',
      body: 'The cardholder contacts their bank and gives a reason, such as an unauthorised charge or goods not received. The bank credits the cardholder and debits the merchant through the card network. The merchant can submit evidence. The cardholder\'s bank decides, and its decision can be challenged only through further rounds that cost more.',
    },
    {
      id: 'what-it-costs',
      heading: 'What it costs a merchant',
      body: 'The merchant loses the sale amount, usually the goods as well, and pays a fee for each chargeback, commonly $15 to $25, whether or not they win. Too many chargebacks relative to sales and the merchant\'s processor raises its rates, holds a reserve or closes the account.\n\nA chargeback raised by a genuine customer who did receive the goods is called friendly fraud.',
    },
    {
      id: 'why-stablecoins-have-none',
      heading: 'Why stablecoin payments have none',
      body: 'A chargeback needs a bank that can pull money back from the merchant. A stablecoin payment goes directly between wallets, with no such bank, so there is nothing to reverse. Buyers are protected instead by a [dispute window](/guides/glossary/dispute-window) before the seller is paid.',
    },
  ],
  faq: [
    {
      id: 'chargeback-vs-refund',
      q: 'What is the difference between a chargeback and a refund?',
      a: 'A refund is given by the merchant. A chargeback is forced by the cardholder\'s bank and carries a fee and a mark against the merchant.',
    },
    {
      id: 'how-long-can-a-chargeback-be-filed',
      q: 'How long after a purchase can a chargeback be raised?',
      a: 'It depends on the card network and the reason, but commonly up to several months.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Payments with no chargebacks', href: '/for/merchants/stop-chargebacks' }],
  related: ['/for/merchants/stop-chargebacks', '/guides/can-you-chargeback-crypto', '/guides/glossary/dispute-window'],
  updated: UPDATED,
};

/** Glossary: "what is a gasless payment". */
export const glossGasless: LandingPage = {
  path: '/guides/glossary/gasless-payment',
  search: 'what is a gasless payment',
  seo: {
    title: 'What Is a Gasless Payment? | Stabledrop Glossary',
    description: 'A gasless payment is a blockchain payment whose network fee is paid by someone other than the sender, so the sender needs only the token they are paying with.',
    keywords: 'gasless payment, gasless transaction, gasless usdc, what is gas in crypto, pay without eth',
  },
  breadcrumbs: term('gasless-payment', 'Gasless payment'),
  eyebrow: 'Glossary',
  heading: 'Gasless payment',
  lead: 'A gasless payment is a blockchain payment whose network fee is paid by someone other than the person sending it. The fee, called gas, still exists. The sender simply does not need to hold the network\'s own coin to cover it, and can pay using only the token they are sending.',
  sections: [
    {
      id: 'what-gas-is',
      heading: 'What gas is',
      body: 'Every action on a blockchain uses computing work, and the network charges a fee for it in its own coin: ETH on Ethereum and on Base. On some networks the fee is fractions of a cent, but it still has to be paid, and in that particular coin.\n\nThis creates an awkward first step. Someone who has been sent $100 of USDC cannot move it until they have also obtained a little ETH.',
    },
    {
      id: 'how-gasless-works',
      heading: 'How a gasless payment works',
      body: 'The sender signs a message authorising the payment. Signing happens on their own device and costs nothing. A separate service, often called a relayer, submits that signed message to the network and pays the gas.\n\nThe signature fixes the amount and the destination, so the relayer cannot change the payment. It can only deliver it or not.',
    },
    {
      id: 'who-pays',
      heading: 'Who actually pays',
      body: 'Someone always does. A merchant may absorb it, or a service may cover it as part of its fee. Stabledrop pays the network fees for the payments it handles, so buyers and sellers need only USDC or USDT.',
    },
  ],
  faq: [
    {
      id: 'is-a-gasless-payment-free',
      q: 'Is a gasless payment free?',
      a: 'Free of the network fee for the sender. The service providing it may charge in another way.',
    },
    {
      id: 'is-gasless-less-secure',
      q: 'Is a gasless payment less secure?',
      a: 'No. The sender\'s signature controls what happens. The party paying the gas cannot alter the amount or the recipient.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Pay by email, gasless', href: '/how-it-works/pay-by-email-and-gasless' }],
  related: ['/how-it-works/pay-by-email-and-gasless', '/guides/how-to-send-usdc', '/guides/glossary/payment-request'],
  updated: UPDATED,
};

/** Glossary: "what is a payment request". */
export const glossPaymentRequest: LandingPage = {
  path: '/guides/glossary/payment-request',
  search: 'what is a payment request',
  seo: {
    title: 'What Is a Payment Request? | Stabledrop Glossary',
    description: 'A payment request is a seller\'s invitation to pay, carrying the amount and terms, which the payer completes from a link. How it differs from an invoice.',
    keywords: 'payment request, what is a payment request, payment request vs invoice, payment link',
  },
  breadcrumbs: term('payment-request', 'Payment request'),
  eyebrow: 'Glossary',
  heading: 'Payment request',
  lead: 'A payment request is an invitation to pay, created by the person who is to be paid. It carries the amount and the terms, and reaches the payer as a link, usually by email. The payer opens it, checks the details and pays. The request does the work of an address, an amount and a reference in a single step.',
  sections: [
    {
      id: 'what-it-contains',
      heading: 'What a Stabledrop payment request contains',
      body: 'Four things: who is to pay, identified by email address; the amount, in USDC or USDT; a description of what the payment is for; and a payout date, which is when the seller will be paid and the last moment the buyer can dispute.\n\nBecause the seller sets these and the payer only confirms them, there is no address to copy and no amount to mistype.',
    },
    {
      id: 'request-and-invoice',
      heading: 'Payment request and invoice',
      body: 'The two are related and not the same. An invoice is an accounting document: it states what was supplied, by whom, with tax details. A payment request is an instruction that can be acted on. Businesses commonly issue both, with the invoice number written into the request\'s description.',
    },
    {
      id: 'who-creates-it',
      heading: 'Who creates it',
      body: 'Usually the seller, on the site. A request can also be created by a server through the API, for example when an order is placed, or by an AI agent acting for a person. In each case the payer sees the same thing: the terms, and a button to pay.',
    },
  ],
  faq: [
    {
      id: 'does-a-payment-request-expire',
      q: 'Does a payment request have to be paid?',
      a: 'No. An unpaid request commits nobody. If the terms are wrong, the seller simply creates another.',
    },
    {
      id: 'is-a-payment-link-the-same',
      q: 'Is a payment link the same thing?',
      a: 'A payment link is how a request reaches the payer. The request is the set of terms behind it.',
    },
  ],
  actions: [{ label: 'Back to the glossary', href: '/guides/glossary' }, { label: 'Create a payment request', href: '/create' }],
  related: ['/for/freelancers/crypto-invoice', '/guides/glossary/dispute-window', '/guides/glossary/gasless-payment'],
  updated: UPDATED,
};
