import type { LandingPage } from './types';

const HOME = { label: 'Home', href: '/' };
const HUB = { label: 'For private deals', href: '/for/p2p' };
const UPDATED = '2026-11-30';

/**
 * Deals between two people who have never met. Each page is about one kind of deal and what
 * specifically goes wrong in it: the handover is different for a domain, a game account and a
 * chat-group trade, and so is the advice. See the note in highRisk.ts on why they must differ.
 */

/** /for/p2p: the hub. Search: "escrow service for selling online". */
export const p2pHub: LandingPage = {
  path: '/for/p2p',
  search: 'escrow service for selling online',
  seo: {
    title: 'Escrow Service for Selling Online: a 1% Alternative | Stabledrop',
    description: 'Selling to a stranger online? Have the buyer pay into a contract that releases to you on an agreed date. Neither side goes first, nobody holds the money, 1% fee.',
    keywords: 'escrow service for selling online, escrow service for online sales, escrow service for facebook marketplace, safe payment for private sale',
  },
  breadcrumbs: [HOME, HUB],
  eyebrow: 'For private deals',
  heading: 'An alternative to an escrow service for selling online to someone you have never met',
  lead: 'When two strangers trade online, somebody has to go first, and that person carries all the risk. An escrow service removes the problem by holding the money, for a fee and with a company in the middle. A Stabledrop protected payment removes it without the company. The buyer pays stablecoins into a contract, the seller sends the goods knowing the money is there, and the contract pays the seller on the date they agreed unless the buyer disputes first. It costs 1%.',
  sections: [
    {
      id: 'who-goes-first',
      heading: 'The problem: who goes first',
      body: 'Every private sale at a distance has the same shape. If the buyer pays first, the seller can keep the money and send nothing. If the seller ships first, the buyer can keep the goods and never pay. Payment apps built for friends and family make it worse: they are instant, final and explicitly not meant for buying from strangers.\n\nBoth sides usually mean well, and both hesitate. Deals fall through, or go ahead with one person hoping for the best.',
    },
    {
      id: 'how-it-removes-the-problem',
      heading: 'How a protected payment removes it',
      body: 'Neither side goes first, because the money goes somewhere neither controls.\n\n- The **seller** creates a payment request: the amount, a description, the buyer\'s email address and a payout date.\n- The **buyer** pays. The funds are now in a contract that can only ever pay one of the two of them.\n- The seller **ships**, having seen the payment is funded.\n- On the **payout date** the seller is paid, unless the buyer raised a dispute first.\n\n[How it works](/how-it-works) shows the screens, and [security](/security) explains why nobody, including us, can take the funds.',
    },
    {
      id: 'by-kind-of-deal',
      heading: 'By kind of deal',
      body: 'What counts as "delivered" differs a great deal from one kind of sale to another, so each has its own page.',
      table: {
        head: ['You are trading', 'The risk to manage', 'Read'],
        rows: [
          ['Crypto with someone from a chat group', 'A fake or dishonest middleman', '[OTC and Telegram deals](/for/p2p/otc-and-telegram-deals)'],
          ['A game account', 'The seller reclaiming it afterwards', '[Game accounts](/for/p2p/game-accounts)'],
          ['A social media account or page', 'A handover that is not really complete', '[Social media accounts](/for/p2p/social-media-accounts)'],
          ['A domain name or website', 'The transfer taking longer than the payment', '[Domains and websites](/for/p2p/domains-and-websites)'],
          ['Physical goods', 'Loss or damage in the post', 'Set the payout date after delivery, and keep tracking'],
        ],
      },
    },
    {
      id: 'when-not-to-use-it',
      heading: 'When you do not need it',
      body: 'If you are meeting the buyer in person, as with most local marketplace sales, cash on collection is simpler and free. A protected payment earns its fee when the goods have to travel, the amount matters, and the two of you have no history.\n\nIt also needs both sides to be willing to use a stablecoin. Signing in with an email address creates a wallet, and the site shows how to buy USDC or USDT, but for a $20 item that is more effort than most people will make.',
    },
  ],
  faq: [
    {
      id: 'is-there-an-escrow-service-for-online-sales',
      q: 'Is there an escrow service for private online sales?',
      a: 'Licensed escrow companies handle them, usually with a minimum fee that suits larger deals. A protected payment is an alternative for people willing to pay in stablecoins: 1% with a $0.30 minimum.',
    },
    {
      id: 'what-is-the-safest-payment-from-a-stranger',
      q: 'What is the safest way to take payment from a stranger?',
      a: 'One where the buyer\'s money is committed before you send anything and cannot be pulled back after you are paid. A protected payment does both: you see the funds before shipping, and release is final.',
    },
    {
      id: 'what-if-the-buyer-lies',
      q: 'What if the buyer falsely claims the item never arrived?',
      a: 'A dispute freezes the funds; it does not hand them to the buyer. Tracking and proof of delivery are what settle it, between the two of you or with a Third Voter.',
    },
    {
      id: 'does-the-buyer-need-an-account',
      q: 'Does the buyer need an account?',
      a: 'They sign in with an email address or Google. That is all.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How it works', href: '/how-it-works' },
  ],
  related: ['/for/p2p/otc-and-telegram-deals', '/for/p2p/game-accounts', '/for/p2p/social-media-accounts', '/for/p2p/domains-and-websites'],
  updated: UPDATED,
};

/** /for/p2p/otc-and-telegram-deals. Search: "telegram escrow". */
export const telegramDeals: LandingPage = {
  path: '/for/p2p/otc-and-telegram-deals',
  search: 'telegram escrow',
  seo: {
    title: 'Telegram Escrow Alternative: No Middleman to Trust | Stabledrop',
    description: 'Telegram escrow depends on a middleman, and fake middlemen are the commonest scam. Use a contract for the stablecoin side of an OTC deal: 1%, nobody holds it.',
    keywords: 'telegram escrow, telegram middleman, crypto middleman, otc crypto escrow, telegram escrow bot, telegram escrow service',
  },
  breadcrumbs: [HOME, HUB, { label: 'OTC and Telegram deals', href: '/for/p2p/otc-and-telegram-deals' }],
  eyebrow: 'For private deals',
  heading: 'A Telegram escrow alternative: do the deal without a middleman',
  lead: 'Telegram escrow means sending your coins to a middleman, a group admin or a bot, and trusting them to pass the coins on. Impersonating that middleman is the most common scam in chat-group trading. A Stabledrop protected payment replaces the middleman with a contract: the stablecoins go into it, it pays the other side on an agreed date, and the sender can dispute before then. Nobody in the chat ever holds the funds.',
  sections: [
    {
      id: 'how-middleman-scams-work',
      heading: 'How middleman scams work',
      body: 'The scams vary in detail and share one step: you send funds to someone who is not who you think.\n\n- **The cloned admin.** A message arrives from an account with the group admin\'s name and photo, and a username one character different.\n- **The helpful stranger.** Your trading partner suggests "a middleman we both trust", who is their accomplice.\n- **The fake bot.** An escrow bot with a convincing name, which is simply a wallet someone controls.\n- **The fake group.** An entire channel of invented vouches and screenshots built to make one middleman look established.\n\nIn every case the safeguard was a person, and a person can be faked.',
    },
    {
      id: 'which-side-pays-in',
      heading: 'Using a protected payment in an OTC deal',
      body: 'A protected payment covers the stablecoin side of a trade. The party sending stablecoins pays them into the contract, naming the other party as the one to be paid.\n\nTake a trade of 5,000 USDT for a bank transfer.\n\n1. The person selling the USDT funds a payment of 5,000 USDT, with the buyer as recipient and a payout date two days away.\n2. The buyer can see the USDT is locked for them, so they send the bank transfer.\n3. When the bank transfer arrives, the USDT seller lets the payout date pass, and the contract releases the USDT.\n4. If no bank transfer arrives, the USDT seller disputes before the payout date and the USDT is frozen, then returned once the dispute is settled.\n\nThe fee on 5,000 USDT is 50 USDT.',
    },
    {
      id: 'what-the-contract-cannot-see',
      heading: 'What the contract cannot see',
      body: 'Be clear about the limit. The contract knows about the stablecoins it holds and nothing else. It cannot see a bank transfer, or coins on another network, or whether an item was handed over. The payout date and the right to dispute are what cover the other leg.\n\nSo set the payout date with care. It must leave enough time for the other payment to arrive and be checked, and it should not be so long that the receiving party is left waiting for no reason. For a bank transfer, allow for weekends and for banks that hold first-time payments.',
    },
    {
      id: 'checking-the-link',
      heading: 'Check the link, every time',
      body: 'Replacing the middleman moves the scammer\'s target to the link. A fake payment page is the obvious next trick.\n\n- Open the link and read the address bar. It should be on `stabledrop.me`.\n- Read the terms on the page: the amount, who is paid and the payout date.\n- Never type a recovery phrase or private key anywhere. A payment does not need one.\n\n[Security](/security#check-a-payment-link) has the full checklist.',
    },
  ],
  faq: [
    {
      id: 'is-telegram-escrow-safe',
      q: 'Is Telegram escrow safe?',
      a: 'Only as safe as the person or bot holding the funds, and impersonation is easy. An arrangement where nobody in the chat holds anything is safer.',
    },
    {
      id: 'is-stabledrop-a-telegram-bot',
      q: 'Is Stabledrop a Telegram bot?',
      a: 'No. It is a website. If an account in a chat claims to be Stabledrop and asks you to send funds to it, it is a scam.',
    },
    {
      id: 'can-it-hold-bitcoin',
      q: 'Can it hold Bitcoin or coins on other networks?',
      a: 'No. It holds stablecoins on Base, such as USDT and USDC.',
    },
    {
      id: 'who-settles-a-dispute',
      q: 'Who settles a dispute in an OTC deal?',
      a: 'The funds move when any two of the two traders and the Third Voter enter the same split. Keep proof of the other payment, such as a bank confirmation.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'How to check a payment link', href: '/security' },
  ],
  related: ['/compare/usdt-escrow', '/security', '/for/p2p'],
  updated: UPDATED,
};

/** /for/p2p/game-accounts. Search: "game account escrow". */
export const gameAccounts: LandingPage = {
  path: '/for/p2p/game-accounts',
  search: 'game account escrow',
  seo: {
    title: 'Game Account Escrow Alternative: Pay After Handover | Stabledrop',
    description: 'Buying or selling a game account? The buyer pays into a contract, and the seller is paid after the handover has had time to prove itself. 1% fee.',
    keywords: 'game account escrow, gaming account middleman, safe way to buy game account, game account trade protection',
  },
  breadcrumbs: [HOME, HUB, { label: 'Game accounts', href: '/for/p2p/game-accounts' }],
  eyebrow: 'For private deals',
  heading: 'A game account escrow alternative: the seller is paid after the handover holds',
  lead: 'The risk in buying a game account is not that the seller fails to hand it over. It is that they take it back a week later through the publisher\'s account recovery. A Stabledrop protected payment is built around that. The buyer pays into a contract, the seller hands over the account, and the money is released only on a payout date set far enough ahead to show the handover has held. The fee is 1%.',
  sections: [
    {
      id: 'the-pullback',
      heading: 'The real risk: the pullback',
      body: 'A game account is tied to its original email address and often to the payment details of the person who created it. Whoever holds those can usually persuade the publisher\'s support team that they are the rightful owner, even after selling the login.\n\nThis is why paying on handover protects no one. The buyer checks the login, sees the characters and the inventory, pays, and loses the account days later. A middleman who releases the money the moment the buyer says "it works" offers nothing against it.',
    },
    {
      id: 'a-sale-step-by-step',
      heading: 'A sale, step by step',
      body: 'A $350 account sale might run like this.\n\n1. The seller requests $350 with a payout date fourteen days away.\n2. The buyer funds it. The seller sees the money is committed.\n3. The seller hands over the login, the original email account if it is part of the sale, and any recovery codes.\n4. The buyer changes the password, the email and the two-step verification, and removes saved payment methods.\n5. For two weeks the buyer plays. If the account is reclaimed, they dispute and the funds freeze.\n6. On day fourteen, with no dispute, the seller receives $346.50.\n\nThe waiting period is the protection. Agree its length before either of you does anything.',
    },
    {
      id: 'what-to-agree-first',
      heading: 'What to agree before paying',
      body: 'Most disputes come from things nobody wrote down. Put these in the payment description or in messages you both keep.\n\n- **Exactly what is included:** the game account, the email address behind it, linked platform accounts.\n- **What the account contains:** rank, items, currency, with screenshots taken on the day.\n- **The payout date,** and that the buyer will dispute if access is lost before it.\n- **What happens if the publisher bans the account** during the window.\n\nIf a Third Voter is ever needed, this record is what they will look at.',
    },
    {
      id: 'the-rules-of-the-game',
      heading: 'One thing to know first',
      body: 'Many publishers forbid selling or transferring accounts in their terms of service, and can suspend an account they find has changed hands. That risk belongs to the two of you. A protected payment cannot remove it, and a dispute about a ban is harder to settle than one about a pullback, so agree in advance who carries it.\n\nStabledrop does not hold or transfer the account. It holds the money.',
    },
  ],
  faq: [
    {
      id: 'how-long-should-the-payout-date-be',
      q: 'How long should the buyer wait before the seller is paid?',
      a: 'Long enough for a recovery attempt to show itself. One to two weeks is common. Both sides agree it before the buyer pays.',
    },
    {
      id: 'what-if-the-seller-takes-it-back',
      q: 'What if the seller takes the account back?',
      a: 'Dispute before the payout date. The funds freeze, and they are released only when two of buyer, seller and Third Voter agree a split.',
    },
    {
      id: 'what-about-after-the-payout-date',
      q: 'What if it is taken back after the payout date?',
      a: 'Then the payment is final and nothing can be recovered through Stabledrop. This is why the length of the window matters.',
    },
    {
      id: 'is-selling-a-game-account-allowed',
      q: 'Is selling a game account allowed?',
      a: 'That depends on the game. Many publishers prohibit it in their terms, which is a matter between you and them.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'All private deals', href: '/for/p2p' },
  ],
  related: ['/for/p2p/social-media-accounts', '/for/p2p', '/how-it-works/buyer-protection'],
  updated: UPDATED,
};

/** /for/p2p/social-media-accounts. Search: "escrow for social media account". */
export const socialAccounts: LandingPage = {
  path: '/for/p2p/social-media-accounts',
  search: 'escrow for social media account',
  seo: {
    title: 'Social Media Account Escrow Alternative | Stabledrop',
    description: 'Selling an Instagram, TikTok or YouTube account? Have the buyer pay into a contract and release it after the handover is complete and has held. 1% fee.',
    keywords: 'escrow for social media account, social media account escrow, instagram account escrow, safe way to sell social media account',
  },
  breadcrumbs: [HOME, HUB, { label: 'Social media accounts', href: '/for/p2p/social-media-accounts' }],
  eyebrow: 'For private deals',
  heading: 'An alternative to escrow for social media account sales',
  lead: 'Selling a social media account is a handover in several parts: the login, the email address behind it, the phone number, and sometimes a page or channel with its own owners. A buyer who pays before all of them have moved can lose the account. With a Stabledrop protected payment the buyer pays into a contract first, and the seller is paid on a date set after the handover is complete and has had time to hold. It costs 1%.',
  sections: [
    {
      id: 'what-a-complete-handover-is',
      heading: 'What a complete handover actually is',
      body: 'An account is controlled by whatever can reset its password. Until every one of these has moved to the buyer, the seller can still get back in.',
      table: {
        head: ['Part', 'Why it matters', 'When it is done'],
        rows: [
          ['Password', 'The obvious one, and the least important', 'The buyer has set a new one'],
          ['Email address on the account', 'Password resets go here', 'It is the buyer\'s own address, confirmed'],
          ['Phone number', 'Used for login codes and recovery', 'The seller\'s number is removed'],
          ['Two-step verification', 'An authenticator on the seller\'s phone still works', 'Reset and set up on the buyer\'s device'],
          ['Linked accounts and logged-in devices', 'A linked profile or an old session can restore access', 'All unlinked and signed out'],
          ['Page or channel roles', 'A second owner or admin can remove the buyer', 'The buyer is the only owner'],
        ],
      },
    },
    {
      id: 'setting-the-payout-date',
      heading: 'Setting the payout date',
      body: 'Some platforms delay changes on purpose. A change of email address or owner can take days to become final, and for a while the previous owner may be able to undo it.\n\nSo the payout date should fall after the last of those delays has expired, with a few days to spare. Ask the seller how long each change takes on the platform in question and add them up. Seven to fourteen days suits most sales; an account with a brand-new owner on a business page may need longer.\n\nUntil that date the buyer can dispute. After it the sale is final.',
    },
    {
      id: 'checking-what-you-are-buying',
      heading: 'Checking what you are buying',
      body: 'A protected payment guards the money, not the valuation. Before paying, the buyer should look at what an audience is really worth.\n\n- **Followers that are real.** Sudden jumps in the follower history and low engagement suggest bought followers.\n- **Reach that still exists.** Ask for recent analytics, shared on a live screen, not as screenshots.\n- **A clean record.** Strikes, restrictions and past suspensions travel with the account.\n- **Earnings that transfer.** Monetisation is often tied to a person\'s identity and will not move with the login.\n\nWrite the promised figures into the payment description, so there is something to hold the seller to.',
    },
    {
      id: 'platform-rules',
      heading: 'Platform rules',
      body: 'Most social networks say in their terms that accounts may not be sold or transferred, and an account that changes hands can be restricted or removed if the platform notices. Buyer and seller take that risk on themselves, and should agree who bears it if it happens during the window.\n\nStabledrop holds the payment. It has no part in the transfer of the account and no relationship with any platform.',
    },
  ],
  faq: [
    {
      id: 'is-there-an-escrow-for-social-media-accounts',
      q: 'Is there an escrow service for social media accounts?',
      a: 'Some marketplaces and middlemen offer one by holding the buyer\'s money. A protected payment is an alternative where nobody holds it: a contract pays the seller on the agreed date.',
    },
    {
      id: 'when-is-the-seller-paid',
      q: 'When is the seller paid?',
      a: 'On the payout date, automatically, unless the buyer has disputed. The seller can see from the start that the money is committed.',
    },
    {
      id: 'what-if-the-buyer-claims-it-failed',
      q: 'What if the buyer keeps the account and disputes anyway?',
      a: 'A dispute does not give the buyer the money. It freezes it until two of buyer, seller and Third Voter agree. Keep a record of each step of the handover.',
    },
    {
      id: 'can-you-legally-sell-an-account',
      q: 'Can I sell my account?',
      a: 'It is usually against the platform\'s own terms, which is between you and the platform. Check them before you list it.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'All private deals', href: '/for/p2p' },
  ],
  related: ['/for/p2p/game-accounts', '/for/p2p/domains-and-websites', '/for/p2p'],
  updated: UPDATED,
};

/** /for/p2p/domains-and-websites. Search: "domain escrow". */
export const domainsAndWebsites: LandingPage = {
  path: '/for/p2p/domains-and-websites',
  search: 'domain escrow',
  seo: {
    title: 'Domain Escrow Alternative for Smaller Sales | Stabledrop',
    description: 'For a domain or website sale too small for a $50 escrow minimum: the buyer pays into a contract and the seller is paid once the transfer has gone through. 1%.',
    keywords: 'domain escrow, escrow for domain transfer, website escrow, domain escrow fees, sell domain safely',
  },
  breadcrumbs: [HOME, HUB, { label: 'Domains and websites', href: '/for/p2p/domains-and-websites' }],
  eyebrow: 'For private deals',
  heading: 'A domain escrow alternative for smaller domain and website sales',
  lead: 'Established domain escrow services are the right choice for a large sale, and they will handle the transfer for you. Their minimum fees make them poor value on a small one. For a domain or a small website sold for a few hundred dollars, a Stabledrop protected payment costs 1%: the buyer pays into a contract, the seller transfers the name, and the seller is paid on a date set after the transfer has gone through.',
  sections: [
    {
      id: 'the-fee-on-a-small-sale',
      heading: 'What escrow costs on a small sale',
      body: 'A minimum fee is the whole story on a small domain. Escrow.com\'s standard service, for example, has a $50 minimum on deals up to $5,000, as published on its [fee calculator](https://www.escrow.com/fee-calculator) on 30 November 2026.',
      table: {
        head: ['Sale price', 'A $50 minimum as a share', 'Stabledrop at 1%'],
        rows: [
          ['$150', '33%', '$1.50'],
          ['$400', '12.5%', '$4.00'],
          ['$1,200', '4.2%', '$12.00'],
          ['$5,000', '2.6% ($130)', '$50.00'],
        ],
      },
    },
    {
      id: 'how-a-domain-sale-runs',
      heading: 'How a domain sale runs',
      body: '1. **Agree the method of transfer.** A push between two accounts at the same registrar is quickest. A transfer to a different registrar needs the domain unlocked and an authorisation code, and takes several days.\n2. **The seller requests the payment** with a payout date after the transfer should be complete, plus a margin.\n3. **The buyer funds it.**\n4. **The seller starts the transfer.**\n5. **The buyer confirms the domain is in their account** and checks the registration details are now theirs.\n6. **The payout date arrives** and the seller is paid.\n\nIf the name never arrives, the buyer disputes before the payout date and the funds freeze.',
    },
    {
      id: 'websites',
      heading: 'Selling a whole website',
      body: 'A website is more than its domain, and each part has to change hands: the files and database, the hosting or a copy of it, the email accounts, the analytics and advertising accounts, and any customer list, where the law lets it be transferred.\n\nList every item in writing before the buyer pays, and set a payout date that gives the buyer time to move the site and see it working. If part of the price depends on the site\'s income, the buyer should verify that with live access to the accounts before funding, because a protected payment cannot check a seller\'s figures.',
    },
    {
      id: 'what-we-do-not-do',
      heading: 'What Stabledrop does not do',
      body: 'A domain escrow company can hold the domain itself during the sale and act as the go-between for the transfer. Stabledrop does not. It holds the payment and nothing else.\n\nThat is why this suits sales where the transfer is simple and both sides are comfortable doing it themselves. For a high-value name, a buyer who wants the domain held by a neutral party, or a sale in bank money, use a licensed escrow service. [Escrow.com alternatives](/compare/escrow-com) compares the two fairly.',
    },
  ],
  faq: [
    {
      id: 'what-is-a-typical-domain-escrow-fee',
      q: 'What is a typical domain escrow fee?',
      a: 'Escrow services usually charge a percentage with a minimum, so a small sale pays the minimum. Stabledrop charges 1% with a $0.30 minimum, in stablecoins.',
    },
    {
      id: 'how-long-does-a-domain-transfer-take',
      q: 'How long should the payout date allow for a transfer?',
      a: 'A push within one registrar can be done the same day. A transfer between registrars commonly takes five to seven days. Add a few days of margin to either.',
    },
    {
      id: 'does-stabledrop-hold-the-domain',
      q: 'Does Stabledrop hold the domain?',
      a: 'No. It holds the payment only. The seller transfers the domain directly to the buyer.',
    },
    {
      id: 'what-if-the-transfer-is-delayed',
      q: 'What if the transfer is delayed past the payout date?',
      a: 'The buyer should dispute before the date to keep the funds frozen, and the two sides can settle it once the transfer completes.',
    },
  ],
  actions: [
    { label: 'Request a payment', href: '/create' },
    { label: 'Compare with Escrow.com', href: '/compare/escrow-com' },
  ],
  related: ['/compare/escrow-com', '/for/p2p/social-media-accounts', '/for/p2p'],
  updated: UPDATED,
};
