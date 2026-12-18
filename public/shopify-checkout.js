// Stabledrop USDC Checkout Button
// Universal script for ANY Shopify store
//
// WHAT THIS SCRIPT SENDS: the shop, the variant the buyer picked and the quantity. Nothing else.
// It does not read or send a price, a title, an image or the cart's contents: our server asks
// Shopify for the price with the merchant's own token, and an order is only recorded for a
// payment of exactly that. Until 18 Dec 2026 this script scraped the price off the page and put
// it in the address, where a buyer could edit it.
//
// Keep this file plain ASCII (write any other character as a backslash-u escape), so it reads
// the same whatever charset it is served or opened with.

(function() {
  'use strict';

  // Configuration - Automatically detect the webapp domain from where script was loaded
  const scriptSrc = document.currentScript ? document.currentScript.src : '';
  if (!scriptSrc) {
    console.error('Stabledrop: Unable to detect script source. Script must be loaded with a proper src attribute.');
    return; // Exit early if we can't determine the base URL
  }
  const baseUrl = new URL(scriptSrc).origin;
  const CHECKOUT_URL = baseUrl + '/shopify/quick-checkout';
  const ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>';
  const BUTTON_STYLES = `
    .instant-usdc-button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 24px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      width: 100%;
      margin-top: 10px;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }
    .instant-usdc-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }
    .instant-usdc-button:active {
      transform: translateY(0);
    }
    .instant-usdc-button svg {
      width: 20px;
      height: 20px;
    }
    .instant-usdc-notice {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483000;
      box-sizing: border-box;
      width: calc(100% - 32px);
      max-width: 560px;
      padding: 16px 44px 16px 18px;
      border-radius: 8px;
      font-size: 16px;
      line-height: 1.4;
      text-align: left;
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
    }
    .instant-usdc-notice--paid {
      background: #e8f7ee;
      border: 2px solid #1e8e4e;
      color: #0f3d22;
    }
    .instant-usdc-notice--unconfirmed {
      background: #fff4e5;
      border: 2px solid #b26a00;
      color: #4a2c00;
    }
    .instant-usdc-notice button {
      position: absolute;
      top: 8px;
      right: 10px;
      border: none;
      background: transparent;
      color: inherit;
      font-size: 22px;
      line-height: 1;
      cursor: pointer;
      padding: 4px;
    }
    .instant-usdc-badge {
      background: #f0f8ff;
      border: 1px solid #667eea;
      padding: 8px 12px;
      border-radius: 6px;
      margin-top: 10px;
      font-size: 14px;
      color: #333;
      text-align: center;
    }
  `;


  // Which shop this is, as Shopify names it. Without it there is nothing to price against.
  function shopDomain() {
    return window.Shopify && typeof window.Shopify.shop === 'string' ? window.Shopify.shop : '';
  }

  // A payment here is a number of US dollars. Where the shop is showing another currency the
  // button is not offered (the server refuses such a shop as well; this only spares the click).
  function sellsInDollars() {
    const currency = window.Shopify && window.Shopify.currency && window.Shopify.currency.active;
    return !currency || currency === 'USD';
  }

  // Add styles to page
  function addStyles() {
    if (document.getElementById('instant-usdc-styles')) return;

    const style = document.createElement('style');
    style.id = 'instant-usdc-styles';
    style.textContent = BUTTON_STYLES;
    document.head.appendChild(style);
  }

  // Create the Buy with USDC button
  function createButton(label) {
    const button = document.createElement('button');
    button.className = 'instant-usdc-button';
    button.type = 'button';
    button.innerHTML = ICON;
    button.appendChild(document.createTextNode(label));

    // No number of days here: how long a payment is protected is the merchant's setting.
    const badge = document.createElement('div');
    badge.className = 'instant-usdc-badge';
    badge.textContent = '\uD83D\uDD12 Buyer protection \u2022 No gas fees';

    return { button, badge };
  }

  // The variant the buyer has picked in this form. Themes differ: a hidden input, a select, or
  // one radio per variant, where the FIRST [name="id"] is just the first variant, not the choice.
  function selectedVariant(form) {
    const scope = form || document;
    const checked = scope.querySelector('input[type="radio"][name="id"]:checked');
    if (checked && checked.value) return checked.value;
    const field = scope.querySelector('select[name="id"], input[name="id"]:not([type="radio"])');
    if (field && field.value) return field.value;
    const fromUrl = new URLSearchParams(window.location.search).get('variant');
    return fromUrl || '';
  }

  function selectedQuantity(form) {
    const input = (form || document).querySelector('[name="quantity"]');
    const quantity = input ? parseInt(input.value, 10) : 1;
    return quantity >= 1 ? quantity : 1;
  }

  // The checkout itself is conduit-checkout.js, the same script a merchant with their own site
  // uses: its popup, its listening for the payment page, its lookup of the payment. This file
  // only knows Shopify: which shop, which variant, how many. It is loaded from the same place
  // as this script unless the page already has it.
  function loadSharedCheckout() {
    if (window.ConduitCheckout || document.getElementById('stabledrop-checkout-sdk')) return;
    const sdk = document.createElement('script');
    sdk.id = 'stabledrop-checkout-sdk';
    sdk.src = baseUrl + '/conduit-checkout.js';
    sdk.async = true;
    document.head.appendChild(sdk);
  }

  // A checkout of our own for priced links, so a merchant's own ConduitCheckout.init() on the
  // same page is left alone. Null until the shared script has loaded, or if the page has a copy
  // from before it could open priced links.
  let checkout = null;
  function sharedCheckout() {
    if (!checkout && window.ConduitCheckout && typeof window.ConduitCheckout.forLinks === 'function') {
      checkout = window.ConduitCheckout.forLinks({
        baseUrl: baseUrl,
        onSuccess: showPaid,
        onError: showUnconfirmed,
        onCancel: function() {}
      });
    }
    return checkout;
  }

  // What the buyer is told, in plain sight at the top of the shop's page: one notice, the latest.
  // Our own fixed words only, set as text; nothing from the payment record goes on the page.
  //
  // Until 18 Dec 2026 a confirmed payment only changed the small badge under the button, and one
  // that could not be confirmed was a line in the browser console: a buyer who had paid came
  // back to a page that said nothing at all.
  function showNotice(kind, role, words) {
    document.querySelectorAll('.instant-usdc-notice').forEach(function(old) { old.remove(); });
    addStyles();

    const notice = document.createElement('div');
    notice.className = 'instant-usdc-notice instant-usdc-notice--' + kind;
    notice.setAttribute('role', role);
    notice.appendChild(document.createTextNode(words));

    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '\u00D7';
    close.addEventListener('click', function() { notice.remove(); });
    notice.appendChild(close);

    document.body.appendChild(notice);
  }

  // The payment is funded (the shared checkout looked it up). The order itself is recorded in
  // the shop by our server, not from here.
  function showPaid() {
    document.querySelectorAll('.instant-usdc-badge').forEach(function(badge) {
      badge.textContent = 'Payment received';
    });
    showNotice('paid', 'status', 'Payment received. Thank you.');
  }

  // The checkout ended without this page being able to confirm a payment: the lookup said it was
  // not funded, or could not be read. The buyer may well have paid (our server records the order
  // without this page), so the one thing they must not do is pay twice.
  function showUnconfirmed(message) {
    console.error('Stabledrop: ' + message);
    showNotice('unconfirmed', 'alert', 'We could not confirm your payment on this page. If you completed it, do not pay again: contact the shop to check your order.');
  }

  // Open the checkout: a popup, or this tab if the popup is blocked. If the shared checkout is
  // not there (still loading, or blocked), go to the link in this tab: the payment page and our
  // server do not depend on anything this page does afterwards.
  function openCheckout(params) {
    const url = CHECKOUT_URL + '?' + new URLSearchParams(params).toString();
    const shared = sharedCheckout();
    if (shared) {
      shared.openLink(url, { ifBlocked: 'redirect' });
    } else {
      window.location.href = url;
    }
  }

  // Handle button click. `form` is the product form the button sits in; a merchant's own button
  // (Stabledrop.checkout()) has none, and the page's first product form is used.
  function handleCheckout(form) {
    const productForm = form instanceof Element ? form : document.querySelector('form[action*="/cart/add"]');
    const shop = shopDomain();
    const variantId = selectedVariant(productForm);

    if (!shop || !/^[0-9]+$/.test(variantId)) {
      console.error('Stabledrop: could not tell which ' + (shop ? 'variant was picked' : 'shop this is') + ', so no checkout was opened.');
      return;
    }

    openCheckout({ shop: shop, variant_id: variantId, quantity: String(selectedQuantity(productForm)) });
  }

  // Cart checkout: each line as variant:quantity. The cart itself (notes, properties, prices)
  // stays in the shop.
  function handleCartCheckout() {
    const shop = shopDomain();
    fetch('/cart.js')
      .then(function(response) {
        if (!response.ok) throw new Error('cart answered ' + response.status);
        return response.json();
      })
      .then(function(cart) {
        const items = (cart.items || [])
          .map(function(item) { return item.variant_id + ':' + item.quantity; })
          .join(',');
        if (!items) throw new Error('the cart is empty');
        openCheckout({ shop: shop, type: 'cart', items: items });
      })
      .catch(function(error) {
        console.error('Stabledrop: the cart could not be read, so no checkout was opened.', error && error.message);
      });
  }

  // Add button to product forms
  function addButtonToForms() {
    // A theme can have a second /cart/add form with no button of its own: Shopify's own themes
    // carry an "installment" form of hidden inputs beside the real one, and a button on each
    // showed the buyer two. So only a form with an add-to-cart button gets ours, unless the
    // page has no such form at all, when the first one does.
    const ADD_TO_CART = '[type="submit"], [name="add"], .btn--add-to-cart, .product-form__submit';
    const all = Array.prototype.slice.call(document.querySelectorAll('form[action*="/cart/add"]'));
    const withButton = all.filter(function(form) { return form.querySelector(ADD_TO_CART); });
    const forms = withButton.length ? withButton : all.slice(0, 1);

    forms.forEach(function(form) {
      // Skip if button already added
      if (form.querySelector('.instant-usdc-button')) return;

      const { button, badge } = createButton('Buy with USDC - Instant Checkout');

      button.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        handleCheckout(form);
      });

      // Find the add to cart button and insert our button after it
      const addToCartBtn = form.querySelector(ADD_TO_CART);
      if (addToCartBtn) {
        addToCartBtn.parentElement.insertBefore(button, addToCartBtn.nextSibling);
        addToCartBtn.parentElement.insertBefore(badge, button.nextSibling);
      } else {
        // Fallback: append to form
        form.appendChild(button);
        form.appendChild(badge);
      }
    });
  }

  // Add button to cart page
  function addButtonToCart() {
    // Check if we're on cart page
    if (!window.location.pathname.includes('/cart')) return;

    const checkoutButton = document.querySelector('[name="checkout"], .cart__checkout-button');
    if (!checkoutButton || document.querySelector('.instant-usdc-button')) return;

    const { button, badge } = createButton('Express Checkout with USDC');

    button.addEventListener('click', function(e) {
      e.preventDefault();
      handleCartCheckout();
    });

    checkoutButton.parentElement.insertBefore(button, checkoutButton);
    checkoutButton.parentElement.insertBefore(badge, button.nextSibling);
  }

  function addButtons() {
    if (!shopDomain() || !sellsInDollars()) return;
    loadSharedCheckout();
    addStyles();
    addButtonToForms();
    addButtonToCart();
  }

  // Watch for dynamic content changes (for SPAs). One observer, and one pass after the page has
  // gone quiet: a busy theme changes the DOM hundreds of times a second.
  let observer = null;
  let pending = null;
  function init() {
    addButtons();
    if (observer) return;

    observer = new MutationObserver(function() {
      if (pending) return;
      pending = setTimeout(function() {
        pending = null;
        addButtons();
      }, 200);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Wait for DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose API for merchants. InstantEscrow is the old name, kept so installs that
  // already call InstantEscrow.checkout() keep working; new installs use Stabledrop.
  window.Stabledrop = {
    checkout: function() { handleCheckout(); },
    refresh: init
  };
  window.InstantEscrow = window.Stabledrop;
})();
