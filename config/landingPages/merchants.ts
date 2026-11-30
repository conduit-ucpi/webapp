import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const HUB = { label: 'For merchants', href: '/for/merchants' };
const UPDATED = '2026-11-30';

/** /for/merchants: the hub. Search: "crypto payment gateway for ecommerce". */
export const merchantsHub: LandingPage = {
  path: '/for/merchants',
  search: 'crypto payment gateway for ecommerce',
  seo: {
    title: 'Crypto Payment Gateway for Ecommerce, No Chargebacks | Stabledrop',
    description: 'Take stablecoin payments on your store for 1%. No application, no reserve and no chargebacks: a buyer can dispute before the payout date, never after.',
    keywords: 'crypto payment gateway for ecommerce, accept stablecoin payments, stablecoin payment gateway, crypto checkout for online store',
  },
  breadcrumbs: [HOME, HUB],
  eyebrow: 'For merchants',
  heading: 'A crypto payment gateway for ecommerce, without chargebacks',
  lead: 'Stabledrop lets an online store take payment in stablecoins for 1%, with nothing to apply for. Your customer pays USDC or USDT into a contract, and you are paid automatically on the payout date. A customer can dispute before that date, which gives them the protection they expect from a card. After it, the money is yours and cannot be clawed back.',
  sections: [
    {
      id: 'what-you-get',
      heading: 'What a store gets',
      body: '- **No chargebacks.** A dispute can only be raised before the payout date, and it freezes the funds without taking them from you.\n- **No application.** There is no underwriting, because we never hold your money. An email address is enough to start.\n- **No reserve and no account to freeze.** Each sale is its own contract. Your funds are in that contract or in your wallet.\n- **One price.** 1% per sale with a $0.30 minimum. No monthly fee, and we pay the network fees.\n- **Customers who can trust a new store.** They know the money does not reach you until the payout date.',
    },
    {
      id: 'what-the-customer-sees',
      heading: 'What your customer sees',
      body: '1. They choose to pay with stablecoins at your checkout.\n2. They sign in with email or Google. If they have no wallet, one is created for them, and it belongs to them.\n3. They see the amount, your store and the payout date, and confirm.\n4. If they have no USDC or USDT, the checkout links to ways of buying some by card or bank transfer.\n\nThey never need ETH for network fees and never type a card number. [The demos](/demos) show the flow on a real store.',
    },
    {
      id: 'ways-to-add-it',
      heading: 'Ways to add it to your store',
      body: 'Pick whichever matches how your store is built.',
      table: {
        head: ['Your store', 'How to add Stabledrop', 'Where to start'],
        rows: [
          ['Any website', 'A script and a pay button', '[Stablecoin checkout](/for/merchants/stablecoin-checkout)'],
          ['You want the quickest route to USDC', 'A step-by-step setup', '[USDC checkout](/for/merchants/usdc-checkout)'],
          ['Shopify or WordPress', 'A plugin', '[Plugins](/plugins)'],
          ['No website at all', 'Send a payment request by email', '[Request a payment](/create)'],
          ['Your own platform', 'The API', '[Integration guide](/integrate)'],
        ],
      },
    },
    {
      id: 'who-it-suits',
      heading: 'Stores it suits best',
      body: '- **Stores selling lawful goods that card processors class as high risk.** With no underwriting there is no application to be refused and no account to be closed.\n- **Stores hit by chargebacks and friendly fraud.** The dispute window closes on the payout date, and a dispute costs you no fee.\n- **Stores selling across borders.** A customer anywhere pays the same way, with no card declines for foreign transactions.\n- **New stores without a trading history.** You can take payments on day one, and a first-time customer has a reason to trust you.\n\nIt suits least a store whose customers have never used a stablecoin and whose card processing works well. There is no harm in offering it alongside, but do not expect it to replace cards there.',
    },
    {
      id: 'the-catch',
      heading: 'The catch',
      body: 'Your customers pay in stablecoins. Some already hold them, and the checkout helps the rest get some, but a customer who will not use a stablecoin cannot pay this way.\n\nSo treat it as an additional way to pay, not a replacement for cards, unless cards are not open to you. It earns its place fastest for stores that lose money to chargebacks, sell across borders, or have had a processor hold their funds.',
    },
    {
      id: 'the-numbers',
      heading: 'The numbers',
      body: 'On a $100 sale you keep $99. There is no per-transaction charge on top, no chargeback fee and nothing held back. [Pricing](/pricing) sets this against card processing line by line, and the [savings calculator](/merchant-savings-calculator) works it out for your own volumes.',
    },
  ],
  faq: [
    {
      id: 'do-i-need-approval',
      q: 'Do I need to be approved to accept payments?',
      a: 'No. There is no application, credit check or waiting period. We never hold your funds, so there is nothing for us to underwrite.',
    },
    {
      id: 'when-do-i-get-paid',
      q: 'When do I get paid?',
      a: 'On the payout date set for the sale, automatically. You choose how many days after purchase that is.',
    },
    {
      id: 'can-a-customer-reverse-a-payment',
      q: 'Can a customer reverse a payment?',
      a: 'They can dispute before the payout date, which freezes the funds until the two of you agree a split or a Third Voter settles it. After the payout date there is no way to take the money back.',
    },
    {
      id: 'how-do-i-get-dollars',
      q: 'How do I turn stablecoins into money in my bank?',
      a: 'Through an exchange. [The FAQ](/faq#how-do-i-turn-stablecoins) explains the usual route and its cost.',
    },
    {
      id: 'which-stablecoins',
      q: 'Which stablecoins can customers pay with?',
      a: 'USDC or USDT, on Base. Both are worth one US dollar each.',
    },
  ],
  actions: [
    { label: 'Add a checkout', href: '/integrate' },
    { label: 'See the demos', href: '/demos' },
  ],
  related: ['/for/merchants/stablecoin-checkout', '/for/merchants/usdc-checkout', '/how-it-works/buyer-protection', '/pricing'],
  updated: UPDATED,
};

/** /for/merchants/stablecoin-checkout. Search: "stablecoin checkout". */
export const stablecoinCheckout: LandingPage = {
  path: '/for/merchants/stablecoin-checkout',
  search: 'stablecoin checkout',
  seo: {
    title: 'Stablecoin Checkout with Buyer Protection | Stabledrop',
    description: 'What a stablecoin checkout is, the two ways one can work, and how to add one where the buyer can dispute and the seller cannot be charged back. 1% per sale.',
    keywords: 'stablecoin checkout, stablecoin checkout for ecommerce, crypto checkout page, stablecoin payment button',
  },
  breadcrumbs: [HOME, HUB, { label: 'Stablecoin checkout', href: '/for/merchants/stablecoin-checkout' }],
  eyebrow: 'For merchants',
  heading: 'Stablecoin checkout: the kind where the buyer is protected too',
  lead: 'A stablecoin checkout lets a customer pay an online store in a dollar-pegged coin such as USDC or USDT. Most send the money straight to the merchant, which is final. Stabledrop\'s checkout pays into a contract that releases to the merchant on a payout date, so the buyer can dispute before then and the merchant cannot be charged back after. It costs 1% per sale.',
  sections: [
    {
      id: 'two-models',
      heading: 'The two ways a stablecoin checkout can work',
      body: 'The difference is where the customer\'s money goes when they press pay.',
      table: {
        head: ['', 'Direct to the merchant', 'Into a payment that waits'],
        rows: [
          ['Where the money goes', 'The merchant\'s wallet, or a processor\'s', 'A contract for that one sale'],
          ['When the merchant has it', 'At once', 'On the payout date'],
          ['Buyer\'s protection', 'None. Refunds are at the merchant\'s discretion', 'Can dispute until the payout date'],
          ['Merchant\'s risk after payout', 'None', 'None'],
          ['Best for', 'Repeat customers, digital goods delivered instantly', 'New customers, shipped goods, higher prices'],
        ],
      },
    },
    {
      id: 'why-protection-matters',
      heading: 'Why buyer protection matters at checkout',
      body: 'A customer paying by card knows they can get their money back if nothing arrives. Ask the same customer to send stablecoins to a store they have never used, with no way back, and many will not.\n\nA payout date changes that. The customer can see their money is not with the store yet. That is often what it takes for a first-time buyer to go through with a stablecoin payment.\n\nFor the merchant, the protection has an end. A card payment can be charged back for months. Here the dispute window closes on the payout date, and a released payment is final.',
    },
    {
      id: 'how-it-works',
      heading: 'How Stabledrop\'s checkout works',
      body: '1. **The customer presses your pay button.** The checkout opens in a pop-up or on its own page, whichever you chose.\n2. **They sign in** with email or Google. A wallet is created for them if they need one.\n3. **They see the terms and pay.** Amount, your store and the payout date. Network fees are covered, so they need only the stablecoin.\n4. **Your site is told the payment is funded,** so you can confirm the order and ship.\n5. **On the payout date you are paid,** less the 1% fee.',
    },
    {
      id: 'what-it-does-to-costs',
      heading: 'What it does to your costs',
      body: 'A card sale carries a percentage, a fixed charge per transaction, and the occasional chargeback fee. Many merchants also have part of their takings held in reserve. A stablecoin sale through Stabledrop carries one charge: 1%, with a $0.30 minimum.\n\nThe difference is largest for merchants who suffer chargebacks. Every disputed card payment costs a fee of $15 to $25 whether or not the merchant wins. Here a dispute costs nothing, and after the payout date there cannot be one. [Pricing](/pricing) has the full comparison.',
    },
    {
      id: 'adding-it',
      heading: 'Adding it to a site',
      body: 'The checkout is a script you include on your page and a button that opens it. You set three things: the wallet that should be paid, the token (USDC or USDT), and how many days after purchase the payout date falls.\n\n[The integration guide](/integrate) has the code and the options. For a walk through the whole setup, see [USDC checkout](/for/merchants/usdc-checkout). Shopify and WordPress stores can use a [plugin](/plugins) and skip the code.',
    },
    {
      id: 'choosing-a-payout-date',
      heading: 'Choosing the payout date',
      body: 'The payout date is the one decision that shapes the customer\'s experience.\n\n- **Digital goods delivered at once:** a short window, a day or two, is enough for the customer to confirm they got what they paid for.\n- **Shipped goods:** allow for delivery plus a few days to inspect. Seven to fourteen days suits most domestic shipping.\n- **Made-to-order or international:** set it after your realistic delivery date, and say so on the product page.\n\nA window that ends before the goods arrive protects nobody and invites disputes raised just in case.',
    },
  ],
  faq: [
    {
      id: 'what-is-a-stablecoin-checkout',
      q: 'What is a stablecoin checkout?',
      a: 'A way for a customer to pay an online store in a stablecoin, a digital coin that holds the value of one US dollar. It replaces the card form with a wallet confirmation.',
    },
    {
      id: 'do-customers-need-a-wallet',
      q: 'Do customers need a crypto wallet?',
      a: 'No. Signing in with email or Google creates one that belongs to them. Customers who already have a wallet can connect it.',
    },
    {
      id: 'what-if-they-have-no-stablecoins',
      q: 'What if a customer has no stablecoins?',
      a: 'The checkout links to ways of buying USDC or USDT by card or bank transfer.',
    },
    {
      id: 'are-there-chargebacks',
      q: 'Are there chargebacks?',
      a: 'No. A customer can dispute before the payout date, which freezes the funds until it is settled. Nothing can be taken back after release.',
    },
    {
      id: 'how-long-does-setup-take',
      q: 'How long does it take to set up?',
      a: 'About ten minutes for a site where you can add a script and a button.',
    },
  ],
  actions: [
    { label: 'Get the checkout code', href: '/integrate' },
    { label: 'See it on a demo store', href: '/demos' },
  ],
  related: ['/for/merchants/usdc-checkout', '/for/merchants', '/how-it-works/buyer-protection'],
  updated: UPDATED,
};

/** /for/merchants/usdc-checkout. Search: "usdc checkout". */
export const usdcCheckout: LandingPage = {
  path: '/for/merchants/usdc-checkout',
  search: 'usdc checkout',
  seo: {
    title: 'USDC Checkout: Accept USDC on Your Website | Stabledrop',
    description: 'How to accept USDC payments on your website in about ten minutes: sign in, add a script and a button, and get paid on the payout date. 1% per sale, no application.',
    keywords: 'usdc checkout, accept usdc payments, how to accept usdc, usdc payment button, usdc payment integration',
  },
  breadcrumbs: [HOME, HUB, { label: 'USDC checkout', href: '/for/merchants/usdc-checkout' }],
  eyebrow: 'For merchants',
  heading: 'USDC checkout: how to accept USDC payments on your website',
  lead: 'You can accept USDC on your website in about ten minutes with Stabledrop. Sign in to get a wallet, add a script and a pay button to your page, and choose a payout date. Customers pay USDC into a contract, and you are paid automatically on that date, less a 1% fee. There is nothing to apply for.',
  sections: [
    {
      id: 'before-you-start',
      heading: 'Before you start',
      body: 'You need two things.\n\n- **An email address.** Signing in creates a wallet that belongs to you. That wallet\'s address is where your sales are paid.\n- **A page you can edit.** Anywhere you can paste a script and a button will do. If your store runs on Shopify or WordPress, use a [plugin](/plugins) and skip to step 4.',
    },
    {
      id: 'the-steps',
      heading: 'The steps',
      body: '1. **Sign in and copy your wallet address.** Use email or Google. Your address is on [the wallet page](/wallet).\n2. **Add the checkout script to your page.** One script tag, from [the integration guide](/integrate).\n3. **Set it up.** Give it your wallet address, choose USDC as the token, and set how many days after purchase the payout date falls. Seven is the default.\n4. **Add a pay button.** Each button carries an amount and a description of what is being bought.\n5. **Make a test purchase.** A $0.001 payment is free and runs through the live system, so you see exactly what a customer will.\n6. **Handle the result.** The checkout tells your page when a payment succeeds, fails or is cancelled, so you can confirm the order.',
    },
    {
      id: 'common-mistakes',
      heading: 'Four mistakes to avoid',
      body: '- **A payout date that is too short.** If it passes before the goods arrive, customers have no protection and will hesitate to buy.\n- **Skipping the test purchase.** It costs nothing and shows you the wording your customers will read.\n- **Relying on a pop-up for mobile visitors.** Phone browsers often block them. Use the full-page checkout there.\n- **Not saying what the button does.** A line beside it, such as "Pay in USDC. Your money is held until delivery", answers the question most first-time buyers have.',
    },
    {
      id: 'popup-or-redirect',
      heading: 'Pop-up or full page',
      body: 'The checkout can open in a pop-up window over your page or send the customer to a page of its own and back.\n\nA pop-up keeps the customer on your site and suits desktop. A full page is more reliable on phones and wherever pop-ups are blocked. If most of your traffic is mobile, choose the full page.',
    },
    {
      id: 'getting-paid',
      heading: 'Getting paid, and getting dollars',
      body: 'On the payout date the contract pays your wallet, with no action from you. If a customer disputes before then, the funds are frozen until you agree a split with them or a Third Voter settles it.\n\nWhat arrives is USDC. You can hold it, pay suppliers with it, or convert it to bank money through an exchange. [The FAQ](/faq#how-do-i-turn-stablecoins) describes the usual route and what it costs.\n\nFor your books, each sale is a dollar amount with a public record of the time, the amount and the addresses. [The FAQ](/faq#how-do-i-handle-accounting) has more on accounting.',
    },
    {
      id: 'what-it-costs',
      heading: 'What it costs',
      body: '1% of each sale, with a $0.30 minimum. No setup or monthly fee, no chargeback fee, and the network fees are ours. On a $60 order you receive $59.40. [Pricing](/pricing) has the comparison with card processing.',
    },
  ],
  faq: [
    {
      id: 'how-can-i-accept-usdc',
      q: 'How can I accept USDC on my website?',
      a: 'Add a USDC checkout: a script and a pay button that take the customer through signing in and confirming the payment. With Stabledrop that takes about ten minutes and no application.',
    },
    {
      id: 'do-i-need-a-crypto-wallet',
      q: 'Do I need a crypto wallet first?',
      a: 'No. Signing in creates one that belongs to you, and you can export its key. You can also use a wallet you already have.',
    },
    {
      id: 'can-i-take-usdt-too',
      q: 'Can I accept USDT as well?',
      a: 'Yes. The token is a setting on the checkout, so you can offer USDC, USDT or a button for each.',
    },
    {
      id: 'which-network',
      q: 'Which network is the USDC on?',
      a: 'Base. The checkout handles this for customers who buy or pay through it.',
    },
    {
      id: 'does-it-work-on-shopify',
      q: 'Does it work with Shopify?',
      a: 'Yes, through a plugin. See [plugins](/plugins).',
    },
    {
      id: 'do-i-need-pci',
      q: 'Do I need PCI compliance?',
      a: 'Not for these payments. No card details are involved, so there is no card data for you to protect.',
    },
  ],
  actions: [
    { label: 'Open the integration guide', href: '/integrate' },
    { label: 'Try a demo checkout', href: '/demos' },
  ],
  related: ['/for/merchants/stablecoin-checkout', '/for/merchants', '/pricing'],
  updated: UPDATED,
};
