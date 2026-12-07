# Conduit Checkout - Website Integration Guide

Integrate secure stablecoin escrow payments into any website with just a few lines of JavaScript.

## 🚀 Quick Start

### 1. Include the Script

Add this to your website's HTML:

```html
<script src="https://app.instantescrow.nz/conduit-checkout.js"></script>
```

### 2. Initialize

Configure the checkout with your merchant wallet address:

```html
<script>
  ConduitCheckout.init({
    sellerAddress: '0xYourWalletAddress',
    baseUrl: 'https://app.instantescrow.nz',
    tokenSymbol: 'USDC', // 'USDC' or 'USDT' (default: 'USDC')
    expiryDays: 7, // Days until auto-release (default: 7)
    mode: 'popup', // or 'redirect'
    onSuccess: function(data) {
      console.log('Payment completed!', data);
      // Handle successful payment
    },
    onError: function(error) {
      console.log('Payment failed:', error);
      // Handle payment error
    },
    onCancel: function() {
      console.log('Payment cancelled');
      // Handle cancellation
    }
  });
</script>
```

### 3. Add Payment Buttons

```html
<button onclick="ConduitCheckout.open({
  amount: '50.00',
  description: 'Premium Plan - Monthly'
})">
  Pay $50 with USDC
</button>
```

## 🎨 Display Modes

### Popup Window (Recommended)
Opens checkout in a centered popup window. Best for minimal disruption.

```javascript
ConduitCheckout.init({
  mode: 'popup',
  // ... other options
});
```

### Full Page Redirect
Redirects to checkout page. Best for mobile or when popups are blocked.

```javascript
ConduitCheckout.init({
  mode: 'redirect',
  // ... other options
});
```

## ⚙️ Configuration Options

### `ConduitCheckout.init(options)`

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `sellerAddress` | string | **Yes** | - | Your wallet address to receive payments |
| `baseUrl` | string | **Yes** | - | Base URL of checkout page (e.g., `https://app.instantescrow.nz`) |
| `tokenSymbol` | string | No | `'USDC'` | Default token: `'USDC'` or `'USDT'` |
| `expiryDays` | number | No | `7` | Days until funds auto-release to seller |
| `mode` | string | No | `'popup'` | Display mode: `'popup'` or `'redirect'` |
| `onSuccess` | function | No | - | Callback when payment completes successfully |
| `onError` | function | No | - | Callback when payment fails |
| `onCancel` | function | No | - | Callback when user cancels payment |

### `ConduitCheckout.open(params)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `amount` | string/number | **Yes** | Payment amount (e.g., `'50.00'`) |
| `description` | string | **Yes** | Payment description (max 160 chars) |
| `orderId` | string | No | Your order reference: 1 to 64 characters of letters, digits and `. _ : # / -`. Sent back in the webhook |
| `email` | string | No | Customer email address |
| `tokenSymbol` | string | No | Override default token for this payment |
| `expiryDays` | number | No | Override default expiry for this payment |
| `expiryTimestamp` | number | No | Custom expiry Unix timestamp (overrides `expiryDays`) |
| `webhookUrl` | string | No | Where our server POSTs `payment_funded` when this payment is funded (`https`, at most 2048 characters). See [Webhook Integration](#-webhook-integration) |
| `metadata` | object | No | Custom metadata to include |

## 💡 Examples

### Basic Product Sale

```html
<button onclick="ConduitCheckout.open({
  amount: '29.99',
  description: 'Premium Widget - Blue',
  orderId: 'ORDER-12345'
})">
  Buy Now - $29.99
</button>
```

### Product with Custom Expiry

```html
<button onclick="ConduitCheckout.open({
  amount: '99.00',
  description: 'Professional Service Package',
  orderId: 'SERVICE-' + Date.now(),
  expiryDays: 30, // 30-day buyer protection
  email: 'customer@example.com'
})">
  Purchase - $99
</button>
```

### Custom Amount (Donations, Tips, etc.)

```html
<input type="number" id="amount" placeholder="Enter amount" min="1.001" step="0.01">
<button onclick="
  const amount = document.getElementById('amount').value;
  ConduitCheckout.open({
    amount: amount,
    description: 'Support our project',
    orderId: 'DONATION-' + Date.now()
  });
">
  Donate with USDC
</button>
```

### USDT Payment

```html
<button onclick="ConduitCheckout.open({
  amount: '500.00',
  description: 'Enterprise License',
  tokenSymbol: 'USDT',
  expiryDays: 14
})">
  Pay $500 with USDT
</button>
```

### With Webhook Integration

```html
<button onclick="ConduitCheckout.open({
  amount: '49.99',
  description: 'Order #1234',
  orderId: '1234',
  webhookUrl: 'https://yoursite.com/api/payment-webhook',
  metadata: { sku: 'WIDGET-001', quantity: 2 }
})">
  Complete Purchase
</button>
```

## 🔔 Webhook Integration

If you pass a `webhookUrl` to `ConduitCheckout.open()`, or to `ConduitCheckout.init()` for every payment that does not give its own, it is stored on the payment when the payment is prepared, and our server POSTs to it when the payment is funded. It is sent even if the buyer closed the checkout, and failed deliveries are retried. This is the webhook to rely on.

### Webhook Payload

```json
{
  "event": "payment_funded",
  "contract_hash": "0x…",
  "contract_id": "0x…",
  "record_id": "<id>",
  "order_id": "1234",
  "status": "funded",
  "transaction_hash": "0x…",
  "amount": 49.99,
  "timestamp": 1796680000,
  "check": {
    "url": "https://api.stabledrop.me/api/results",
    "method": "POST",
    "body": { "contractid": "<id>" }
  },
  "notice": "This is a prompt to check, not proof of payment. Look the payment up at check.url before fulfilling the order."
}
```

`order_id` is your `orderId`, as a string. `transaction_hash` is `null` when it is not known. `amount` is in whole tokens and `timestamp` in Unix seconds.

**The webhook is not proof of payment.** Anyone can POST to your endpoint. Look the payment up by `record_id` at `/api/results` (what `check` describes) and fulfil the order on what that says. A retry can deliver the same webhook twice, so mark an order paid only once.

### Webhook Endpoint Example (Node.js/Express)

```javascript
app.post('/api/payment-webhook', express.json(), async (req, res) => {
  const { event, record_id, order_id } = req.body;
  if (event !== 'payment_funded' || !record_id || !order_id) return res.status(400).end();

  // Look the payment up: the webhook only says where to look.
  const lookup = await fetch('https://api.stabledrop.me/api/results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contractid: record_id }), // the same as req.body.check.body
  });
  if (!lookup.ok) return res.status(502).end(); // tried again later
  const payment = await lookup.json();

  // Check it is funded (activatedAt is set; a live, funded payment reads state "OK"), to your
  // wallet, for this order's amount; then mark the order paid, once.

  res.json({ success: true });
});
```

### The browser-side webhook

A `webhookUrl` given to `ConduitCheckout.init()` also gets a second, browser-side POST: after the checkout reports success, the script on your own page POSTs the payment to that URL from the buyer's browser (signed with `webhookSecret` if set). It is not sent if the buyer closes the page first, and its payload is not the one above (it has `contractId` and `orderId`, and no `event`). Acknowledge it and fulfil only on the server's `payment_funded` webhook.

## 📱 Mobile Support

The checkout automatically adapts to mobile devices:
- **Popup mode**: Opens in a new tab on mobile (popup restrictions)
- **Redirect mode**: Recommended for best mobile experience

## 🔒 Security Features

- **Client-side signing**: Users sign transactions with their own wallet
- **Escrow protection**: Funds held in smart contract, not directly to seller
- **Time-delayed release**: Buyer protection period before auto-release
- **Dispute mechanism**: Buyers can dispute via email within protection period
- **No gas fees**: Platform covers all blockchain transaction fees
- **HTTPS required**: All integrations must use HTTPS

## 🛠️ Advanced Usage

### Programmatic Control

```javascript
// Open checkout
ConduitCheckout.open({ amount: '10.00', description: 'Test' });

// Close checkout programmatically
ConduitCheckout.close();
```

### Dynamic Configuration

```javascript
// Change mode dynamically
ConduitCheckout.config.mode = 'redirect';

// Update callbacks
ConduitCheckout.config.onSuccess = function(data) {
  // New success handler
};
```

### Multiple Merchants on Same Page

```javascript
// Initialize for Merchant A
const merchantA = Object.create(ConduitCheckout);
merchantA.init({ sellerAddress: '0xMerchantA...' });

// Initialize for Merchant B
const merchantB = Object.create(ConduitCheckout);
merchantB.init({ sellerAddress: '0xMerchantB...' });

// Open checkouts
merchantA.open({ amount: '10', description: 'Product A' });
merchantB.open({ amount: '20', description: 'Product B' });
```

## 🧪 Testing

For testing, use the testnet deployment:

```javascript
ConduitCheckout.init({
  sellerAddress: '0xYourTestWallet',
  baseUrl: 'https://test.conduit-ucpi.com', // Testnet URL
  // ... other options
});
```

Test with Base Sepolia testnet USDC (free from faucets).

## 📊 Event Tracking

Track checkout events in your analytics:

```javascript
ConduitCheckout.init({
  sellerAddress: '0x...',
  baseUrl: 'https://app.instantescrow.nz',

  onSuccess: function(data) {
    // Track successful payment
    gtag('event', 'purchase', {
      transaction_id: data.contractId,
      value: parseFloat(data.amount),
      currency: 'USD'
    });
  },

  onError: function(error) {
    // Track payment failures
    gtag('event', 'exception', {
      description: 'Payment failed: ' + error,
      fatal: false
    });
  },

  onCancel: function() {
    // Track abandonment
    gtag('event', 'checkout_abandon');
  }
});
```

## ❓ FAQ

### What tokens are supported?
Currently USDC and USDT on Base network (Ethereum L2).

### What are the fees?
Fixed $1 fee per transaction, included in the amount. Minimum payment is $1.001.

### How long until seller receives funds?
Funds are auto-released after the expiry period (default 7 days) unless the buyer disputes.

### Can buyers get refunds?
Buyers can dispute within the protection period. Disputes are resolved by platform admin.

### What happens if buyer disputes?
Funds are frozen until admin reviews and resolves the dispute (release to seller or refund to buyer).

### Do I need a crypto wallet?
Yes, you need a wallet address to receive payments. We recommend MetaMask or Coinbase Wallet.

### What about gas fees?
Platform covers all gas fees. Buyers and sellers pay no gas.

## 🆘 Support

- **Documentation**: [docs.conduit-ucpi.com](https://docs.conduit-ucpi.com)
- **Email**: support@conduit-ucpi.com
- **Discord**: [discord.gg/conduit](https://discord.gg/conduit)

## 📄 License

MIT License - see LICENSE file for details
