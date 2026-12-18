# Contract Create API Documentation

## Overview

The `/contract-create` page accepts URL parameters to pre-fill payment information and integrate with external systems like WordPress and Shopify.

Since 30 Sep 2026 the payment itself is the `/pay` flow (the SDK's `PayPage` in checkout mode), which goes through ap2service's `prepare_escrow_payment` / `settle_escrow_payment`: the same path AI agents use. This page translates the merchant's parameters into `/pay`'s terms, and `/pay`'s receipt back into the events, Shopify order and redirects described here. `webhook_url` and `order_id` are put on the payment's record when it is prepared, and our server sends the webhook when the payment is funded (see [Webhook](#webhook-payload)).

## URL Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `seller` | string | Seller's wallet address (0x...), or an email address (resolved to that person's wallet) | `0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb` |
| `amount` | string | Payment amount in USDC/USDT | `100.00` |
| `description` | string | Description of the purchase (max 160 chars) | `Order for blue t-shirt` |
| `email` | string | Buyer's email address, passed on to the Shopify order | `buyer@example.com` |
| `return` | string | Return URL after payment completion | `https://shop.com/order-received/123/?key=wc_order_abc` |
| `order_id` | string | Your order reference: 1 to 64 characters of letters, digits and `. _ : # / -`. Sent back as a string in the webhook | `456` |
| `epoch_expiry` | string | Unix timestamp for payout date (use `0` for instant) | `1735689600` or `0` |
| `shop` | string | Shopify shop domain | `mystore.myshopify.com` |
| `product_id` | string | Shopify product ID | `789` |
| `variant_id` | string | Shopify variant ID | `012` |
| `title` | string | Product title (for Shopify orders) | `Blue T-Shirt` |
| `quantity` | string | Quantity of items | `2` |
| `webhook_url` | string | Where our server POSTs `payment_funded` when the payment is funded. `https` only, no user name or password in it, at most 2048 characters | `https://shop.com/wp-json/usdc-payments/v1/webhook` |
| `wordpress_source` | string | Set to `'true'` to enable WordPress integration | `true` |
| `tokenSymbol` | string | Token to use (`'USDC'` or `'USDT'`) | `USDC` |

## Parameter Behavior

- **Required and locked**: `seller`, `amount` and `description` are all required, and the buyer cannot change them. A link without all three is redirected to `/pay`, where the buyer fills the form themselves.
- **WordPress links**: with `wordpress_source=true`, `webhook_url` and `order_id` are also required; without them the page shows a configuration error and takes no payment.
- **Authentication**: If `email` is provided but user is authenticated, the authenticated user's email takes precedence.
- **`resume` is reserved**: the page adds it to its own URL when the buyer leaves to add funds or pay by card, so it can pick up the same escrow on return. Merchants should not set it.
- **Default Values**:
  - `epoch_expiry`: Defaults to 7 days from now if not provided
  - `quantity`: Defaults to `1` if not provided
  - `tokenSymbol`: Defaults to `'USDC'` or the configured `defaultTokenSymbol`

## Integration Types

### Basic Payment

Minimal parameters for a simple escrow payment:

```
https://app.conduit-ucpi.com/contract-create
  ?seller=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
  &amount=100.00
  &description=Purchase
```

### WordPress Integration

For WordPress WooCommerce integration with webhook verification:

```
https://app.conduit-ucpi.com/contract-create
  ?seller=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
  &amount=100.00
  &description=Order%20456
  &order_id=456
  &wordpress_source=true
  &webhook_url=https://shop.com/wp-json/usdc-payments/v1/webhook
  &return=https://shop.com/order-received/456/?key=wc_order_abc123
  &epoch_expiry=0
```

**WordPress-specific behavior:**
- When `wordpress_source=true`, special payment status URLs are generated
- Return URL format: `{origin}/usdc-payment-status/{order_id}/?key={order_key}&payment_status={status}`
- Payment status values: `completed`, `cancelled`, `error`
- The webhook is sent to `webhook_url` by our server when the payment is funded

### Shopify Integration

For Shopify app integration with automatic order creation:

```
https://app.conduit-ucpi.com/contract-create
  ?seller=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
  &amount=50.00
  &description=T-Shirt
  &shop=mystore.myshopify.com
  &product_id=789
  &variant_id=012
  &title=Blue%20T-Shirt
  &quantity=2
  &order_id=345
```

**Shopify-specific behavior:**
- A Shopify buyer does not arrive with a link like this written by the shop. The button opens `/shopify/quick-checkout?shop=…&variant_id=…&quantity=…` (or `&type=cart&items=variant:quantity,…`), our server reads the price from Shopify with the merchant's token, and redirects here with `amount` set to that price and `webhook_url` set to `/api/shopify/create-order` on our API
- The Shopify order is created by `POST /api/shopify/create-order`, called by the funded webhook and by this page once paid. Whoever calls it, it looks the payment up, and creates the order only when the payment is funded, was paid to the shop's wallet, and is exactly Shopify's price for the lines. One order per payment
- `price`, `title`, `product_id` and `order_id` in that request are ignored: the order's lines carry the variant and quantity, and Shopify fills in the rest
- A buyer who edits `amount` here pays the shop that amount and gets no Shopify order
- Shops that do not price in US dollars are refused. Discount codes, automatic discounts, selling plans, shipping and tax are not applied: the buyer pays the variant's price

### Custom Integration with Webhook

For custom integrations that need payment confirmation webhooks:

```
https://app.conduit-ucpi.com/contract-create
  ?seller=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
  &amount=100.00
  &description=API%20Service
  &webhook_url=https://api.example.com/payment-webhook
  &order_id=789
  &return=https://example.com/success
```

**Custom integration behavior:**
- The webhook is sent to `webhook_url` by our server when the payment is funded
- Can be combined with any other parameters
- Works with both USDC and USDT (add `&tokenSymbol=USDT`)
- No WordPress or Shopify-specific behavior

### USDT Payment

To use USDT instead of USDC:

```
https://app.conduit-ucpi.com/contract-create
  ?seller=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
  &amount=100.00
  &description=Service
  &tokenSymbol=USDT
```

## Webhook Payload

**A webhook is sent whenever `webhook_url` was given.** The URL and `order_id` are stored on the payment's record when the payment is prepared. When the payment is funded, our server POSTs to the URL. This happens even if the buyer closed the page, and failed deliveries are retried. The browser plays no part in it.

### Webhook Request

**Endpoint:** the URL given in `webhook_url`

**Method:** `POST`

**Content-Type:** `application/json`

### Webhook Payload Structure

```json
{
  "event": "payment_funded",
  "contract_hash": "0x…",
  "contract_id": "0x…",
  "record_id": "<id>",
  "order_id": "<yours>",
  "status": "funded",
  "transaction_hash": "0x…",
  "amount": 25.0,
  "timestamp": 1796680000,
  "check": {
    "url": "https://api.stabledrop.me/api/results",
    "method": "POST",
    "body": { "contractid": "<id>" }
  },
  "notice": "This is a prompt to check, not proof of payment. Look the payment up at check.url before fulfilling the order."
}
```

### Webhook Payload Fields

| Field | Type | Description |
|-------|------|-------------|
| `event` | string | Always `payment_funded` |
| `contract_hash` | string | The escrow contract's address |
| `contract_id` | string | The escrow contract's address, the same as `contract_hash` |
| `record_id` | string | Our id for the payment: the one to look it up by |
| `order_id` | string | The `order_id` you passed, exactly as given (a string, even when it is digits) |
| `status` | string | `funded` |
| `transaction_hash` | string or null | The funding transaction, when known; otherwise `null` |
| `amount` | number | The amount paid, in whole tokens (for example `25.0`) |
| `timestamp` | number | When the webhook was sent, in Unix seconds |
| `check` | object | Where to look the payment up: `url`, `method` and the `body` to send |
| `notice` | string | A reminder that the webhook is not proof of payment |

### Webhook Response

Answer with an HTTP 2xx status once you have taken the webhook. A delivery that fails is retried.

**Note:** The payment does not depend on the webhook. A webhook that keeps failing does not undo the payment, which can always be looked up at `check.url`.

### Checking the payment

**Do not trust the webhook's contents.** Anyone can POST to your endpoint. Treat the webhook as a prompt to look the payment up, and only fulfil the order on what the lookup says:

1. Send `check.body` to `check.url` with `check.method` (`POST /api/results` with `{"contractid": "<record_id>"}`). It is public and needs no key.
2. Check the payment it returns is funded, is for your seller wallet, and is for the amount of your order `order_id`. Funded means `activatedAt` is set (a live, funded payment reads `state: "OK"`), or the state has moved on to `DISPUTED`, `RESOLVED`, `CLAIMED` or `COMPLETED`. A `chainAddress` alone does not mean it was paid.
3. Mark the order paid. A second webhook for the same payment can arrive (a retry), so make this step safe to run twice.

### Example Webhook Implementation (Node.js)

```javascript
app.post('/webhook', express.json(), async (req, res) => {
  const { event, record_id, order_id, check } = req.body;
  if (event !== 'payment_funded' || !record_id || !order_id) return res.status(400).end();

  try {
    // 1. Look the payment up. The webhook only says where to look.
    const lookup = await fetch('https://api.stabledrop.me/api/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contractid: record_id }), // the same as check.body
    });
    if (!lookup.ok) return res.status(502).end(); // tried again later

    // 2. Check what the lookup says (funded, your wallet, your amount) against your order.
    const payment = await lookup.json();
    // ... compare with the order in your database ...

    // 3. Mark it paid, once.
    await updateOrderStatus(order_id, 'paid', { record_id });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook handling failed:', error);
    res.status(500).end();
  }
});
```

Use the fixed lookup address in your code, as above, rather than calling whatever `check.url` a request names.

## Redirect Behavior

### Standard Redirect (No WordPress)

After payment completion, the user is redirected to:
- `return` URL if provided
- `/dashboard` if no return URL

### WordPress Redirect

When `wordpress_source=true`, the return URL is transformed to:

```
{shop_origin}/usdc-payment-status/{order_id}/?key={order_key}&payment_status=completed&contract_id={contract_id}&contract_hash={contract_address}&tx_hash={transaction_hash}
```

**Example:**
```
https://shop.com/usdc-payment-status/456/?key=wc_order_abc123&payment_status=completed&contract_id=507f1f77bcf86cd799439011&contract_hash=0xdef456...&tx_hash=0xabc123...
```

### Payment Status Values

| Status | When Used | Additional Params |
|--------|-----------|-------------------|
| `completed` | Payment successful | `contract_id`, `contract_hash`, `tx_hash` |
| `cancelled` | User clicked Cancel button | None |
| `error` | Payment failed | `error` (error message) |

## Instant Payments

To create an instant payment (funds released immediately):

```
?epoch_expiry=0
```

**Behavior:**
- Funds are released to the seller immediately after blockchain confirmation
- No dispute period
- Payout date displays as "Instant"
- Confirmation message: "Funds will be released immediately after payment confirmation"

**Use case:** Digital goods, services, or when buyer protection is not needed.

## Error Handling

### Insufficient Balance

If the buyer's wallet balance is less than the requested amount:
- Warning displayed on the create step
- Payment button disabled on the payment step
- Error message shows exact shortfall amount

### Invalid Seller Address

If `seller` parameter is not a valid Ethereum address:
- Validation error displayed: "Please enter a valid wallet address"

### Payment Setup Failure

If the payment cannot be set up (for example the amount is below the minimum, or the seller cannot be resolved):
- The reason is shown, with **Try again** and **Cancel**
- `payment_error` postMessage sent to parent (if in iframe or popup)
- No redirect: the buyer stays on the page

### Payment Failure

If payment transaction fails:
- Error displayed in payment progress UI
- WordPress users redirected to error status page
- `payment_error` postMessage sent to parent (if in iframe)

## PostMessage Events (iframe/popup)

When embedded in an iframe or opened as a popup, the page sends postMessage events:

### Event Types

```typescript
type PostMessageEvent = {
  type: 'contract_created' | 'payment_completed' | 'payment_cancelled' | 'payment_error' | 'close_modal';
  data?: any;
  error?: string;
}
```

### Events

The escrow only exists once it is funded, so `contract_created` is sent immediately before `payment_completed`, in that order, rather than before payment as it used to be. conduit-checkout.js only logs it.

**contract_created:**
```json
{
  "type": "contract_created",
  "data": {
    "contract_id": "507f1f77bcf86cd799439011",
    "amount": "100.00",
    "description": "Order 456",
    "seller": "0x742d35Cc...",
    "orderId": "456"
  }
}
```

**payment_completed:**
```json
{
  "type": "payment_completed",
  "data": {
    "contractId": "507f1f77bcf86cd799439011",
    "amount": "100.00",
    "description": "Order 456",
    "seller": "0x742d35Cc...",
    "orderId": "456",
    "transactionHash": "0xabc123...",
    "contractAddress": "0xdef456..."
  }
}
```

`contractId` is contractservice's id, taken from the settlement receipt; conduit-checkout.js verifies the payment by it. `transactionHash` is absent when the buyer paid from another wallet.

**payment_cancelled:**
```json
{
  "type": "payment_cancelled"
}
```

**payment_error:**
```json
{
  "type": "payment_error",
  "error": "Insufficient balance"
}
```

**close_modal:**
```json
{
  "type": "close_modal"
}
```

## Security Notes

1. **Wallet Validation**: All wallet addresses are validated before processing
2. **Amount Validation**: $1 or more, or exactly 0.001 for a free test payment (the landing page demo uses this)
3. **Balance Check**: User balance is verified before allowing payment
4. **Transaction Signing**: The buyer signs a transfer authorization (EIP-3009) naming the escrow address, client-side; it is relayed gas-free. The escrow address is derived from the terms, so altering any term moves the address and invalidates the signature
5. **Webhook**: sent by our server when the payment is funded, to the URL stored when the payment was prepared. It is a prompt to look the payment up at `/api/results`, not proof of payment, and the payment does not depend on it
6. **Authentication**: The buyer signs in (wallet, or email/social) before paying; that account is the only one that can dispute
7. **Cookie-based Sessions**: HTTP-only cookies used for authenticated API requests

## Testing

### Test Parameters

For testing, use Base Sepolia testnet:

```
https://test.conduit-ucpi.com/contract-create
  ?seller=0xTEST_WALLET_ADDRESS
  &amount=1.50
  &description=Test%20Order
  &epoch_expiry=0
```

### Getting Test USDC

1. Connect wallet to app
2. Use the "Get Test USDC" feature in wallet dropdown
3. Receive testnet USDC tokens
4. Create and fund test contract
