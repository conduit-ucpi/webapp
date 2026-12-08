/**
 * Everything the homepage says and links to, in one place.
 * __tests__/pages/landing-test.test.tsx checks the page against this inventory.
 */

export const DEMO_SELLER = '0x4f118f99a4e8bb384061bcfe081e3bbdec28482d';
export const VIDEO_ID = 'bRjJYbAOpB0';
export const VIDEO_URL = `https://youtu.be/${VIDEO_ID}`;
export const SOURCE_URL = 'https://github.com/conduit-ucpi/contracts';
/**
 * Where a code sample names the API host. ⚠️ NO HOST IS WRITTEN HERE: EmbedExamples fills it with
 * this environment's (useApiOrigin), so test's homepage shows test's API.
 */
export const API_PLACEHOLDER = '{api}';
export const MCP_PATH = '/api/ap2/mcp';
export const WORDPRESS_PLUGIN_URL = 'https://wordpress.org/plugins/usdc-payments-with-buyer-protection/';
export const CONTACT_EMAIL = 'info@stabledrop.me';

/**
 * "Make payment" — paying someone rather than asking to be paid. The flow does not exist
 * yet; the landings carry the button so the option is on the page from day one. Change
 * this in one place when the route lands (it 404s until then).
 */
export const MAKE_PAYMENT_HREF = '/pay';

/** The homepage's way in: a menu (components/layout/TryMenu) whose choices go where lib/tryChoices says: mostly the dashboard. */
export const PRODUCT_NAME = 'Stabledrop';
export const TRY_LABEL = `Try ${PRODUCT_NAME}`;

/**
 * The demo shop (public/checkout-example.html): a made-up sneaker store whose Pay button opens
 * the live checkout, so a merchant sees the whole journey their customer takes, not one screen.
 */
export const DEMO_STORE_HREF = '/checkout-example.html';

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

/** One headed column of a wide menu panel. The heading links to the section's own page. */
export interface NavColumn {
  heading: string;
  href?: string;
  items: NavLink[];
}

export interface NavGroup {
  label: string;
  /** Every link in the group, in order: what the tests walk, and what a plain dropdown lists. */
  items: NavLink[];
  /** Set for a group drawn as a wide panel of headed columns; `items` is then those, flattened. */
  columns?: NavColumn[];
}

/** A group drawn as columns: its flat list is each column's own page followed by its links. */
function columned(label: string, columns: NavColumn[]): NavGroup {
  return {
    label,
    columns,
    items: columns.flatMap((col) => [...(col.href ? [{ label: col.heading, href: col.href }] : []), ...col.items]),
  };
}

/**
 * The top bar: Products / Solutions / Developers / Resources + Pricing.
 *
 * ⚠️ THIS MENU IS HOW EVERY PAGE LINKS TO THE LANDING PAGES (content/pages). Solutions,
 *    Developers and Resources (and Products) are wide panels of columns, one column per section of the site, and
 *    SiteNav keeps their links in the HTML even while the panel is shut, so a search engine reading
 *    any page finds every section from it. A landing page left out of here is reachable only from
 *    its hub. Trade pages and glossary terms are left to their hubs on purpose: the panel is for
 *    sections, not for every page.
 *
 * ⚠️ A LINK IS CALLED WHAT ITS PAGE IS CALLED. A link to a landing page carries that page's own
 *    name, the last step of its breadcrumb trail, so the menu, the trail and the page agree; and
 *    a column that has a page of its own is headed with that page's name. A column with no page
 *    ("Integrations" has one, "Help" does not) is a plain label. __tests__ holds both.
 */
export const NAV_GROUPS: NavGroup[] = [
  columned('Products', [
    {
      heading: 'Pay and get paid',
      items: [
        { label: 'Request payment', href: '/create', description: 'Ask to be paid, protected until the payout date' },
        { label: 'Make payment', href: MAKE_PAYMENT_HREF, description: 'Pay someone, by email, with the right to dispute' },
        { label: 'Sell an item', href: '/sell', description: 'A link a buyer can pay, protected for both of you' },
        { label: 'Projects', href: '/projects', description: 'Protected milestone payments for multi-party work' },
      ],
    },
    {
      heading: 'Sell on your site',
      href: '/plugins',
      items: [
        { label: 'Checkout button', href: '/integrate' },
        { label: 'WordPress plugin', href: WORDPRESS_PLUGIN_URL, external: true },
        { label: 'Shopify', href: '/shopify/install-button' },
        { label: 'Whitelabel', href: '/white-label' },
      ],
    },
    {
      heading: 'For apps and agents',
      items: [
        { label: 'Payments API', href: '/for/developers/payments-api' },
        { label: 'MCP payments', href: '/for/ai-agents/mcp-payments' },
      ],
    },
    {
      heading: 'Liquidity',
      items: [
        { label: 'Liquidity marketplace', href: '/liquidity', description: 'Buy locked payments early, at a discount' },
        { label: 'Early payment', href: '/early-payment-offer', description: 'Sell a protected invoice for cash today' },
      ],
    },
  ]),
  columned('Solutions', [
    {
      heading: 'For merchants',
      href: '/for/merchants',
      items: [
        { label: 'Stablecoin checkout', href: '/for/merchants/stablecoin-checkout' },
        { label: 'USDC checkout', href: '/for/merchants/usdc-checkout' },
        { label: 'Stop chargebacks', href: '/for/merchants/stop-chargebacks' },
        { label: 'No account freezes', href: '/for/merchants/no-account-freezes' },
        { label: 'High-risk payments', href: '/for/merchants/high-risk-payments' },
      ],
    },
    {
      heading: 'For freelancers',
      href: '/for/freelancers',
      items: [
        { label: 'Milestone payments', href: '/for/freelancers/milestone-payments' },
        { label: 'International payouts', href: '/for/freelancers/international-payouts' },
        { label: 'Crypto invoice', href: '/for/freelancers/crypto-invoice' },
      ],
    },
    {
      heading: 'For private deals',
      href: '/for/p2p',
      items: [
        { label: 'OTC and Telegram deals', href: '/for/p2p/otc-and-telegram-deals' },
        { label: 'Game accounts', href: '/for/p2p/game-accounts' },
        { label: 'Social media accounts', href: '/for/p2p/social-media-accounts' },
        { label: 'Domains and websites', href: '/for/p2p/domains-and-websites' },
      ],
    },
    {
      heading: 'For business',
      href: '/for/b2b',
      items: [
        { label: 'Supplier payments', href: '/for/b2b/supplier-payments' },
        { label: 'Early invoice settlement', href: '/for/b2b/early-invoice-settlement' },
      ],
    },
    {
      heading: 'For AI agents',
      href: '/for/ai-agents',
      items: [
        { label: 'MCP payments', href: '/for/ai-agents/mcp-payments' },
        { label: 'x402 refunds', href: '/for/ai-agents/x402-refunds' },
        { label: 'x402 vs AP2', href: '/for/ai-agents/x402-vs-ap2' },
        { label: 'AP2 protocol', href: '/for/ai-agents/ap2-protocol' },
        { label: 'Agent payment disputes', href: '/for/ai-agents/agent-payment-disputes' },
      ],
    },
  ]),
  columned('Developers', [
    {
      heading: 'For developers',
      href: '/for/developers',
      items: [
        { label: 'Payments API', href: '/for/developers/payments-api' },
        { label: 'Marketplace payments', href: '/for/developers/marketplace-payments' },
      ],
    },
    {
      heading: 'Integrations',
      href: '/plugins',
      items: [
        { label: 'Any website (JavaScript)', href: '/integrate' },
        { label: 'WordPress plugin', href: WORDPRESS_PLUGIN_URL, external: true },
        { label: 'Shopify', href: '/shopify/install-button' },
      ],
    },
    {
      heading: 'Reference',
      items: [
        { label: 'API reference', href: `${API_PLACEHOLDER}/api/ap2/settle/doc`, external: true },
        { label: 'Open source', href: SOURCE_URL, external: true },
      ],
    },
  ]),
  columned('Resources', [
    {
      heading: 'How it works',
      href: '/how-it-works',
      items: [
        { label: 'Buyer protection', href: '/how-it-works/buyer-protection' },
        { label: 'Dispute resolution', href: '/how-it-works/dispute-resolution' },
        { label: 'Pay by email, gasless', href: '/how-it-works/pay-by-email-and-gasless' },
      ],
    },
    {
      heading: 'Compare',
      href: '/compare',
      items: [
        { label: 'Escrow.com', href: '/compare/escrow-com' },
        { label: 'Crypto escrow', href: '/compare/crypto-escrow' },
        { label: 'USDC escrow', href: '/compare/usdc-escrow' },
        { label: 'USDT escrow', href: '/compare/usdt-escrow' },
        { label: 'Stripe for high-risk', href: '/compare/stripe-for-high-risk' },
        { label: 'Direct crypto transfers', href: '/compare/direct-crypto-transfers' },
      ],
    },
    {
      heading: 'Guides',
      href: '/guides',
      items: [
        { label: 'Stablecoin payments', href: '/guides/stablecoin-payments' },
        { label: 'Can stablecoin payments be reversed?', href: '/guides/can-stablecoin-payments-be-reversed' },
        { label: 'Can you chargeback crypto?', href: '/guides/can-you-chargeback-crypto' },
        { label: 'USDC vs USDT', href: '/guides/usdc-vs-usdt' },
        { label: 'How to send USDC', href: '/guides/how-to-send-usdc' },
        { label: 'Glossary', href: '/guides/glossary' },
      ],
    },
    {
      heading: 'Help',
      items: [
        { label: 'FAQ', href: '/faq' },
        { label: 'Security', href: '/security' },
        { label: 'Dispute policy', href: '/dispute-policy' },
        { label: 'Demos', href: '/demos' },
      ],
    },
  ]),
];

/** The pricing page (content/pages/pricing.json). It used to be a section of the homepage. */
export const NAV_PRICING: NavLink = { label: 'Pricing', href: '/pricing' };

export const PROOF_POINTS = ['1% flat fee', 'No vetting', 'Put a checkout on your site in 10 minutes'] as const;

/** The proof points that lead somewhere: the claim, then the page that backs it up. */
export const PROOF_POINT_LINKS: Partial<Record<(typeof PROOF_POINTS)[number], string>> = {
  'Put a checkout on your site in 10 minutes': '/plugins',
};

export const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Create the payment terms',
    desc: 'Initiator sets the price and a payment date, usually immediately or 2-14 days later.',
  },
  {
    num: '02',
    title: 'Fund the contract',
    desc: "The buyer's payment is locked until the goods arrive.",
  },
  {
    num: '03',
    title: 'Payout',
    desc: "On the agreed date, the seller is paid automatically. If something's wrong, the buyer can freeze the payment before then. Most issues are sorted between buyer and seller, but if they can't agree, an independent Third Voter casts the third vote.",
  },
];

/** Mercury's "stop losing money to fees": what a processor takes, side by side. */
export const MERCHANT_POINTS = [
  { label: 'No chargebacks', text: 'Disputes are negotiated between buyer and seller. No chargeback fees, no limits, no penalties on your account.' },
  { label: 'No floats', text: 'Your money is never held by a payment processor. Funds go straight from the payment contract to your wallet on the payout date.' },
  { label: 'No freezes', text: 'Transactions run on smart contracts. They execute even if our servers go down — nobody can freeze your funds.' },
  { label: 'No vetting', text: 'No KYC, no KYB, no applications, no approval process. Install and start accepting payments immediately.' },
  { label: 'Put a checkout on your site in 10 minutes', text: 'WordPress plugin, Shopify plugin, or one line of JavaScript. No admin approval needed. A one-off payment request takes a few clicks.' },
  { label: 'Significant savings', text: '1% flat fee vs. 1.5-3.5% + monthly fees + chargeback fees + float costs with traditional processors.' },
];

export const FEE_COMPARISON = [
  { item: 'Processing fee', processor: '1.5–3.5% + $0.30', us: '1%' },
  { item: 'Monthly fee', processor: '$0–$30', us: 'None' },
  { item: 'Chargeback fee', processor: '$15–$25 each', us: 'None' },
  { item: 'Rolling reserve', processor: '20–30% held', us: 'None' },
  { item: 'Settlement', processor: '2–3 days', us: 'Seconds, on payout date' },
  { item: 'Approval', processor: 'Days of KYB', us: 'None' },
];

/** Both sides of a payment, and what happens when it goes wrong. The homepage's first section under the hero. */
export const BOTH_SIDES_POINTS = [
  { label: 'Buyers', text: 'Pay any supplier with confidence, no vetting needed. Your money is held until the goods arrive or the work is done.' },
  { label: 'Sellers', text: 'See the money is committed before you ship or deliver.' },
  { label: 'If something goes wrong', text: "Freeze the funds and agree a fix together. If you can't agree, an independent Third Voter casts the third vote." },
];

export const BUYER_POINTS = [
  { label: 'Buyer protection on every payment', text: 'Funds are held in the payment contract until a pre-agreed date. If something goes wrong, raise a dispute before payout to freeze the funds. Works on P2P payments too.' },
  { label: 'Gas-free transactions', text: "You don't need to hold ETH or any native coin. The system covers gas fees in the background." },
  { label: 'Automatic network and wallet', text: 'No choosing networks, no copying wallet addresses. Sign in with Google or email and pay. The system handles the rest.' },
  { label: 'Non-custodial', text: 'The smart contract holds funds — they can only go to buyer or seller. Nobody else can touch them, not even us.' },
];

export const AGENT_INTRO =
  'Stabledrop ships as an MCP server. Connect it to Claude, ChatGPT, Cursor or any MCP client and your agent can prepare, settle and verify protected payments in plain conversation.';

export const AGENT_POINTS = [
  { label: 'Pay an email address', text: 'Name the seller, or whoever may dispute, by email. The agent never needs to know a wallet address.' },
  { label: 'The server holds no key', text: 'It is handed a signed authorisation or the funds land at the address directly. An agent can no more move your money than a stranger can.' },
  { label: 'A person keeps the veto', text: 'Only the named buyer can dispute. Not the agent that paid, not whoever holds the receipt.' },
  { label: 'Signed receipt', text: 'Every settlement returns an AP2 receipt that anyone can verify, naming the payout and the fee.' },
  { label: 'No credential required', text: 'Streamable HTTP, no API key, no sign-up. The payment address is a pure function of its terms, so there is nothing to authenticate.' },
  { label: 'Discoverable', text: 'Listed in the official MCP registry and published at /.well-known/mcp.json, so agents can find it on their own.' },
];

export const PRICING_ROWS = [
  ['Setup costs', 'None'],
  ['Monthly fees', 'None'],
  ['Chargeback fees', 'None'],
  ['Merchant floats', 'None'],
  ['Minimum volume', 'None'],
  ['Vetting / KYB', 'None'],
  ['Testing', 'Free'],
] as const;

/** Stripe's closing "benefit quotes" strip — outcomes, not features. */
export const BENEFITS = [
  { title: 'Get paid without a processor', text: 'No application, no reserve, no one between your customer and your wallet.' },
  { title: 'Keep every chargeback', text: 'No chargebacks, ever. A dispute freezes the funds; it never takes them back out of your account, and never charges you an extra fee.'},
  { title: 'Sell to people who cannot pay by card', text: 'Anyone with an email address can pay from anywhere, in a currency that holds its value.' },
  { title: 'Put a checkout on your site in ten minutes', text: 'A plugin, one script tag, or one MCP URL — and a free $0.001 test before you commit.' },
];

export type AudienceKey = 'personal' | 'business' | 'platform';

export interface UseCase {
  title: string;
  text: string;
  href: string;
  cta: string;
}

/** Wise's Personal / Business / Platform switch, with industries and use cases under each. */
export const AUDIENCES: Array<{ key: AudienceKey; label: string; headline: string; cases: UseCase[] }> = [
  {
    key: 'personal',
    label: 'Personal',
    headline: 'Pay a stranger, a friend abroad, or a freelancer — and keep the right to object.',
    cases: [
      { title: 'Buying from someone you have never met', text: 'Marketplace purchases, second-hand goods, tickets. Funds only release once you have had time to check.', href: '/p2p', cta: 'Person to person' },
      { title: 'Friends and family across borders', text: 'Send stablecoins anywhere for one percent, no correspondent bank, no three-day wait.', href: '/create', cta: 'Send a payment' },
      { title: 'Freelancers getting paid', text: 'Request a protected payment up front. Your client is protected until the payout date; you know the money is there.', href: '/create', cta: 'Request payment' },
      { title: 'A currency that holds its value', text: 'Where the local currency is unstable, a dollar-pegged stablecoin is a place to hold savings and a way to get paid.', href: '/how-it-works', cta: 'How it works' },
    ],
  },
  {
    key: 'business',
    label: 'Business',
    headline: 'From a first online store to a fifty-thousand-dollar invoice.',
    cases: [
      { title: 'Online stores', text: 'A WordPress or Shopify plugin, or one script tag on any site. Checkout with buyer protection, no chargebacks.', href: '/merchant', cta: 'For merchants' },
      { title: 'Startups paying contractors', text: 'Pay by email address, with a payout date the contractor can see. No bank onboarding for either side.', href: '/create', cta: 'Request payment' },
      { title: 'B2B invoices, paid on day one', text: 'Your customer pays the invoice up front into a protected payment; you sell the claim for cash today and keep the tail.', href: '/early-payment-offer', cta: 'Early payment' },
      { title: 'Enterprise and high-value work', text: 'Protected milestone payments for complex projects, with a dispute policy and a dispute window on every stage.', href: '/projects', cta: 'Projects' },
    ],
  },
  {
    key: 'platform',
    label: 'Platform',
    headline: 'Embed protected payments in your product, your marketplace, or your agent.',
    cases: [
      { title: 'Embed in your platform', text: 'The JavaScript SDK opens the checkout from any button; results come back to your webhook. No backend required.', href: '/integrate', cta: 'JavaScript SDK' },
      { title: 'AI agents', text: 'One MCP URL. The agent prepares, settles and verifies; a named person keeps the veto.', href: '/plugins#mcp', cta: 'Connect your agent' },
      { title: 'Liquidity providers', text: 'Buy locked payments at a discount and collect in full at maturity. A yield with a known date.', href: '/liquidity', cta: 'Liquidity marketplace' },
      { title: 'Robust scalable infrastructure', text: 'Open-source contracts on Base, non-custodial by construction. Audit the code, not our promises.', href: SOURCE_URL, cta: 'Source code' },
    ],
  },
];

/** Wise's "works everywhere": the kinds of people this is for, in one line each. */
export const EVERYWHERE = [
  'Countries where the local currency will not hold its value',
  'Cross-border payments between friends and family',
  'Startups and freelancers without a merchant account',
  'Enterprise and high-value contracts with a dispute window',
  'Large, complex infrastructure that needs open-source rails',
];

export type EmbedKey = 'javascript' | 'wordpress' | 'shopify' | 'mcp';

export interface EmbedExample {
  key: EmbedKey;
  label: string;
  intro: string;
  code: string;
  language: string;
  link: NavLink;
}

export const EMBED_EXAMPLES: EmbedExample[] = [
  {
    key: 'javascript',
    label: 'Any website',
    intro: 'One script and a button. The SDK opens the checkout and tells your page when the payment lands.',
    language: 'html',
    code: `<script src="https://stabledrop.me/conduit-checkout.js"></script>
<script>
  ConduitCheckout.init({
    sellerAddress: "0xYourWalletAddress",
    baseUrl: "https://stabledrop.me",
    onSuccess: (data) => console.log("Paid:", data)
  });
</script>

<button onclick="ConduitCheckout.open({ amount: '99.99', description: 'Product Name' })">
  Pay with USDC
</button>`,
    link: { label: 'Integration guide', href: '/integrate' },
  },
  {
    key: 'wordpress',
    label: 'WordPress',
    intro: 'Install the plugin from wordpress.org, paste your wallet address, and USDC appears as a payment method at checkout.',
    language: 'text',
    code: `Plugins → Add New → "USDC Payments with Buyer Protection"
Settings → Payments → USDC
  Wallet address:  0x…your wallet
  Payout delay:    1 day after delivery
Save. Done.`,
    link: { label: 'Get the plugin', href: WORDPRESS_PLUGIN_URL, external: true },
  },
  {
    key: 'shopify',
    label: 'Shopify',
    intro: 'One click installs the app on your store. Orders paid in stablecoin are held in the payment contract until the payout date you choose.',
    language: 'text',
    code: `Install the Stabledrop app
  → Connect your wallet
  → Choose a payout delay
  → Enable at checkout

Every order paid this way carries buyer protection,
and none of them can be charged back.`,
    link: { label: 'Install on Shopify', href: '/shopify/install-button' },
  },
  {
    key: 'mcp',
    label: 'AI agents (MCP)',
    intro: 'One URL and your free access code (get it at /myAPIAccessCode, it takes a minute). Your agent gets tools to prepare a protected payment, settle it, and verify the receipt.',
    language: 'bash',
    code: `# Claude Code
claude mcp add --transport http stabledrop ${API_PLACEHOLDER}${MCP_PATH} \\
  --header "Authorization: Bearer <your access code>"

# Cursor, Windsurf, any JSON config
{
  "mcpServers": {
    "stabledrop": {
      "url": "${API_PLACEHOLDER}${MCP_PATH}",
      "headers": { "Authorization": "Bearer <your access code>" }
    }
  }
}

# Claude.ai or ChatGPT: a custom connector with this address
${API_PLACEHOLDER}${MCP_PATH}?code=<your access code>`,
    link: { label: 'MCP setup', href: '/plugins#mcp' },
  },
];

export const FOOTER_LINKS: NavLink[] = [
  { label: 'Open source', href: SOURCE_URL, external: true },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Integrations', href: '/plugins' },
  { label: 'API & MCP', href: '/plugins#mcp' },
  { label: 'Terms of Service', href: '/terms-of-service' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
];

export const SEO_TITLE = 'Stabledrop - Stablecoin Payments with Buyer Protection';
export const SEO_DESCRIPTION =
  'Stablecoin checkout with buyer protection. No chargebacks, no floats, no freezes, no vetting. 1% flat fee. Put a checkout on your site in 10 minutes. Gas-free transactions. Open source payment contracts on Base.';
export const SEO_KEYWORDS =
  'open source escrow, crypto escrow, blockchain escrow, USDC escrow, secure crypto payments, buyer protection, smart contract escrow, Base network escrow, MCP server, AI agent payments, agentic payments';

/** What actually happens when something goes wrong — the question every buyer asks first. */
export const DISPUTE_FLOW = [
  { title: 'Buyer raises a dispute', text: 'Any time before the payout date, with a comment and a suggested refund. The funds freeze.' },
  { title: 'Seller is told', text: 'By email, straight away. Both sides see the same case in their dashboard.' },
  { title: 'They agree a number', text: 'Refund proposals go back and forth. The moment both enter the same amount, it executes.' },
  { title: 'Nobody agreed?', text: 'Funds stay frozen. Either side can bring in a Third Voter; both enter the decided amount and it settles.' },
];

/** Why a dollar-pegged stablecoin, in plain terms, for people who have not used one. */
export const WHY_STABLECOINS = [
  { title: 'It is a dollar', text: 'USDC and USDT hold one US dollar each. No volatility to price in, no conversion on the way out.' },
  { title: 'It moves in seconds', text: 'Base settles in about two seconds and the fee is a fraction of a cent. We cover it.' },
  { title: 'It goes anywhere', text: 'No correspondent bank, no country list. If the other side has an email address, you can pay them.' },
  { title: 'You can program it', text: 'Which is the whole point: money that can wait for a date, and only go to one of two people.' },
];

/**
 * "Who it's for" on the homepage: one card per hub (content/pages), named as the menu and
 * the hub's own breadcrumb name it. A test holds the names together.
 */
export const HOME_AUDIENCES: ReadonlyArray<{ label: string; href: string; text: string }> = [
  { label: 'For merchants', href: '/for/merchants', text: 'Take stablecoin payments on your store. No application, no reserve, no chargebacks.' },
  { label: 'For freelancers', href: '/for/freelancers', text: "See the client's money committed before you start, and get paid on the agreed date." },
  { label: 'For private deals', href: '/for/p2p', text: 'Buy from or sell to someone you have never met, without either of you going first.' },
  { label: 'For business', href: '/for/b2b', text: 'Pay a supplier or bill a customer across borders, with the payment held until the date.' },
  { label: 'For AI agents', href: '/for/ai-agents', text: 'Let an agent pay for you, and keep the right to dispute what it bought.' },
  { label: 'For developers', href: '/for/developers', text: 'A checkout script, a payments API and an MCP server. Your product never holds the funds.' },
];

/** "Why it's different" on the homepage: four facts, each with the page that backs it up. */
export const HOME_REASONS: ReadonlyArray<{ title: string; text: string; href: string; link: string }> = [
  { title: 'Nobody holds the money', text: 'Funds sit in a public contract that can pay the buyer or the seller and no one else.', href: '/security', link: 'How it is secured' },
  { title: 'The buyer is protected', text: 'Until the payout date the buyer can dispute, which freezes the funds where they are.', href: '/how-it-works/buyer-protection', link: 'How buyer protection works' },
  { title: 'The seller cannot be charged back', text: 'Once the payout date passes, the payment is final. There is no chargeback and no fee for a dispute.', href: '/for/merchants/stop-chargebacks', link: 'Payments with no chargebacks' },
  { title: 'No single person decides', text: 'A frozen payment moves when any two of the buyer, the seller and the Third Voter agree a split.', href: '/how-it-works/dispute-resolution', link: 'How disputes are resolved' },
];

export const FAQ_SHORT = [
  { q: 'Do I need a wallet or any crypto?', a: 'No. Sign in with Google or email and a wallet is created for you. Gas is covered, so you never need ETH.' },
  { q: 'Can a buyer just take the money back?', a: 'No. A dispute freezes the funds; it never moves them. Release needs the payout date or an agreed number.' },
  { q: 'Who holds the money while it is locked?', a: 'A smart contract on Base whose code is public. It can pay the buyer or the seller and nobody else, including us.' },
  { q: 'What does it cost?', a: '1% of the amount, with a $0.30 minimum. No setup, monthly, chargeback or reserve costs. Testing is free.' },
  { q: 'How do I get paid early?', a: 'Sell the locked payment on the liquidity marketplace at a small discount and collect cash today.' },
];

/**
 * The headline promise without the rail it runs on: fiat on-ramps are close, so the pages
 * from 11 on say "get paid" and leave "stablecoin" to the detail.
 */
export const SEO_TITLE_GETPAID = 'Get paid with buyer protection. No chargebacks. 1%.';
export const SEO_DESCRIPTION_GETPAID =
  'Request a payment in a few clicks or put a checkout on your site in 10 minutes. Funds are held until the payout date: the buyer is protected, you cannot be charged back. 1% flat, no vetting, open source.';

/** Hover definitions for the words that do the work. */
export const GLOSSARY: Record<string, string> = {
  'protected payment': 'A smart contract that holds the money and can only pay the buyer or the seller. Nobody else, including us.',
  'payout date': 'The date both sides agreed. On that day the seller is paid automatically, unless a dispute froze the funds first.',
  dispute: 'The buyer can raise one any time before the payout date. It freezes the funds; it never moves them.',
  gas: 'The network fee for a transaction on Base. We cover it, so the buyer never needs ETH.',
  MCP: 'Model Context Protocol: the standard that lets an AI agent use tools. One URL gives any agent ours.',
  chargeback: 'A card reversal after the fact, with a fee attached. There is no equivalent here: a dispute can only freeze, never claw back.',
};

/**
 * Pricing as a comparison. The left column is what a card processor charges for the same
 * line; the figures are the ones the FAQ and the savings calculator already use. Row labels
 * include every PRICING_ROWS label so the two tables say the same things.
 */
export const PRICING_COMPARISON: ReadonlyArray<{ item: string; traditional: string; us: string }> = [
  { item: 'Processing fee', traditional: '1.5–3.5% + $0.30', us: '1% ($0.30 minimum)' },
  { item: 'Setup costs', traditional: 'Gateway and PCI setup', us: 'None' },
  { item: 'Monthly fees', traditional: '$0–$30 plus PCI compliance', us: 'None' },
  { item: 'Chargeback fees', traditional: '$15–$25 each', us: 'None' },
  { item: 'Merchant floats', traditional: '20–30% held in reserve', us: 'None' },
  { item: 'Minimum volume', traditional: 'Monthly minimums', us: 'None' },
  { item: 'Vetting / KYB', traditional: 'Days of applications', us: 'None' },
  { item: 'Settlement', traditional: '2–3 days', us: 'Seconds, on the payout date' },
  { item: 'Testing', traditional: 'Sandbox, separate keys', us: 'Free: a real $0.001 payment' },
];

/** The same comparison against a traditional escrow service, shown above the card one. */
export const ESCROW_COMPARISON: ReadonlyArray<{ item: string; traditional: string; us: string }> = [
  { item: 'Fee', traditional: '2–10% plus minimums', us: '1% ($0.30 minimum)' },
  { item: 'Setup', traditional: 'By hand, takes days', us: 'A couple of clicks' },
  { item: 'Release', traditional: 'A person approves it', us: 'Automatic' },
  { item: 'Custody', traditional: 'Custodial', us: 'Non-custodial' },
  { item: 'Settlement', traditional: 'Days', us: 'Seconds' },
];

export type PricingKey = 'card' | 'escrow';

/** The pricing switch: which comparison the table shows, and what the page says beside it. */
export const PRICING_TABS: ReadonlyArray<{
  key: PricingKey;
  label: string;
  title: string;
  them: string;
  summary: string;
  rows: ReadonlyArray<{ item: string; traditional: string; us: string }>;
}> = [
  { key: 'card', label: 'Card payments', title: 'Card payments vs. Stabledrop.', them: 'Card', summary: 'per transaction. Every other line is none.', rows: PRICING_COMPARISON },
  { key: 'escrow', label: 'Traditional escrow', title: 'Traditional escrow vs. Stabledrop.', them: 'Escrow', summary: 'per transaction, against 2–10% plus minimums.', rows: ESCROW_COMPARISON },
];
