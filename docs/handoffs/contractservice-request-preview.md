# contractservice: public preview of an unclaimed payment request

For: contractservice owner. From: webapp, 16 Dec 2026. Decided by the owner the same day.

## Why

A buyer opening a payment request link (`/contract-pay?contractId=…`) sees nothing about the
request until they sign in, because `GET /api/contracts/{id}` needs a session. The owner wants the
link to open on the request's details with the sign-in choices underneath. The webapp side is built
and falls back to today's screens until this endpoint exists.

## The endpoint

`GET /api/contracts/{id}/preview`, **public** (add it to `auth/PublicPaths.kt`; no session, no
X-API-Key). The webapp calls it through its own rate-limited route, but it must be safe called
directly too.

### Answers only for an unclaimed request

Return 200 only when ALL hold:

- `buyerAddress` is null or blank,
- `buyerEmail` is null, blank, or one of `PlaceholderEmails` (`createdempty@conduit-ucpi.com`,
  `noemail@notsupplied.com`, …),
- `chainAddress` is null or blank (claiming pins it),
- `state` is `OK` and the request has not expired (the same test the signed-in read uses to say
  "expired").

Anything else — claimed, has a named buyer email, paid, expired, refused, unknown id, malformed id —
answers **404 with the same body**, so the endpoint cannot tell a claimed or paid request from one
that does not exist. (Owner's condition: "only requests that haven't been claimed by a buyer (no
buyer wallet or email)".)

### Body: display terms only

```json
{
  "id": "6b19156f2863bc1cd21d9c96",
  "amount": 25000000,
  "currencySymbol": "USDC",
  "description": "Logo design, 3 concepts",
  "expiryTimestamp": 1798000000,
  "deliveryDisputeWindow": 0,
  "sellerAddress": "0x32Ec…",
  "sellerEmail": "ch***@gmail.com",
  "arbiterAddress": "0x…",
  "arbiterEmail": "ar***@example.com",
  "brandId": "stabledrop"
}
```

- `amount` in base units, exactly as `PendingContract.amount`.
- **`sellerEmail` and `arbiterEmail` partly hidden** (owner's decision): first two characters of the
  local part, `***`, then `@` and the full domain — the same form the log shipper uses
  (`ch***@gmail.com`). Null when absent or a placeholder. The full email stays behind sign-in.
- `arbiterAddress`/`arbiterEmail`/`brandId` only when set.
- **Nothing else**: no buyer fields, no webhook URL or order id, no notes, no internal state, no
  timestamps beyond `expiryTimestamp`.

## Not needed

- No write, no claim, no side effects: reading must not mark the request as opened (the webapp
  already logs openings through `/api/contracts/{id}/link-opened`).
- No caching headers required; the webapp does not cache it.

## Tests worth having

- unclaimed → 200 with exactly the fields above, emails masked;
- `buyerAddress` set / real `buyerEmail` set / `chainAddress` set / expired / unknown id →
  identical 404s;
- placeholder `buyerEmail` → still 200;
- reachable without a session (PublicPaths), and the existing `GET /api/contracts/{id}` still
  needs one.

## Webapp side (already built, ships separately)

`pages/api/contracts/[id]/preview.ts` proxies this with a per-address rate limit and masks the
emails again in case they arrive unmasked. Until this endpoint answers 200, the page behaves exactly
as it does today.
