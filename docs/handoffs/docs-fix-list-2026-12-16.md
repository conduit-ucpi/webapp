# Docs fix list (16 Dec 2026): what other repositories need

The webapp and content parts of the 16 Dec docs fix list are done in the working tree. These items are
outside webapp/ and are handed back.

## ap2service: API reference readable without JavaScript

`/api/ap2/settle/doc` is HTML that ap2service renders (webapp only proxies it, pages/api/ap2/settle/doc.ts).
Fetched without JavaScript it is a title and no endpoints, because the docs UI builds the page from
`../openapi.json` in the browser.

Wanted: the page's HTML carries the content itself. Either render `API_DESCRIPTION` and an endpoint list
(method, path, summary, credential) server-side into the page, or at minimum put a plain
`<a href="../openapi.json">OpenAPI document</a>` and the description in a `<noscript>`/static block.
The Spanish page (`?lang=es`) needs the same. Per ap2service/CLAUDE.md, add a test in
tests/test_http_app.py asserting the served HTML contains the endpoint paths.

The webapp pages now link `https://api.stabledrop.me/api/ap2/openapi.json` directly as a stopgap.

## woo-plugin (wordpress.org listing, 5.0.6 live; 5.0.7 on branch release-5.0.7, unpublished)

- The description says merchants can claim after 72 hours; the settings and the 4.0.0 changelog say
  14 days. Make the description say 14 days.
- "Tested up to" is WordPress 6.8; test on current WordPress and bump it.
- Publisher "instantescrow" and default frontend URL app.instantescrow.nz: rebrand the listing to
  Stabledrop (stabledrop.me), or explain the link in its first line.
- When the service is down the fallback sends USDC straight to the merchant with no buyer protection.
  Say so in the FAQ and at checkout.
- No test mode: say in the setup steps that the test order uses real USDC, or point to the $0.001
  test payment (free: no 1% fee and no $0.30 minimum, owner confirmed 16 Dec 2026).

## Demo shop

The fix list says the demo shop calls its payments real but offers code DEMO for $0.001. No DEMO code
exists in webapp, whitelabel-demo, storefront or my-marketplace, so the shop is somewhere else. Wherever
it is: say plainly that DEMO is a real $0.001 payment.
