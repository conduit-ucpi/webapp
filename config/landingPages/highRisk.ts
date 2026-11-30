import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const MERCHANTS = { label: 'For merchants', href: '/for/merchants' };
const HUB = { label: 'High-risk payments', href: '/for/merchants/high-risk-payments' };
const UPDATED = '2026-11-30';

/**
 * ⚠️ ONE PAGE PER TRADE, AND EACH MUST BE ABOUT THAT TRADE. These are the pages most at risk of
 *    becoming copies of each other with a product name swapped, which is what gets a site marked
 *    as spam. Each one is built from what is particular to its trade: why processors turn it
 *    away, what an order looks like, what goes wrong, and what the seller must still do
 *    themselves. The duplication test in __tests__/config/landingPages.test.ts enforces it.
 *
 * ⚠️ NONE OF THIS IS LEGAL ADVICE, AND THE PAGES SAY SO. We do not decide what is lawful to sell;
 *    the terms forbid goods that are illegal where either party is. Never write that a product
 *    "is legal": say where the seller must check.
 */

/** /for/merchants/high-risk-payments: the hub. Search: "high risk payment processor". */
export const highRiskHub: LandingPage = {
  path: '/for/merchants/high-risk-payments',
  search: 'high risk payment processor',
  seo: {
    title: 'High-Risk Payment Processor Alternative, No Reserve | Stabledrop',
    description: 'Card processors call a business high risk and answer with reserves, higher fees and closed accounts. Stabledrop has no underwriting: 1% per sale in stablecoins.',
    keywords: 'high risk payment processor, high risk merchant account alternative, high risk payment gateway, payment processor for high risk business',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB],
  eyebrow: 'For merchants',
  heading: 'A high-risk payment processor alternative with no reserve and no approval',
  lead: 'A high-risk payment processor exists because ordinary ones will not take certain businesses. The price is an application, higher fees, a rolling reserve and the standing threat of a closed account. Stabledrop works without any of that, because it never holds your money and so has nothing to underwrite. Customers pay in stablecoins into a contract, and you are paid on the payout date for 1%.',
  sections: [
    {
      id: 'what-high-risk-means',
      heading: 'What "high risk" means to a processor',
      body: 'A card processor is on the hook for your chargebacks. If customers reverse payments and you cannot cover them, the processor pays. So it sorts businesses by how likely that is, and by how much trouble the business could bring from regulators or the card networks.\n\nA business lands in the high-risk group for reasons that often have little to do with how it is run: the product category, selling across borders, subscription billing, a high average order, or simply being new. Once there, the processor protects itself.',
      table: {
        head: ['What the processor does', 'What it costs you'],
        rows: [
          ['Charges a higher rate', 'Several points more than a standard account'],
          ['Holds a rolling reserve', 'A share of every sale kept back for months'],
          ['Sets volume caps', 'Sales above the cap are delayed or refused'],
          ['Reviews the account at will', 'Payouts paused while you answer questions'],
          ['Closes the account', 'Funds held for months, and a record that follows you to the next processor'],
        ],
      },
    },
    {
      id: 'why-this-is-different',
      heading: 'Why a protected payment has no underwriting',
      body: 'Every one of those measures exists because the processor holds your money and carries your chargeback risk. Take both away and none of them is needed.\n\nWith Stabledrop the customer\'s payment goes into a contract for that sale. We never have custody of it. There are no chargebacks to carry: a customer can dispute only before the payout date, and a dispute freezes the funds without taking them from you. With nothing held and nothing owed, there is no reserve, no cap, no review and no account for anyone to close.',
    },
    {
      id: 'by-trade',
      heading: 'By trade',
      body: 'The problems differ from one trade to the next, so the detail is on its own page.',
      table: {
        head: ['Trade', 'The usual payment problem', 'Read'],
        rows: [
          ['Research peptides', 'Accounts closed weeks after opening', '[Peptide payments](/for/merchants/high-risk-payments/peptides)'],
          ['Nootropics', 'Health claims and repeat orders flagged', '[Nootropics payments](/for/merchants/high-risk-payments/nootropics)'],
          ['Kratom', 'Refused outright in many places', '[Kratom payments](/for/merchants/high-risk-payments/kratom)'],
          ['Vape and e-liquid', 'Age and shipping rules, few willing processors', '[Vape payments](/for/merchants/high-risk-payments/vape)'],
          ['CBD', 'Accepted by some, with conditions', '[CBD payments](/for/merchants/high-risk-payments/cbd)'],
        ],
      },
    },
    {
      id: 'what-stays-your-job',
      heading: 'What stays your responsibility',
      body: 'No underwriting does not mean no rules.\n\n- **The goods must be lawful** where you are and where your customer is. Our [terms](/terms-of-service) forbid anything else, and checking is your job, not ours.\n- **Age limits, licences, labelling and shipping rules** for your trade still apply to you.\n- **We screen for sanctions.** The wallets and email addresses in a payment are checked against sanctions lists.\n- **Your customers need stablecoins.** That is the real limit on how much of your sales this can carry.\n\nMost merchants in these trades use it beside whatever card processing they can get, as the channel that cannot be switched off.',
    },
  ],
  faq: [
    {
      id: 'do-you-restrict-categories',
      q: 'Do you restrict product categories?',
      a: 'We do not vet merchants by category. The terms forbid goods and services that are illegal where either party is located, and it is the seller\'s responsibility to know that.',
    },
    {
      id: 'is-there-a-reserve',
      q: 'Is there a rolling reserve?',
      a: 'No. Each sale is paid in full, less the 1% fee, on its payout date.',
    },
    {
      id: 'can-my-account-be-closed',
      q: 'Can my account be closed and my funds held?',
      a: 'There is no account holding money. Each payment is its own contract, and its funds are either in that contract or in your wallet.',
    },
    {
      id: 'what-is-the-catch',
      q: 'What is the catch?',
      a: 'Customers pay in USDC or USDT. Those who have none can buy some at checkout, but a customer who will not use a stablecoin cannot pay this way.',
    },
  ],
  actions: [
    { label: 'Add a checkout', href: '/integrate' },
    { label: 'See the pricing', href: '/pricing' },
  ],
  related: ['/for/merchants/high-risk-payments/peptides', '/for/merchants/high-risk-payments/nootropics', '/for/merchants/no-account-freezes', '/for/merchants/stop-chargebacks'],
  updated: UPDATED,
};

/** /for/merchants/high-risk-payments/peptides. Search: "peptide payment processor". */
export const peptides: LandingPage = {
  path: '/for/merchants/high-risk-payments/peptides',
  search: 'peptide payment processor',
  seo: {
    title: 'Peptide Payment Processor Alternative | Stabledrop',
    description: 'Research peptide sellers lose card accounts with little warning. Take stablecoin payments with no application and no reserve, for 1% per order.',
    keywords: 'peptide payment processor, high risk payment processor for peptides, ruo peptide payment processor, peptide payment gateway, research peptide payments',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB, { label: 'Peptides', href: '/for/merchants/high-risk-payments/peptides' }],
  eyebrow: 'High-risk payments',
  heading: 'A peptide payment processor alternative that cannot drop you',
  lead: 'Sellers of research-use-only peptides tend to find a payment processor, trade for a few weeks, and then lose the account along with whatever it was holding. Stabledrop gives a peptide store a payment channel with no application and no account to close. Customers pay USDC or USDT into a contract, and you are paid on the payout date for 1%.',
  sections: [
    {
      id: 'why-peptide-stores-lose-accounts',
      heading: 'Why peptide stores keep losing accounts',
      body: 'The pattern is familiar to anyone in the trade. A general-purpose processor approves the store automatically, a later review notices what is being sold, and the account is closed. Mainstream card processors and wallets commonly list research chemicals among the things they will not handle.\n\nThe closure is rarely the worst part. Sales already taken can be held for months, and suppliers still need paying. Stores end up stitching together bank transfers, payment apps that ban business use, and specialist processors that charge heavily and keep a reserve.\n\nNone of this depends on how carefully a store is run. It follows from the category.',
    },
    {
      id: 'what-an-order-looks-like',
      heading: 'What a peptide order looks like through Stabledrop',
      body: 'A laboratory orders three vials for $240.\n\n1. At checkout the buyer chooses to pay in stablecoins, signs in with an email address and confirms $240.\n2. The payment sits in a contract. You can see it is funded, so you pack and ship, cold-chain if the product needs it.\n3. You set the payout date to cover delivery plus a few days. Ten days is typical for domestic shipping.\n4. On the payout date you receive $237.60. The fee was $2.40.\n\nRepeat buyers, who make up much of this trade, only go through the sign-in once.',
    },
    {
      id: 'disputes-about-quality',
      heading: 'When a buyer disputes purity or a damaged shipment',
      body: 'The disputes peptide sellers see are about lost parcels, warm shipments and test results. A buyer can raise one before the payout date, and the funds freeze until it is settled.\n\nYou are in a much better position than with a card dispute. Nothing is taken from you, there is no fee, and the decision is not a bank\'s. You and the buyer agree a split, such as a full refund for a parcel that never arrived or a part refund for one damaged vial. If you cannot agree, a Third Voter settles it with one of you.\n\nKeep what would settle it quickly: tracking, a photograph of the packed order, and the certificate of analysis for the batch.',
    },
    {
      id: 'what-you-must-still-do',
      heading: 'What you must still do yourself',
      body: 'This is a payment channel, not cover for the business.\n\n- **Sell only where it is lawful,** to the buyer as well as to you. Rules on research compounds differ by country and change. This page is not legal advice.\n- **Keep to research-use-only.** How products are described and labelled is your responsibility, as it is with any processor.\n- **Expect some customers to need help** the first time they pay in a stablecoin. A short note beside the pay button does most of the work.',
    },
  ],
  faq: [
    {
      id: 'will-you-close-a-peptide-store',
      q: 'Will you close my account for selling peptides?',
      a: 'There is no account to close and we do not vet merchants by category. The terms forbid goods that are illegal where either party is located.',
    },
    {
      id: 'do-peptide-buyers-pay-in-crypto',
      q: 'Will my customers pay in stablecoins?',
      a: 'Many peptide buyers already pay by bank transfer or crypto because cards are so often unavailable. For them a stablecoin payment with a dispute window is an improvement, not a hurdle.',
    },
    {
      id: 'can-i-keep-my-card-processor',
      q: 'Can I use this alongside a card processor?',
      a: 'Yes, and most stores should. It is the channel that keeps working if the other one stops.',
    },
    {
      id: 'how-soon-can-i-start',
      q: 'How soon can I start?',
      a: 'About ten minutes. See [USDC checkout](/for/merchants/usdc-checkout) for the steps.',
    },
  ],
  actions: [
    { label: 'Add a checkout', href: '/integrate' },
    { label: 'All high-risk trades', href: '/for/merchants/high-risk-payments' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/high-risk-payments/nootropics', '/for/merchants/no-account-freezes'],
  updated: UPDATED,
};

/** /for/merchants/high-risk-payments/nootropics. Search: "nootropics payment processor". */
export const nootropics: LandingPage = {
  path: '/for/merchants/high-risk-payments/nootropics',
  search: 'nootropics payment processor',
  seo: {
    title: 'Nootropics Payment Processor Alternative | Stabledrop',
    description: 'Nootropics brands get flagged for health claims and repeat orders. Take stablecoin payments with no underwriting and no reserve, for 1% per order.',
    keywords: 'nootropics payment processor, nootropics merchant account, nootropic payment gateway, supplement payment processor',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB, { label: 'Nootropics', href: '/for/merchants/high-risk-payments/nootropics' }],
  eyebrow: 'High-risk payments',
  heading: 'A nootropics payment processor alternative without the reserve',
  lead: 'Nootropics brands are treated as high risk mainly for two things: what the product pages claim, and how often customers reorder. The usual result is a specialist merchant account with a higher rate and money held in reserve. Stabledrop takes payment in stablecoins with no underwriting at all, for 1% an order, and pays you in full on the payout date.',
  sections: [
    {
      id: 'why-nootropics-are-flagged',
      heading: 'Why processors flag nootropics',
      body: 'A processor reviewing a nootropics store is looking at three things.\n\n- **Claims.** Words about focus, memory or mood read to a risk team as health claims, and those attract regulators.\n- **Ingredients.** A compound sold freely in one country can need a prescription in another. A store that ships internationally multiplies the question.\n- **Repeat billing.** Monthly resupply produces the "I did not recognise this charge" disputes that push a merchant\'s chargeback rate up.\n\nA high chargeback rate is what finally closes accounts. Cognitive supplements produce them even when the product is exactly as described, because a customer who forgets a subscription disputes the charge with their bank.',
    },
    {
      id: 'no-subscriptions-by-design',
      heading: 'Repeat orders without subscription disputes',
      body: 'Stabledrop does not take recurring payments. Each order is a payment the customer makes themselves, which removes the forgotten-subscription dispute entirely: nobody is ever charged for something they did not just choose to buy.\n\nFor a resupply business that is a real change, so plan for it. Send a reorder link by email when a customer is due to run out. One click opens a payment for the same order, and a returning customer confirms it in seconds.\n\nIf recurring billing is essential to your model, keep a card processor for subscribers and use this for one-off and international orders.',
    },
    {
      id: 'small-orders',
      heading: 'What the fee means on a typical order',
      body: 'Nootropics orders are often small, so the minimum fee matters.',
      table: {
        head: ['Order', 'Fee', 'You receive'],
        rows: [
          ['$25', '$0.30 (the minimum, 1.2%)', '$24.70'],
          ['$45', '$0.45', '$44.55'],
          ['$120 (a three-month stack)', '$1.20', '$118.80'],
        ],
      },
    },
    {
      id: 'international-orders',
      heading: 'International orders',
      body: 'Cards are declined across borders far more often than at home, and a nootropics store with a worldwide audience feels it. A stablecoin payment is the same from any country: no foreign-transaction decline and no currency conversion on your side.\n\nWhat does not change is the law at the destination. Check each ingredient against the countries you ship to, and block the ones where it is restricted. That is your responsibility under our [terms](/terms-of-service), and this page is not legal advice.',
    },
  ],
  faq: [
    {
      id: 'do-you-review-product-claims',
      q: 'Do you review my product claims?',
      a: 'No. We do not underwrite merchants. What you say about your products remains your responsibility under the law that applies to you.',
    },
    {
      id: 'can-customers-subscribe',
      q: 'Can customers subscribe?',
      a: 'No. Every order is a separate payment the customer confirms. Use reorder links for repeat custom.',
    },
    {
      id: 'what-about-refunds',
      q: 'How do refunds work?',
      a: 'Before the payout date a customer can dispute and you can agree a full or part refund, which the contract pays out at once. After the payout date you would send a refund from your own wallet.',
    },
    {
      id: 'is-there-a-volume-limit',
      q: 'Is there a volume limit?',
      a: 'No caps and no monthly minimum.',
    },
  ],
  actions: [
    { label: 'Add a checkout', href: '/integrate' },
    { label: 'All high-risk trades', href: '/for/merchants/high-risk-payments' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/high-risk-payments/peptides', '/for/merchants/stop-chargebacks'],
  updated: UPDATED,
};

/** /for/merchants/high-risk-payments/kratom. Search: "kratom payment processor". */
export const kratom: LandingPage = {
  path: '/for/merchants/high-risk-payments/kratom',
  search: 'kratom payment processor',
  seo: {
    title: 'Kratom Payment Processor Alternative, Where Lawful | Stabledrop',
    description: 'Kratom vendors are refused by most card processors. Where kratom is lawful for both seller and buyer, take stablecoin payments with no application, for 1%.',
    keywords: 'kratom payment processor, kratom merchant account, kratom payment gateway, kratom vendor payments',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB, { label: 'Kratom', href: '/for/merchants/high-risk-payments/kratom' }],
  eyebrow: 'High-risk payments',
  heading: 'A kratom payment processor alternative, for sales where kratom is lawful',
  lead: 'Kratom vendors have fewer payment options than almost any other legal trade, because the law on kratom differs from place to place and processors would sooner refuse it everywhere. Where kratom is lawful for both you and your customer, Stabledrop lets you take payment in stablecoins with no application and no reserve, for 1%. Where it is not lawful, you must not use it.',
  sections: [
    {
      id: 'read-this-first',
      heading: 'Read this first: where this applies',
      body: 'Kratom is banned or restricted in some countries, and within the United States the rules differ by state and sometimes by county or city. They also change.\n\nOur [terms of service](/terms-of-service) forbid using Stabledrop for goods that are illegal where either party is located. For a kratom vendor that means two checks on every order: it must be lawful where you are, and lawful at the delivery address.\n\nThat is your responsibility. We do not check it for you, and nothing on this page is legal advice.',
    },
    {
      id: 'why-processors-refuse',
      heading: 'Why processors refuse kratom',
      body: 'A card processor has to answer to its sponsoring bank and the card networks, and a product that is lawful in one state and banned in the next is more trouble than it is worth to them. Most simply list it as prohibited. The few specialists that accept it price in the risk.\n\nSo vendors rely on bank transfers, cheques and payment apps, each with its own way of failing. A payment app can close an account without notice. A bank transfer gives the customer no protection, which costs sales.',
    },
    {
      id: 'blocking-restricted-places',
      heading: 'Blocking restricted places stays essential',
      body: 'A stablecoin payment does not know where a parcel is going. Your store has to.\n\n- **Refuse the order at the address stage,** before the customer reaches payment, for every place where kratom is restricted.\n- **Keep the list current.** Review it on a schedule, not when a problem arrives.\n- **Verify age** where the law sets a minimum.\n- **Label and test** to the standard your market expects. Customers in this trade ask for lab results, and they are your best answer to a dispute.\n\nUsing a payment method without underwriting makes these checks more important, not less, because nobody else is running them.',
    },
    {
      id: 'what-changes-for-your-customers',
      heading: 'What changes for your customers',
      body: 'A customer used to mailing a cheque or sending a bank transfer gets two improvements. Payment takes a minute, and their money does not reach you until the payout date, so they can dispute a parcel that never arrives.\n\nSet the payout date to cover your delivery time with a margin. If a parcel is lost, agree a refund with the customer and the contract pays it back at once. You pay no fee for a dispute.',
    },
  ],
  faq: [
    {
      id: 'do-you-accept-kratom-vendors',
      q: 'Do you accept kratom vendors?',
      a: 'We do not vet merchants by category. You may use Stabledrop only for sales that are lawful where both you and your customer are located.',
    },
    {
      id: 'do-you-check-where-i-ship',
      q: 'Do you check where I ship?',
      a: 'No. Checking the delivery address against the law is the vendor\'s responsibility.',
    },
    {
      id: 'what-does-it-cost',
      q: 'What does it cost?',
      a: '1% of each order with a $0.30 minimum, and no reserve. See [pricing](/pricing).',
    },
  ],
  actions: [
    { label: 'Read the terms of service', href: '/terms-of-service' },
    { label: 'All high-risk trades', href: '/for/merchants/high-risk-payments' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/high-risk-payments/vape', '/for/merchants/no-account-freezes'],
  updated: UPDATED,
};

/** /for/merchants/high-risk-payments/vape. Search: "vape payment processor". */
export const vape: LandingPage = {
  path: '/for/merchants/high-risk-payments/vape',
  search: 'vape payment processor',
  seo: {
    title: 'Vape Payment Processor Alternative for Online Shops | Stabledrop',
    description: 'Online vape shops face age rules, shipping limits and few willing processors. Add a stablecoin payment option with no application or reserve, for 1% per order.',
    keywords: 'vape payment processor, vape merchant account, e-liquid payment gateway, vape shop payments online',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB, { label: 'Vape', href: '/for/merchants/high-risk-payments/vape' }],
  eyebrow: 'High-risk payments',
  heading: 'A vape payment processor alternative for online shops',
  lead: 'An online vape shop pays more to take cards than almost any other retailer, when it can take them at all. Age-restricted goods, shipping limits and tightening regulation make processors wary. Stabledrop adds a second way to be paid: stablecoins, with no application, no reserve and a 1% fee. It does not replace your age checks, and it does not replace cards for most customers.',
  sections: [
    {
      id: 'why-vape-is-expensive',
      heading: 'Why taking payments costs a vape shop so much',
      body: 'Vape products are age-restricted nearly everywhere and regulated more tightly each year. A processor that serves a vape shop takes on the risk that the shop sells to a minor or ships somewhere it should not, so few will, and those that do charge for it.\n\nThe costs arrive in several forms: a rate well above ordinary retail, a reserve held against future disputes, a requirement to use a particular age-verification service, and contracts with early-termination fees. A shop that grows quickly can also trip a volume cap and have payouts paused.',
    },
    {
      id: 'where-stablecoins-fit',
      heading: 'Where a stablecoin option fits',
      body: 'Be realistic about the share of sales this will carry. Most vape customers expect to pay by card. A stablecoin option earns its place in three situations.\n\n- **As a fallback.** If your processor pauses payouts or closes the account, orders keep coming in while you sort it out.\n- **For wholesale and bulk orders.** A shop paying a distributor $3,000 saves real money at 1%, and the distributor sees the funds committed before shipping.\n- **For international customers** whose cards are declined.\n\nThe saving is easy to work out. On $3,000 at 1% the fee is $30, with nothing held back.',
    },
    {
      id: 'age-checks-are-still-yours',
      heading: 'Age checks and shipping rules are still yours',
      body: 'Stabledrop does not verify a customer\'s age and does not know what is in the parcel. Everything your shop does today to stay within the law has to carry on unchanged.\n\n- Run your age verification before the customer reaches payment.\n- Use a delivery service that checks age at the door where the law requires it.\n- Block delivery to places where the product, the flavour or the nicotine strength is not allowed.\n\nOur [terms](/terms-of-service) forbid goods that are illegal where either party is located. This page is not legal advice.',
    },
    {
      id: 'adding-it-to-your-shop',
      heading: 'Adding it to your shop',
      body: 'On Shopify or WordPress, use a [plugin](/plugins). On any other site it is a script and a button; [USDC checkout](/for/merchants/usdc-checkout) walks through it.\n\nSet the payout date a few days after your usual delivery time. Customers can dispute a missing parcel before that date, and after it the sale is final.',
    },
  ],
  faq: [
    {
      id: 'does-stabledrop-verify-age',
      q: 'Does Stabledrop verify age?',
      a: 'No. Age verification is the shop\'s responsibility and must happen before payment.',
    },
    {
      id: 'will-vape-customers-use-it',
      q: 'Will vape customers pay in stablecoins?',
      a: 'Some will, most will not. Treat it as an additional option and a fallback, and as the cheap route for wholesale orders.',
    },
    {
      id: 'is-there-a-contract',
      q: 'Is there a contract or termination fee?',
      a: 'No contract, no monthly fee and nothing to pay if you stop using it.',
    },
  ],
  actions: [
    { label: 'See the plugins', href: '/plugins' },
    { label: 'All high-risk trades', href: '/for/merchants/high-risk-payments' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/high-risk-payments/cbd', '/for/merchants/usdc-checkout'],
  updated: UPDATED,
};

/** /for/merchants/high-risk-payments/cbd. Search: "cbd payment processor". */
export const cbd: LandingPage = {
  path: '/for/merchants/high-risk-payments/cbd',
  search: 'cbd payment processor',
  seo: {
    title: 'CBD Payment Processor Alternative: a Second Channel | Stabledrop',
    description: 'CBD stores can get card processing now, on conditions. Add stablecoin payments as a second channel with no application or reserve, for 1% per order.',
    keywords: 'cbd payment processor, cbd merchant account, cbd payment gateway, hemp payment processing',
  },
  breadcrumbs: [HOME, MERCHANTS, HUB, { label: 'CBD', href: '/for/merchants/high-risk-payments/cbd' }],
  eyebrow: 'High-risk payments',
  heading: 'A CBD payment processor alternative to run beside your card account',
  lead: 'CBD is easier to take payment for than it used to be: several processors now accept it, with conditions. So a CBD store rarely needs a replacement for cards. What it needs is a second channel that does not depend on one processor\'s approval. Stabledrop is that: stablecoin payments with no application and no reserve, for 1% an order.',
  sections: [
    {
      id: 'the-conditions',
      heading: 'The conditions that come with CBD card processing',
      body: 'A processor that accepts CBD usually asks for a good deal before and after approval: lab reports for each product, proof of where the hemp came from, a review of every claim on the site, and limits on what may be sold. Topicals and oils may be fine while edibles or anything smokable is not.\n\nApproval is also conditional. A change of product line, a new marketing claim or a shift in the processor\'s own policy can reopen the review. Stores that have been through one know how long payouts can stall.',
    },
    {
      id: 'what-a-second-channel-does',
      heading: 'What a second channel does for a CBD store',
      body: '- **It keeps orders coming during a review.** Customers who see a working pay button still buy.\n- **It covers products your processor excludes.** If your card account does not allow part of your range, that part needs another way to be paid for, provided it is lawful to sell.\n- **It serves customers abroad.** CBD rules vary by country, and so does card acceptance. Check the law at the destination first.\n- **It costs nothing to keep ready.** There is no monthly fee, so the option can sit on the checkout unused until it is needed.',
    },
    {
      id: 'the-saving',
      heading: 'What it saves when customers use it',
      body: 'CBD card processing usually costs more than ordinary retail. Against that, a flat 1% is a saving on every order paid this way.',
      table: {
        head: ['Order', 'Stabledrop fee', 'You receive'],
        rows: [
          ['$40 tincture', '$0.40', '$39.60'],
          ['$95 bundle', '$0.95', '$94.05'],
          ['$600 wholesale case', '$6.00', '$594.00'],
        ],
      },
    },
    {
      id: 'your-compliance',
      heading: 'Your compliance work does not change',
      body: 'Lab testing, accurate labelling, limits on THC content and care over health claims all remain yours to manage, whichever way a customer pays. So does checking that CBD is lawful where each parcel is going.\n\nOur [terms](/terms-of-service) forbid goods that are illegal where either party is located, and this page is not legal advice. A store already approved by a CBD-friendly processor has done most of this work and can add stablecoin payments in an afternoon.',
    },
  ],
  faq: [
    {
      id: 'should-i-drop-my-cbd-processor',
      q: 'Should I drop my CBD card processor?',
      a: 'No. Most CBD customers pay by card. Add this as a second option and a fallback.',
    },
    {
      id: 'do-i-need-to-send-lab-reports',
      q: 'Do I need to send you lab reports?',
      a: 'No. We do not underwrite merchants. Keep them anyway: your customers and your regulators expect them.',
    },
    {
      id: 'how-do-i-add-it',
      q: 'How do I add it?',
      a: 'With a [plugin](/plugins) on Shopify or WordPress, or a script and a button on any other site.',
    },
  ],
  actions: [
    { label: 'See the plugins', href: '/plugins' },
    { label: 'All high-risk trades', href: '/for/merchants/high-risk-payments' },
  ],
  related: ['/for/merchants/high-risk-payments', '/for/merchants/high-risk-payments/vape', '/pricing'],
  updated: UPDATED,
};

/** /for/merchants/stop-chargebacks. Search: "payment gateway no chargeback". */
export const stopChargebacks: LandingPage = {
  path: '/for/merchants/stop-chargebacks',
  search: 'payment gateway no chargeback',
  seo: {
    title: 'A Payment Gateway With No Chargebacks | Stabledrop',
    description: 'Chargebacks cannot be stopped on cards, only fought. A stablecoin payment has none: buyers can dispute before the payout date and never after. 1% per sale.',
    keywords: 'payment gateway no chargeback, payment processor no chargebacks, stop chargebacks, chargeback free payments, friendly fraud',
  },
  breadcrumbs: [HOME, MERCHANTS, { label: 'Stop chargebacks', href: '/for/merchants/stop-chargebacks' }],
  eyebrow: 'For merchants',
  heading: 'A payment gateway with no chargebacks, and what you give up for it',
  lead: 'No card gateway can promise no chargebacks, because the right to reverse a card payment belongs to the cardholder\'s bank. The only way to have none is to be paid by a method that has no bank in the middle. A stablecoin payment through Stabledrop is one: a buyer can dispute before the payout date, which freezes the funds, and after that date the payment is final. The cost is that customers pay in stablecoins.',
  sections: [
    {
      id: 'why-cards-always-have-them',
      heading: 'Why card payments will always have chargebacks',
      body: 'A chargeback is a rule of the card networks. The cardholder asks their bank to reverse a charge, the bank takes the money back from the merchant, and the merchant may then argue. Tools sold to "stop" chargebacks do one of three things: block risky orders before they happen, warn you so you can refund first, or help you assemble evidence afterwards. None removes the cardholder\'s right.\n\nThe hardest kind to prevent is friendly fraud, where a real customer who received the goods disputes anyway. The merchant has the proof and often still loses, and pays the fee either way.',
    },
    {
      id: 'what-a-chargeback-costs',
      heading: 'What a chargeback really costs',
      body: 'The lost sale is only the start.',
      table: {
        head: ['Cost', 'Card chargeback', 'Dispute on a protected payment'],
        rows: [
          ['The sale amount', 'Taken back at once', 'Frozen, not taken'],
          ['A fee per dispute', '$15–$25, win or lose', 'None'],
          ['The goods', 'Usually gone', 'Part of what you and the buyer settle'],
          ['Your standing', 'Counts against your chargeback rate', 'Nothing to count against'],
          ['How long you are exposed', 'Months after the sale', 'Until the payout date'],
        ],
      },
    },
    {
      id: 'how-disputes-work-instead',
      heading: 'How disputes work when there are no chargebacks',
      body: 'Buyers still need protection, or they will not pay a store they do not know. Here it comes before the money reaches you.\n\nA buyer who has a problem raises a dispute before the payout date and proposes a refund. The funds freeze. You respond with your own number, and when you both enter the same split the contract pays it out. If you cannot agree, a Third Voter settles it with one of you. [Buyer protection](/how-it-works/buyer-protection) explains the detail.\n\nA buyer who disputes dishonestly gains nothing by it: they cannot get the money without your agreement or a Third Voter\'s.',
    },
    {
      id: 'what-you-give-up',
      heading: 'What you give up',
      body: 'Be clear-eyed about the trade.\n\n- **Reach.** Every customer has a card. Fewer hold stablecoins, though the checkout helps them buy some.\n- **Instant payout.** You are paid on the payout date, not on the day of the sale.\n- **Recurring billing.** Each payment is one the customer makes themselves.\n\nFor a merchant losing a few percent of revenue to chargebacks, that is often a good trade for part of their sales. For one with a low chargeback rate and customers who have never used a stablecoin, it is not.',
    },
  ],
  faq: [
    {
      id: 'is-there-a-gateway-with-no-chargebacks',
      q: 'Is there a payment gateway with no chargebacks?',
      a: 'Not for cards. Payment methods without a bank in the middle, such as stablecoins, have no chargeback mechanism. Stabledrop adds a dispute window before payout so buyers are still protected.',
    },
    {
      id: 'what-is-friendly-fraud',
      q: 'What is friendly fraud?',
      a: 'A chargeback raised by a genuine customer who received what they bought. It is the kind merchants most often lose despite having proof.',
    },
    {
      id: 'can-a-buyer-dispute-after-payout',
      q: 'Can a buyer dispute after I have been paid?',
      a: 'No. Once the payout date passes without a dispute, the payment cannot be reopened.',
    },
    {
      id: 'does-a-dispute-hurt-my-account',
      q: 'Do disputes count against me?',
      a: 'No. There is no chargeback rate, no threshold and no account to penalise.',
    },
  ],
  actions: [
    { label: 'Add a checkout', href: '/integrate' },
    { label: 'How buyer protection works', href: '/how-it-works/buyer-protection' },
  ],
  related: ['/how-it-works/buyer-protection', '/for/merchants/no-account-freezes', '/for/merchants'],
  updated: UPDATED,
};

/** /for/merchants/no-account-freezes. Search: "stripe holding funds". */
export const noAccountFreezes: LandingPage = {
  path: '/for/merchants/no-account-freezes',
  search: 'stripe holding funds',
  seo: {
    title: 'Stripe Holding Funds? Why It Happens and a Backup | Stabledrop',
    description: 'Why a payment processor holds your funds, what to do when it happens, and how to keep taking payments through a channel where nobody can hold your money.',
    keywords: 'stripe holding funds, stripe holding my money, payment processor holding funds, merchant account frozen, paypal holding funds',
  },
  breadcrumbs: [HOME, MERCHANTS, { label: 'No account freezes', href: '/for/merchants/no-account-freezes' }],
  eyebrow: 'For merchants',
  heading: 'Stripe holding funds: why it happens, and how to keep trading',
  lead: 'A processor such as Stripe holds a merchant\'s funds when it thinks it may have to cover refunds or chargebacks the merchant cannot. It is allowed to, because it has custody of the money and you agreed to its terms. You cannot stop a processor doing this, but you can make sure it is never your only way to be paid. A Stabledrop payment cannot be held by us, because we never have it.',
  sections: [
    {
      id: 'why-it-happens',
      heading: 'Why processors hold funds',
      body: 'From the processor\'s side a hold is insurance. If your customers reverse their payments after you have been paid out, the processor is left with the loss. These are the usual triggers.\n\n- **A sudden jump in sales.** A good week looks, to a risk system, like the start of a fraud.\n- **A rise in disputes or refunds.** Even a few can cross a threshold.\n- **A product the processor restricts.** Often discovered at a review long after sign-up.\n- **Long delivery times.** Pre-orders and made-to-order goods mean the processor is exposed for longer.\n- **Missing information.** A request for documents that goes unanswered turns into a pause.\n\nHolds are often measured in months, because that is how long card disputes can keep arriving.',
    },
    {
      id: 'what-to-do-now',
      heading: 'What to do if your funds are being held',
      body: 'Stabledrop cannot release money another company is holding, but these steps help.\n\n1. **Read the notice carefully.** It normally says what was triggered and what is being asked for.\n2. **Send everything requested, at once.** Invoices from suppliers, tracking numbers and proof of delivery answer most reviews.\n3. **Keep fulfilling orders.** Undelivered orders become disputes, and disputes lengthen the hold.\n4. **Ask for a release schedule.** A reserve is often released in stages if you ask.\n5. **Do not open a second account** with the same processor to get around it. That usually ends both.\n6. **Set up another way to be paid,** so new sales are not caught as well.',
    },
    {
      id: 'why-we-cannot-hold',
      heading: 'Why Stabledrop cannot hold your funds',
      body: 'A processor can hold money because the money passes through its hands. Ours never does.\n\nWhen a customer pays, the funds go into a contract made for that sale. The contract releases them to your wallet on the payout date. There is no balance sitting with us, no payout schedule we control and no account whose status we could change. The only thing that delays a payment is a dispute raised by the buyer of that order, and that affects that order alone.',
    },
    {
      id: 'as-a-backup',
      heading: 'Using it as a backup channel',
      body: 'Few merchants should abandon cards. The sensible setup is both.\n\n- Add the stablecoin option to your checkout now, while nothing is wrong. It costs nothing until someone uses it.\n- Offer it first to wholesale buyers and repeat customers, who are the easiest to move.\n- If your processor ever pauses you, your store still has a working pay button.\n\n[USDC checkout](/for/merchants/usdc-checkout) covers the setup, which takes about ten minutes.',
    },
  ],
  faq: [
    {
      id: 'why-is-stripe-holding-my-money',
      q: 'Why is Stripe holding my money?',
      a: 'Usually because its risk review thinks refunds or chargebacks could exceed what you could repay: after a sales spike, a rise in disputes, or a product it restricts. The notice it sent says which.',
    },
    {
      id: 'how-long-can-funds-be-held',
      q: 'How long can a processor hold funds?',
      a: 'It depends on the processor and its terms. Holds of several months are common, because card disputes can arrive long after a sale.',
    },
    {
      id: 'can-stabledrop-freeze-my-account',
      q: 'Can Stabledrop freeze my account?',
      a: 'No. There is no account holding money. We can refuse service under our terms, for example to sanctioned parties, but we never hold a merchant\'s balance.',
    },
    {
      id: 'is-a-hold-legal',
      q: 'Is it legal for a processor to hold my funds?',
      a: 'Generally yes, where its terms allow it, and they usually do. If you believe a hold breaches those terms, take advice from a lawyer.',
    },
  ],
  actions: [
    { label: 'Set up a backup checkout', href: '/for/merchants/usdc-checkout' },
    { label: 'For merchants', href: '/for/merchants' },
  ],
  related: ['/for/merchants/stop-chargebacks', '/for/merchants/high-risk-payments', '/security'],
  updated: UPDATED,
};
