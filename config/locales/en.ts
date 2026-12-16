import { site } from '@/lib/content/site';

/**
 * Copy owned by this deployment's own pages, in the source language.
 *
 * Distinct from the SDK catalogue, which covers the product surfaces the SDK
 * ships (the wizard, the dashboard, the payer pages). Anything in here is copy
 * a different tenant would write differently, so it stays on our side of the
 * line rather than being inherited by everyone who installs the SDK.
 *
 * Keys are namespaced by page. Add a namespace when you add a page; the Spanish
 * file is typed against this one, so a key added here without a translation is
 * a compile error rather than a string that quietly renders in English.
 *
 * `{brand}` and friends are filled by interpolate() at call time — never
 * concatenate around a translated string, because word order is not the same in
 * every language.
 */

export const pagesEn = {
  // /integrate — the developer integration guide. Code samples, field names and
  // identifiers stay in the page and are never translated; `{name}` placeholders
  // here stand for inline code or links, so a sentence stays whole and each
  // language puts them where its own word order wants them.
  'integrate.seo.title':
    'Integration Guide — Add Stablecoin Checkout to Your Website | {siteName}',
  'integrate.seo.description':
    'Add protected stablecoin payments to your website in minutes. No backend required. 1% fee, payment protection, webhook support.',
  'integrate.seo.keywords':
    'integrate crypto payments, USDC checkout widget, stablecoin payment integration, escrow checkout, accept crypto payments website',

  'integrate.copy': 'Copy',
  'integrate.copied': 'Copied to clipboard',
  'integrate.yes': 'Yes',
  'integrate.no': 'No',
  'integrate.apiReference': 'API reference',
  'integrate.col.option': 'Option',
  'integrate.col.parameter': 'Parameter',
  'integrate.col.field': 'Field',
  'integrate.col.type': 'Type',
  'integrate.col.required': 'Required',
  'integrate.col.default': 'Default',
  'integrate.col.description': 'Description',
  'integrate.col.meaning': 'Meaning',

  'integrate.hero.ariaLabel': 'Hero',
  'integrate.hero.eyebrow': 'Integration Guide',
  'integrate.hero.title': 'Add stablecoin checkout to your website.',
  'integrate.hero.subtitle':
    'Include one script, configure your wallet, and start accepting payments. The button needs no backend; before you fulfil an order, check the payment from your server.',
  'integrate.hero.setup': '3-step setup',
  'integrate.hero.noBackend':
    'Button needs no backend',
  'integrate.hero.webhooks': 'Webhook support',
  'integrate.hero.liveDemo': 'Live demo',

  'integrate.quick.eyebrow': 'Quick start',
  'integrate.quick.title': 'Three steps to accepting payments.',
  'integrate.quick.subtitle':
    'The button needs no backend: add the script, configure your wallet, and create payment buttons. Fulfil orders only after your server has checked the payment at /api/results.',
  'integrate.quick.step1.title': 'Include the script',
  'integrate.quick.step1.body': 'Add this line just before the closing {tag} tag.',
  'integrate.quick.step2.title': 'Initialize with your wallet',
  'integrate.quick.step2.body': 'Configure the checkout with your merchant wallet address.',
  'integrate.quick.step3.title': 'Add payment buttons',
  'integrate.quick.step3.body': 'Create buttons that open the checkout.',

  'integrate.modes.eyebrow': 'Display modes',
  'integrate.modes.title': 'Choose how checkout appears.',
  'integrate.modes.tab.popup': 'Popup Window',
  'integrate.modes.tab.redirect': 'Full Redirect',
  'integrate.modes.popup.title': 'Popup window',
  'integrate.modes.popup.body':
    'Opens in a centered popup. Best for minimal disruption to the shopping experience.',
  'integrate.modes.redirect.title': 'Full redirect',
  'integrate.modes.redirect.body':
    'Redirects to checkout page. Best for mobile devices and single-product flows.',

  'integrate.examples.eyebrow': 'Examples',
  'integrate.examples.title': 'Common integration patterns.',
  'integrate.examples.tab.basic': 'Basic Payment',
  'integrate.examples.tab.extended': 'Extended Protection',
  'integrate.examples.tab.custom': 'Custom Amount',
  'integrate.examples.tab.usdt': 'USDT Payment',
  'integrate.examples.basic.title': 'Basic product payment',
  'integrate.examples.basic.body': 'Simple checkout for a single product with order tracking.',
  'integrate.examples.extended.title': 'Extended buyer protection',
  'integrate.examples.extended.body':
    'Set a longer protection period for services or high-value items.',
  'integrate.examples.custom.title': 'Custom amount (donations, tips)',
  'integrate.examples.custom.body': 'Let the user enter their own amount before checkout.',
  'integrate.examples.usdt.title': 'Accept USDT instead of USDC',
  'integrate.examples.usdt.body': 'Override the default token on a per-payment basis.',

  'integrate.reference.ariaLabel': 'Configuration reference',
  'integrate.reference.eyebrow': 'Reference',
  'integrate.reference.title': 'Configuration options.',
  'integrate.init.sellerAddress': 'Your wallet address to receive payments',
  'integrate.init.baseUrl':
    'The site the checkout opens on: https://stabledrop.me, or a white-label partner\'s own site. The script will not start without it.',
  'integrate.init.brand':
    "A white-label partner's brand id: the checkout shows its branding and payments are attributed to it",
  'integrate.init.webhookUrl':
    'Where our server POSTs payment_funded when a payment is funded, for every open() that does not give its own webhookUrl. This page also POSTs a browser-side copy there while the buyer is on it; that copy has no event and is not the one to fulfil on',
  'integrate.init.webhookSecret':
    'Optional HMAC secret that signs that browser POST. Set in the browser, so confirm against /api/results before fulfilling',
  'integrate.init.tokenSymbol': "'USDC' or 'USDT'",
  'integrate.init.expiryDays':
    'Days from now to the payout date, when the seller is paid if there is no dispute',
  'integrate.init.mode': "'popup' or 'redirect'",
  'integrate.init.onSuccess':
    'Called once the payment is verified (see Callbacks)',
  'integrate.init.onError':
    'Called with a message when the payment fails',
  'integrate.init.onCancel':
    'Called with nothing when the buyer cancels',
  'integrate.callbacks.title':
    'Callbacks',
  'integrate.callbacks.onSuccess':
    'The payment, after the script has looked it up and checked it against what you asked for. It carries these fields; your own order id is not among them, so keep it in your page.',
  'integrate.callbacks.onError':
    'A message saying what went wrong, as a string. The checkout stays open, so the buyer can try again.',
  'integrate.callbacks.onCancel':
    'No argument. The buyer closed the checkout without paying.',
  'integrate.callbacks.redirect':
    'In redirect mode none of these is called: the buyer leaves your page, and after paying or cancelling is sent back to the page they came from. Learn the result from your webhook or by asking {results}.',
  'integrate.open.amount': "Payment amount (e.g., '50.00')",
  'integrate.open.description': 'Payment description (max 160 chars)',
  'integrate.open.orderId':
    'Your order reference: up to 64 letters, digits and . _ : # / -. Sent back in the webhook',
  'integrate.open.email': 'Customer email address',
  'integrate.open.tokenSymbol': 'Override default token for this payment',
  'integrate.open.expiryDays': 'Override default expiry',
  'integrate.open.webhookUrl':
    'Where our server POSTs payment_funded when this payment is funded, even if the buyer closed the page (https)',
  'integrate.open.metadata': 'Custom metadata to include',

  'integrate.server.ariaLabel': 'Server-side payments',
  'integrate.server.eyebrow': 'Server-side',
  'integrate.server.title': 'No script: prepare, fund, settle.',
  'integrate.server.intro':
    'With a backend you can skip the checkout script. Call {prepare} with the terms; it answers with where the money goes, how to fund it, a link that opens the payment for your customer, and the exact request that creates the protected payment once paid. Send your free access code with it (get yours at /myAPIAccessCode, it takes a minute).',
  'integrate.server.step1.title': 'Prepare the payment',
  'integrate.server.step1.body':
    "Amounts are in the token's base units (1 USDC = 1000000). The seller and buyer may be wallets or email addresses; the buyer is who can dispute.",
  'integrate.server.step1.response':
    'The answer, trimmed:',
  'integrate.server.step2.title': 'Get paid',
  'integrate.server.step2.body':
    'Send your customer {payLink} (or a QR of it): it opens this exact payment, and they pay by wallet, card or transfer. Or fund {escrowAddress} yourself using {fundByTransfer}.',
  'integrate.server.step3.title': 'Settle',
  'integrate.server.step3.body':
    "Once the money has arrived, send the request in the answer's {settle} block, unchanged: {settleRequest}. It creates the protected payment and returns a signed receipt. Sent too early, it says what the address holds and spends nothing; if you never send it, a funded payment is still activated within about 30 minutes.",
  'integrate.server.step3.reference': 'Every field is described in the {link}.',
  'integrate.server.step3.response':
    'It answers with {receipt}, the signed AP2 receipt as a compact JWT, and {claims}, the same claims decoded. Verify the JWT against the key at {jwks}, taken from the receipt\'s own iss. The payment block of the claims holds:',
  'integrate.receipt.state':
    'The payment\'s state when the receipt was issued',
  'integrate.receipt.escrow_account':
    'The payment contract\'s address',
  'integrate.receipt.token_amount':
    'What the seller will receive, in token base units',
  'integrate.receipt.creator_fee':
    'The fee, in token base units. token_amount plus creator_fee is the amount paid',
  'integrate.receipt.nominal_buyer_account':
    'The buyer: who may dispute and receives a refund',
  'integrate.receipt.seller_account':
    'The seller: who is paid',
  'integrate.receipt.dispute_window_closes_at':
    'The payout date (expiry_timestamp), in Unix seconds. In delivery mode, the backstop',
  'integrate.receipt.delivery_dispute_window_seconds':
    'Delivery mode only: seconds the buyer has to dispute after the seller marks the payment as delivered',
  'integrate.receipt.status_url':
    'Where the payment\'s current state can be read',
  'integrate.receipt.contract_id':
    'The id to send status_url as contractid',
  'integrate.receipt.manage_url':
    'Where a person goes to act on the payment',

  'integrate.webhook.ariaLabel': 'Webhook integration',
  'integrate.webhook.eyebrow': 'Backend integration',
  'integrate.webhook.title': 'Webhook-based order fulfillment.',
  'integrate.webhook.intro':
    'Get told when a payment is funded, then confirm it yourself. Our server sends the webhook; {results} is the source of truth, and it is a public endpoint you can query from your server with no key and no setup.',
  'integrate.webhook.step1.title': 'Configure SDK with webhook',
  'integrate.webhook.step1.body':
    'Pass webhookUrl and orderId to open(). They are stored on the payment, and our server POSTs to the URL when the payment is funded, even if the buyer has closed the page, and retries a delivery that fails. The webhook only tells you to look. You must have a process that checks the wallet paid, the amount, the state and the payout date before any order goes out; step 2 shows one. A webhookUrl given to init() is used for every open() that does not give its own. The page also POSTs a copy of the payment to that URL from the buyer\'s browser while they are on it; that copy has no event field: acknowledge it and do not fulfil on it.',
  'integrate.webhook.step2.title': 'Confirm it, then fulfil',
  'integrate.webhook.step2.body':
    'Ask {results} what really happened before you ship anything. It reads the same record the checkout polls, so it settles the amount, the currency and who was paid — and a request that never arrives changes nothing. Everything the checkout was opened with passed through the buyer\'s browser, so check all four: the wallet paid is yours, the amount is the order\'s, the state is a funded one, and the payout date is no later than the one you asked for.',
  'integrate.webhook.step3.title': 'Check a payment yourself',
  'integrate.webhook.step3.body':
    'The same query, on its own. Public, unauthenticated, no key to request — give it a {contractid} and it tells you what was paid and to whom. Useful for reconciliation, for support, and for replaying anything a webhook missed.',
  'integrate.webhook.step3.openapi':
    'The full request and response schema is published as an OpenAPI document: {link}. Point your OpenAPI tooling at it to generate a client.',
  'integrate.webhook.step3.response': 'Response:',
  'integrate.webhook.payloadTitle': 'Webhook payload',
  'integrate.webhook.payloadBody':
    'What our server POSTs when the payment is funded. {orderId} is yours, as a string. {transactionHash} is null when it is not known. {check} says where to look the payment up: do that before fulfilling the order. Send {recordId} to /api/results as {contractid}; {contractId} is an on-chain identifier, not what /api/results takes.',

  'integrate.results.queryTitle': 'Query fields',
  'integrate.results.query.contractid': 'Exact match on the contract id the checkout returns',
  'integrate.results.query.chainAddress': 'Exact match on the payment address',
  'integrate.results.query.chainAddresses':
    'The batch form. OR within the list, so one round trip fills in a whole page of contracts instead of one call each. Case-insensitive, because addresses read from event logs are lower case while records may be checksummed',
  'integrate.results.query.sellerWalletId':
    'Matches seller OR buyer, case-insensitively — this is how you list everything paid to your wallet',
  'integrate.results.queryNote':
    'All optional, but at least one is required — an empty body returns 400. Multiple fields combine with AND.',
  'integrate.results.responseTitle': 'Response fields',
  'integrate.results.response.contractid': 'The contract id',
  'integrate.results.response.chainAddress':
    'The payment address. Assigned when the buyer opens the payment page, so its presence says nothing about whether they paid — read state for that',
  'integrate.results.response.sellerWalletId': 'Who gets paid. Compare against your own wallet',
  'integrate.results.response.amount':
    'In the units of currency below, so divide by 1,000,000 for a micro currency',
  'integrate.results.response.description': 'What the payment was for',
  'integrate.results.response.currency':
    'e.g. microUSDC. There is no separate currencySymbol field',
  'integrate.results.response.state':
    'Whether the money arrived. ACTIVE, DISPUTED, RESOLVED, CLAIMED and COMPLETED all mean it did; treat anything else as not yet paid, including states you do not recognise',
  'integrate.results.response.chainId': 'e.g. 8453 for Base',
  'integrate.results.response.createdate': 'Unix seconds when the record was made',
  'integrate.results.response.maturity':
    'Unix seconds when the cashflow unlocks. Distinct from createdate',
  'integrate.results.note':
    "{countZero} means no such payment — treat it as unpaid, never as an error. You can also query by {chainAddress}, or by {sellerWalletId} to list everything paid to your wallet. Amounts in a {micro}-prefixed currency are in millionths, so divide by 1,000,000. {state} is the payment's lifecycle, not a pass/fail — a completed payment reads {claimed}, so check for the failure states rather than for one success value.",

  'integrate.verified.ariaLabel': 'Verified data',
  'integrate.verified.eyebrow': 'Verification',
  'integrate.verified.title': 'What verified data means.',
  'integrate.verified.verified': 'Backend confirmed payment exists in blockchain',
  'integrate.verified.state': 'Funds are locked in the payment contract',
  'integrate.verified.seller': 'Matches your wallet (verified by SDK)',
  'integrate.verified.amount': 'Matches expected amount (verified by SDK)',
  'integrate.verified.chainAddress': 'Blockchain contract address (permanent record)',
  'integrate.verified.note':
    'These checks run in the buyer\'s browser, so they are enough to show a thank-you page and no more. Before you fulfil the order, confirm the same four things on your server: wallet, amount, state and payout date.',

  'integrate.platform.ariaLabel': 'Features and security',
  'integrate.platform.eyebrow': 'Platform',
  'integrate.platform.title': 'Built-in protection for every transaction.',
  'integrate.platform.buyer.label': 'Buyer protection',
  'integrate.platform.buyer.1': 'Funds held in a payment smart contract',
  'integrate.platform.buyer.2': 'Time-delayed release (default 7 days)',
  'integrate.platform.buyer.3': 'Dispute mechanism',
  'integrate.platform.buyer.4':
    'Independent Third Voter: a disputed payment moves when two of the buyer, the seller and the Third Voter agree',
  'integrate.platform.gas.label': 'No gas fees',
  'integrate.platform.gas.1': 'Platform covers all blockchain fees',
  'integrate.platform.gas.2': 'Users pay 1% platform fee',
  'integrate.platform.gas.3': 'Minimum payment: $1.001',
  'integrate.platform.gas.4': 'Fee included in payment amount',
  'integrate.platform.security.label': 'Client-side security',
  'integrate.platform.security.1': 'Users sign with own wallet',
  'integrate.platform.security.2': 'No custody of user funds',
  'integrate.platform.security.3': 'HTTPS required',
  'integrate.platform.security.4': 'Open-source smart contracts',
  'integrate.platform.tokens.label': 'Multi-token support',
  'integrate.platform.tokens.1': 'USDC (default)',
  'integrate.platform.tokens.2': 'USDT (optional)',
  'integrate.platform.tokens.3': 'Base network (Ethereum L2)',
  'integrate.platform.tokens.4': 'Low transaction costs',

  'integrate.flow.ariaLabel': 'Customer experience',
  'integrate.flow.eyebrow': 'End-to-end flow',
  'integrate.flow.1.title': 'Customer clicks pay',
  'integrate.flow.1.desc': 'Opens checkout popup or redirect.',
  'integrate.flow.2.title': 'Wallet connects & pays',
  'integrate.flow.2.desc': 'Customer signs the transaction.',
  'integrate.flow.3.title': 'SDK verifies on-chain',
  'integrate.flow.3.desc': 'Automatic blockchain verification.',
  'integrate.flow.4.title':
    'Webhook sent to your backend',
  'integrate.flow.4.desc':
    'Our server tells yours the payment is funded.',
  'integrate.flow.5.title': 'Order fulfilled',
  'integrate.flow.5.desc': 'Ship goods, deliver product, send receipt.',

  'integrate.faq.eyebrow': 'FAQ',
  'integrate.faq.title': 'Frequently asked questions.',
  'integrate.faq.tokens.q': 'What tokens are supported?',
  'integrate.faq.tokens.a': 'Currently {currencies} on the Base network (Ethereum Layer 2).',
  'integrate.faq.fees.q': 'What are the fees?',
  'integrate.faq.fees.a':
    '1% platform fee per transaction. No setup costs, no monthly fees. Minimum payment is $1.001. Gas fees are covered by the platform.',
  'integrate.faq.payout.q': 'How long until I receive funds?',
  'integrate.faq.payout.a':
    'Funds are automatically released after the expiry period (default 7 days) unless the buyer raises a dispute. You can customize the expiry period per payment.',
  'integrate.faq.refunds.q': 'Can buyers get refunds?',
  'integrate.faq.refunds.a':
    'Buyers can raise a dispute within the protection period. Our admin team reviews disputes and can release funds to either party based on the evidence.',
  'integrate.faq.wallet.q': 'Do I need a crypto wallet?',
  'integrate.faq.wallet.a':
    'Yes, you need a wallet address to receive payments. We recommend MetaMask, Coinbase Wallet, or any Web3-compatible wallet. Buyers can use email + social login (we create embedded wallets for them).',
  'integrate.faq.secure.q': 'Is this secure?',
  'integrate.faq.secure.a':
    'Yes. Payments are secured by immutable smart contracts on the Base blockchain. Users sign transactions with their own wallets. All transactions are auditable on-chain. HTTPS is required for all integrations.',
  'integrate.faq.chargebacks.q': 'What about chargebacks?',
  'integrate.faq.chargebacks.a':
    'Cryptocurrency transactions are irreversible — there are no chargebacks like with credit cards. Protected payments give buyers protection through the dispute mechanism during the protection period.',

  'integrate.cta.ariaLabel': 'Get started',
  'integrate.cta.title': 'Ready to integrate?',
  'integrate.cta.body': 'Try the interactive demo or start integrating directly into your site.',
  'integrate.cta.demo': 'View Live Demo',
  'integrate.cta.merchant': 'Merchant Overview',
  'integrate.footer.howItWorks': 'How it works',
  'integrate.footer.faq': 'FAQ',
  'integrate.footer.shopify': 'Shopify integration',
  'integrate.footer.whiteLabel': 'White-label partners',
  'integrate.footer.source': 'Source code',

  // /api-keys — merchant API keys for their own backend.
  'apiKeys.title': 'API keys',
  'apiKeys.intro':
    'Let your own server create payment links, for example to send to customers on WhatsApp. Keep keys secret: anyone holding one can create payment requests in your name.',
  'apiKeys.notAccessCode':
    'An API key is not an access code. To connect an AI assistant to the MCP server, or let another app act for you, {link} instead.',
  'apiKeys.notAccessCode.link': 'get a free access code',
  'apiKeys.signIn.eyebrow': 'API keys',
  'apiKeys.signIn.title': 'Sign in to manage your API keys.',
  'apiKeys.signIn.body': 'An API key lets your own server create payment links for your customers.',
  'apiKeys.wallet.title': 'Where your payments go',
  'apiKeys.wallet.body': 'Payments requested with these keys are paid into this wallet once they are released.',
  'apiKeys.wallet.copy': 'Copy address',
  'apiKeys.wallet.link': 'Go to your wallet to see your balance and withdraw your tokens',
  'apiKeys.wallet.none': 'Your account has no wallet yet. Finish setting up your account before creating a key.',
  'apiKeys.new.title': 'New key: {label}',
  'apiKeys.new.warning': "Copy this key now. You won't be able to see it again.",
  'apiKeys.new.copy': 'Copy key',
  'apiKeys.new.dismiss': "I've copied it, hide the key",
  'apiKeys.create.title': 'Create a key',
  'apiKeys.create.labelAria': 'Key label',
  'apiKeys.create.placeholder': 'e.g. WhatsApp bot',
  'apiKeys.create.help': 'A name to tell your keys apart. Up to 60 characters.',
  'apiKeys.create.submit': 'Create key',
  'apiKeys.create.brand': 'Payment links made with this key will carry the {brand} branding.',
  'apiKeys.create.submitting': 'Creating…',
  'apiKeys.list.title': 'Your keys',
  'apiKeys.list.empty': 'You have no API keys yet.',
  'apiKeys.list.retry': 'Try again',
  'apiKeys.list.meta': 'Created {created} · Last used {lastUsed}',
  'apiKeys.list.never': 'never',
  'apiKeys.list.brand': 'Payment links made with this key carry the {brand} branding',
  'apiKeys.revoke.button': 'Revoke',
  'apiKeys.revoke.confirm': 'Revoke this key?',
  'apiKeys.revoke.yes': 'Yes, revoke',
  'apiKeys.revoke.busy': 'Revoking…',
  'apiKeys.revoke.cancel': 'Cancel',
  'apiKeys.using.title': 'Using your key',
  'apiKeys.using.body':
    'Send your customer the {payLink} from the response. {amount} is in USDC base units (20000000 = 20 USDC), and {expiry} is when the dispute window closes (0 = instant).',
  'apiKeys.using.exampleDescription': 'Order #123',
  'apiKeys.using.withNewKey':
    'This example contains your new key, so you can run it as it is. Keep it to yourself: it stops showing once you hide the key.',
  'apiKeys.using.withEnvKey':
    'Set {variable} to your key on your server, then run this as it is. Create a key above if you don’t have one.',
  'apiKeys.using.reference': 'Full API reference',
  'apiKeys.copy': 'Copy',
  'apiKeys.copied': 'Copied',
  'apiKeys.error.session': 'Your session has expired. Sign in again to manage your API keys.',
  'apiKeys.error.limit': 'You already have 10 keys. Revoke one first.',
  'apiKeys.error.noWallet':
    'Finish setting up your account first: your account needs a wallet before it can have API keys.',
  'apiKeys.error.gone': 'That key no longer exists. It may already have been revoked.',
  'apiKeys.error.create': 'Could not create the key',
  'apiKeys.error.load': 'Could not load your API keys',
  'apiKeys.error.revoke': 'Could not revoke the key',
  // /myAPIAccessCode — the free access code for the payment API and MCP server. ⚠️ Read by people
  // who are not developers too (an AI assistant sends them here), so it is a free access code, not
  // an "API key", and every step says what to do rather than what went wrong.
  'accessCode.title': 'Your free access code',
  'accessCode.intro':
    "Your access code lets your own apps and AI assistants use Stabledrop for you. It's free, it lasts 90 days, and it shows you've agreed to our terms.",
  'accessCode.notApiKey':
    'This is not an API key. To have your own server create payment links that pay you, make {link} instead.',
  'accessCode.notApiKey.link': 'an API key',
  'accessCode.signIn.eyebrow': 'Free access code',
  'accessCode.signIn.title': 'Get your free access code',
  'accessCode.signIn.body': "Sign in and it's yours. It's free and takes a minute.",
  'accessCode.current.title': 'Your code',
  'accessCode.current.meta': 'Starts {prefix}… · Works until {expires}',
  'accessCode.current.none': "You don't have a code yet.",
  'accessCode.get.first': 'Get my access code',
  'accessCode.get.again': 'Get a new code',
  'accessCode.get.replaces': 'Getting a new code stops your current one working.',
  'accessCode.get.busy': 'Getting your code…',
  'accessCode.new.title': 'Here is your access code',
  'accessCode.new.warning': 'Copy it now: for your security, we only show it once.',
  'accessCode.new.copy': 'Copy code',
  'accessCode.new.dismiss': "I've copied it",
  'accessCode.use.title': 'Using your code',
  'accessCode.use.assistant': 'In an AI assistant',
  'accessCode.use.assistantBody': 'Add Stabledrop to your assistant with your code. In Claude Code, run this:',
  'accessCode.use.assistantOther': 'In other assistants, add the address {url} with the header {header}.',
  'accessCode.use.connector': 'In Claude.ai or ChatGPT, add a custom connector with this address: {url}',
  'accessCode.use.app': 'In your own app',
  'accessCode.use.appBody': 'Send your code with every call as the header {header}.',
  'accessCode.use.guide': 'Step-by-step guide',
  'accessCode.stop.button': 'Stop this code working',
  'accessCode.stop.confirm': 'Stop your code working?',
  'accessCode.stop.yes': 'Yes, stop it',
  'accessCode.stop.busy': 'Stopping…',
  'accessCode.stop.cancel': 'Cancel',
  'accessCode.error.terms': 'Our terms have been updated. Sign out, sign in again to see them, then get your code.',
  'accessCode.error.noWallet': 'Finish setting up your account first: it needs a wallet before it can have a code.',
  'accessCode.error.get': 'We could not get your code just now. Please try again.',
  'accessCode.error.load': 'We could not load your code just now.',
  'accessCode.error.stop': 'We could not stop your code just now. Please try again.',
  'accessCode.retry': 'Try again',
  // Added 2026-10-28: copy that was hard-coded on the white-label pages (reserves).
  'reserves.actionFailed': 'That did not go through.',
  'reserves.loadError': 'Couldn\'t check whether any reserve is owed to you on payments you sold. This does not affect the money — try again shortly.',
  'reserves.title': 'Reserves on payments you sold',
  'reserves.readyOne': '1 reserve is ready to collect. They return to you automatically — opening this only lets you take them sooner.',
  'reserves.readyMany': '{count} reserves are ready to collect. They return to you automatically — opening this only lets you take them sooner.',
  'reserves.heldIntro': 'When you sold these payments early, part of the price was held back until the customer\'s contract completed. That money comes back to you.',
  'reserves.headline.returned': '{amount} returned to you',
  'reserves.headline.dueBack': '{amount} due back to you',
  'reserves.headline.held': '{amount} held back',
  'reserves.paymentYouSold': 'Payment you sold',
  'reserves.contractIdentifier': 'contract {address}',
  'reserves.unknownContract': 'unknown',
  'reserves.viewDetails': 'View details',
  'reserves.returnMyReserve': 'Return my reserve',
  'reserves.collectResolved': 'This contract was disputed and resolved. The customer\'s award came out of the reserve first, so {due} of the {held} comes back to you. Nobody returns it automatically — press the button. It costs you nothing and needs no signature.',
  'reserves.collectSettled': 'The contract completed without a dispute, so the whole reserve comes back to you. Nobody returns it automatically — press the button. It costs you nothing and needs no signature.',
  'reserves.state.liveWithDate': 'The contract is still running, and completes {date}. You get the full {held} back unless the customer disputes before then.',
  'reserves.state.live': 'The contract is still running. You get the full {held} back unless the customer disputes before then.',
  'reserves.state.disputed': 'This contract is under dispute. Anything awarded to the customer comes out of this reserve first, so how much returns to you is not known until it resolves — up to {held}.',
  'reserves.state.settled': 'The contract completed without a dispute. The full {held} is yours to collect.',
  'reserves.state.resolvedWithPct': 'Disputed and resolved — {pct}% of the payment went to the customer. That came out of the {held} reserve first, leaving {due} for you.',
  'reserves.state.resolved': 'Disputed and resolved. That came out of the {held} reserve first, leaving {due} for you.',
  'reserves.state.released': 'Settled and paid out. Nothing further to do.',
  'reserves.state.unknown': '{held} is held against this contract. Its current state could not be read, so what comes back to you is not known right now.',
  'reserves.details.title': 'Reserve details',
  'reserves.details.heading': 'Reserve on a payment you sold',
  'reserves.details.caption.returned': 'returned to you',
  'reserves.details.caption.dueBack': 'due back to you',
  'reserves.details.caption.held': 'held back — outcome not yet known',
  'reserves.details.contract': 'Contract {hash}',
  'reserves.details.nowHeldBy': 'Now held by {hash}',
  'reserves.details.theReserve': 'The reserve',
  'reserves.details.heldWhenSold': 'Held back when you sold',
  'reserves.details.heldWhenSoldNote': 'Part of the price, kept until the customer\'s contract finished.',
  'reserves.details.customerAward': 'Customer\'s award',
  'reserves.details.customerAwardWithPct': 'Customer\'s award ({pct}%)',
  'reserves.details.customerAwardNote': 'A dispute went the customer\'s way. Their award comes out of this reserve before anything returns to you.',
  'reserves.details.returnedToYou': 'Returned to you',
  'reserves.details.comesBackToYou': 'Comes back to you',
  'reserves.details.noFigureDisputed': 'How much comes back depends on how the dispute resolves, so there is no figure yet.',
  'reserves.details.noFigureUnknown': 'This contract could not be read just now, so what comes back is not known.',
  'reserves.details.theContract': 'The contract',
  'reserves.details.completes': 'Completes',
  'reserves.details.notKnown': 'Not known',
  'reserves.details.state.live': 'Still running. You get the full amount back unless the customer disputes before it completes — an award to them would come out of this reserve first, so the figure beside it is what returns if nothing further happens.',
  'reserves.details.state.disputed': 'Under dispute. Anything awarded to the customer comes out of this reserve first, so how much returns to you is not settled until it resolves.',
  'reserves.details.state.settled': 'Completed with no dispute, so the whole reserve is yours to collect.',
  'reserves.details.state.resolved': 'Disputed and resolved. The award came out of the reserve first, and what was left is yours to collect.',
  'reserves.details.state.released': 'Settled and paid out. Nothing further to do.',
  'reserves.details.state.unknown': 'The contract\'s state could not be read. That does not affect the money — it only means this page cannot say where things stand right now.',
  'reserves.details.autoTitle': 'You do not have to watch for this',
  'reserves.details.autoBody': 'Once the contract completes, the reserve is returned to you automatically — within about half an hour. The button below only saves you that wait.',
  'reserves.details.close': 'Close',
  'reserves.details.returnNow': 'Return my reserve now',

  // Added 2026-10-28: copy that was hard-coded on the white-label pages (create-chrome).
  'nav.signedIn': 'Signed in',
  // The way to the same page in the other language (components/i18n/LanguageSwitch). Each
  // language is named in itself, and the offer of Spanish is made in Spanish on an English page,
  // so these four read the same in both catalogues ON PURPOSE.
  'language.spanish': 'Español',
  'language.english': 'English',
  'language.availableInSpanish': 'Esta página está disponible en español.',
  'language.viewInSpanish': 'Ver en español',
  'nav.connected': 'Connected',
  'nav.darkMode': 'Dark mode',
  'nav.switchWallet': 'Switch wallet',
  'nav.logout': 'Logout',
  'nav.primaryAria': 'Primary',
  'nav.goBack': 'Go back',
  'nav.accountMenu': 'Account menu',
  'nav.apiKeys': 'API keys',
  'nav.requestPayment': 'Request payment',
  'nav.pay': 'Pay',
  'nav.try': 'Try {brand}',
  'try.send': 'Send',
  'try.receive': 'Receive',
  'try.checkout': 'Checkout',
  'try.dashboard': 'Dashboard',
  'try.liquidity': 'Liquidity',
  'try.b2b': 'B2B',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.versionAria': 'Version',
  'nav.client': 'Client',
  'nav.unknownVersion': 'unknown',
  // The app footer's words are site/footer.json in conduit-ucpi/site-content (lib/content/site.ts).
  'footer.copyright': site.footer.app.en.copyright,
  'footer.genericChain': site.footer.app.en.genericChain,
  'footer.terms': site.footer.app.en.terms,
  'footer.privacy': site.footer.app.en.privacy,
  'footer.cookieSettings': site.footer.app.en.cookieSettings,
  'footer.contact': site.footer.app.en.contact,

  // The landing pages' template (components/landing-pages): its own words, not a page's.
  'landing.breadcrumb': 'Breadcrumb',
  'landing.questions': 'Questions people ask',
  'landing.readNext': 'Read next',
  // The language these words are in: what usePageLocale (./index.ts) answers.
  'site.locale': 'en',
  // The homepage's own parts (components/landing-test): the words a page gets from
  // conduit-ucpi/site-content are not here.
  'home.announcement': 'New: let Claude or ChatGPT pay for you, with a human veto',
  'home.proof.flatFee': '1% flat fee',
  'home.proof.noVetting': 'No vetting',
  'home.proof.checkout': 'Put a checkout on your site in 10 minutes',
  'home.whyAria': 'Why it is different',
  'home.pricingAria': 'Pricing and getting started',
  'home.audiencesAria': 'Who it is for',
  'home.videoSubject': 'the checkout',
  'video.badge': 'Video',
  'video.walkthrough': 'the walkthrough',
  'video.title': 'Video of {subject}',
  'video.play': 'Play the video of {subject}',
  'timeline.title': 'A protected payment, live',
  'timeline.playing': 'playing',
  'timeline.paused': 'paused',
  'timeline.stagesAria': 'Protected payment stages',
  'timeline.create': 'Create',
  'timeline.fund': 'Fund',
  'timeline.release': 'Release',
  'timeline.seller': 'Seller',
  'timeline.buyer': 'Buyer',
  'timeline.contract': 'Contract',
  'timeline.createLine': 'Sets $1,200 and a payout date 14 days out.',
  'timeline.fundLine': 'Pays into the contract. Neither side can touch it.',
  'timeline.releaseLine': 'Payout date arrives. $1,188 lands with the seller.',
  'timeline.balance': 'Contract balance',
  'timeline.locked': '$1,200.00 locked',
  'timeline.sellerWallet': 'Seller wallet',
  'timeline.note': 'The buyer can dispute before release date and freeze the funds. After that, nothing can.',
  // The signed-in links in the header (components/layout/siteNavLinks accountLinks).
  'account.dashboard': 'Dashboard',
  'account.disputes': 'Disputes',
  'account.wallet': 'Wallet',
  'account.offers': 'Get paid early',
  'account.apiKeys': 'API keys',
  'account.accessCode': 'Access code',
  'account.verifyEmail': 'Verify email',
  'account.admin': 'Admin panel',

  // The feedback button on every page.
  'feedback.button': 'Feedback',
  'feedback.title': 'Send us feedback',
  'feedback.intro': 'Questions, problems or ideas: tell us and we will reply by email.',
  'feedback.email': 'Your email',
  'feedback.emailError': 'Enter your email address, so we can reply.',
  'feedback.message': 'Message',
  'feedback.messageError': 'Write a message.',
  'feedback.messageTooLong': 'Keep it under {max} characters.',
  'feedback.record': 'Show us with a screen recording',
  'feedback.bookDemo': 'Book a demo or a call with us',
  'feedback.context': 'We include the page you are on and, if you are signed in, your account wallet and email.',
  'feedback.send': 'Send',
  'feedback.sending': 'Sending…',
  'feedback.cancel': 'Cancel',
  'feedback.sent': 'Thanks: your message is on its way. We will reply to {email}.',
  'feedback.close': 'Close',
  'feedback.failed': 'Your message could not be sent. Try again in a minute.',

  // "Request a call back": on the pay and create screens only. There is no phone line, so it
  // promises only a call back, never that anyone is on a line.
  'callback.button': 'Call me back',
  'callback.title': 'Request a call back',
  'callback.intro': "Leave your number and we'll call you back as soon as we can.",
  'callback.phone': 'Your phone number',
  'callback.phoneError': 'Enter your phone number, with the country code.',
  'callback.message': 'What do you need help with? (optional)',
  'callback.send': 'Request a call back',
  'callback.sent': "Thanks. We'll call you back on {phone} as soon as we can. If we can't reach you, we'll email {email}.",

  // "Report a problem": a screen recording of what the person is seeing, on every page.
  'report.title': 'Report a problem',
  'report.desktopIntro': 'Show us what is going wrong. Press Start recording, choose Entire screen when your browser asks (so that other tabs and pop-ups are recorded too), then do what you were doing. Stop when you have shown the problem. Recording stops by itself after {limit}.',
  'report.warning': 'The recording shows everything on the screen you share. Do not show card numbers or passwords while it is running.',
  'report.tabOnly': 'Only this tab is being recorded. Other tabs and pop-ups will not appear. To include them, stop and start again, choosing Entire screen.',
  'report.start': 'Start recording',
  'report.stop': 'Stop recording',
  'report.recordingFor': 'Recording {elapsed} / {limit}',
  'report.hitLimit': 'Recording stopped at the {limit} limit.',
  'report.recorderRefused': 'We could not record your screen from this page. You can record it yourself and upload the file instead.',
  'report.phoneIntro': 'Record your screen with your phone, then come back here and upload the recording.',
  'report.windowIntro': 'Show us what is going wrong. Press Start recording and a small window opens: press Start recording there and choose Entire screen when your browser asks. Then come back to this page and do what you were doing. Stop when you have shown the problem. Recording stops by itself after {limit}.',
  'report.windowWaiting': 'Press Start recording in the small window that opened.',
  'report.recorderTitle': 'Record your screen',
  'report.recorderIntro': 'Press Start recording and choose Entire screen when your browser asks. Then go back to the page with the problem and do what you were doing. You can stop from that page or from this window. Recording stops by itself after {limit}.',
  'report.recorderLive': 'Go back to the page with the problem now. Leave this window open.',
  'report.recorderRefusedHere': 'Your browser did not let us record. Press Start recording to try again, or close this window and upload a recording instead.',
  'report.recorderDone': 'Done. You can close this window.',
  'report.recorderOrphan': 'Open this window with the Feedback button on the page that has the problem.',
  'report.computerIntro': 'Record your screen with your computer, then come back here and upload the recording.',
  'report.computerSteps': 'Windows: press Windows + Shift + R (Snipping Tool). Mac: press Shift + Command + 5 and choose Record Entire Screen.',
  'report.computerReturn': 'Do what you were doing until the problem shows, stop the recording, then come back to this page and choose Upload recording.',
  'report.iosSteps': 'iPhone or iPad: open Control Centre and tap Screen Recording. If it is not there, add it under Settings > Control Centre.',
  'report.androidSteps': 'Android: open Quick Settings and tap Screen record.',
  'report.phoneReturn': 'Do what you were doing until the problem shows, stop the recording, then come back to this page and tap Upload recording.',
  'report.upload': 'Upload recording',
  'report.notVideo': 'That file is not a video. Choose the screen recording.',
  'report.tooLarge': 'That recording is over 500 MB. Record a shorter one.',
  'report.empty': 'That file is empty. Choose the screen recording.',
  'report.description': 'What were you trying to do?',
  'report.email': 'Your email',
  'report.emailError': 'Enter your email address, so we can reply.',
  'report.context': 'We include the page you are on, your browser and its recent errors and, if you are signed in, your account. We keep recordings for 90 days.',
  'report.send': 'Send',
  'report.sending': 'Sending…',
  'report.progress': '{percent}% uploaded. Keep this page open.',
  'report.discard': 'Discard',
  'report.cancel': 'Cancel',
  'report.back': 'Back',
  'report.sent': 'Thanks: we have your recording. We will reply to {email}.',
  'report.close': 'Close',
  'report.failed': 'Your recording could not be sent. Check your connection and try again.',

  // Legal pages (/terms-of-service, /privacy-policy, and their tabs on /plugin).
  'legal.termsTitle': 'Stabledrop Platform Terms',
  'legal.privacyTitle': 'Privacy Policy',
  'legal.lastUpdated': 'Last Updated:',
  'legal.version': 'Version:',
  'legal.translationNotice': 'This is a translation provided for convenience. The English version is the one that applies, and it prevails over this translation.',
  'legal.readEnglish': 'Read the English version',

  // /plugin — information for plugin users.
  'plugin.title': 'Plugin Information',
  'plugin.tabFaq': 'FAQ',
  'plugin.tabTerms': 'Terms & Conditions',
  'plugin.tabPrivacy': 'Privacy Policy',
  'plugin.tabDisputes': 'Dispute policy',
  'plugin.disputesEnglishOnly': 'The dispute policy is only available in English for now.',
  'theme.switchToDark': 'Switch to dark mode',
  'theme.switchToLight': 'Switch to light mode',
  'theme.dark': 'Dark',
  'theme.light': 'Light',

} as const;

export type PagesMessageKey = keyof typeof pagesEn;
