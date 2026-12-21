import { connectShopLink } from '@/lib/shopifyConnectLink';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import toast from 'react-hot-toast';
import SEO from '@/components/SEO';
import Fade from '@/components/ui/Fade';
import { btnPrimary } from '@/utils/landingStyles';
import WalletRegistrationPrereq from '@/components/ui/WalletRegistrationPrereq';
import { useAuth } from '@/components/auth';
import WalletChoiceCards from '@/components/auth/WalletChoiceCards';

// Structured data for HowTo
const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Install USDC Payment Button on Shopify",
  "description": "Install the universal 'Buy with USDC' cryptocurrency payment button on your Shopify store in 2 minutes. Free to install, 1% transaction fee, automatic payment protection, works on any Shopify theme.",
  "totalTime": "PT2M",
  "step": [
    { "@type": "HowToStep", "name": "Connect your store", "text": "Sign in to Stabledrop and connect your Shopify store" },
    { "@type": "HowToStep", "name": "Open the theme editor", "text": "Go to Online Store → Themes and click Customize on your current theme" },
    { "@type": "HowToStep", "name": "Switch on the app embed", "text": "Open App embeds, switch on 'Pay with USDC button', and click Save" },
  ],
  "tool": [{ "@type": "HowToTool", "name": "Shopify Admin Access" }],
};

export default function InstallButton() {
  const router = useRouter();
  const { shop, configured, connect, signin } = router.query;
  // A shop is connected to the account that is signed in, so there has to be one first. The
  // server enforces it (/api/shopify/auth); this is so nobody is sent there only to come back.
  const { user, isLoading: authLoading } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);

  // The theme editor's App embeds panel, for a store named in the address. Only ever a
  // *.myshopify.com name: the value comes from the query string and goes into a link.
  const themeEditorLink =
    typeof shop === 'string' && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(shop)
      ? `https://${shop}/admin/themes/current/editor?context=apps`
      : null;

  useEffect(() => {
    if (configured === 'true' && shop) {
      setIsConfigured(true);
      toast.success('Settings saved! Now add the button to your store.');
    }
  }, [configured, shop]);

  // The shop to connect comes from the address (?connect=), put there by our own pages: the
  // one Shopify opens inside its admin, and /api/shopify/auth when it sends someone to sign in.
  // It is never typed: Shopify requires that an app does not ask for a shop's address by hand.
  // Only ever a *.myshopify.com name, since it goes into a link.
  const connectTo =
    typeof connect === 'string' && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(connect) ? connect.toLowerCase() : null;

  return (
    <>
      <SEO
        title="Install USDC Checkout Button for Shopify | 2-Minute Setup"
        description="Install the universal 'Buy with USDC' cryptocurrency payment button on your Shopify store in 2 minutes. Free to install, 1% transaction fee, automatic payment protection."
        keywords="install USDC button Shopify, Shopify cryptocurrency integration, add crypto payments Shopify, USDC checkout setup, stablecoin payments Shopify"
        canonical="/shopify/install-button"
        structuredData={structuredData}
      />
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className="bg-white dark:bg-secondary-900 transition-colors">

        {/* ================================================================ */}
        {/* HERO                                                             */}
        {/* ================================================================ */}
        <section className="flex items-center" aria-label="Hero">
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-24 lg:py-32 w-full">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                Shopify Integration
              </p>
              <h1
                className="text-4xl sm:text-5xl font-semibold text-secondary-900 dark:text-white leading-[1.1] tracking-tight max-w-3xl"
              >
                Add protected checkout to your Shopify store.
              </h1>
              <p
                className="mt-6 text-base text-secondary-500 dark:text-secondary-400 max-w-xl leading-relaxed"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                No monthly fees. 1% per transaction. Enterprise-grade payment protection on every sale.
              </p>
              <div className="mt-14 flex flex-wrap gap-x-8 gap-y-2 text-xs text-secondary-400 dark:text-secondary-500">
                <span>2-minute setup</span>
                <span>Works on any theme</span>
                <span>No theme code to edit</span>
              </div>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* PREREQUISITES                                                    */}
        {/* ================================================================ */}
        <WalletRegistrationPrereq eyebrow="Step 1" />

        {/* ================================================================ */}
        {/* AUTHORIZE STORE                                                  */}
        {/* ================================================================ */}
        {!isConfigured && !shop && (
          <section
            className="border-t border-secondary-100 dark:border-secondary-800"
            aria-label="Authorize store"
          >
            <div className="max-w-5xl mx-auto px-6 sm:px-8 py-16 lg:py-20">
              <Fade>
                <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                  Step 2
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug max-w-2xl mb-4"
                  style={{ fontFamily: 'var(--wl-font-accent)' }}
                >
                  Authorize store access.
                </h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-8 max-w-md">
                  Connecting gives Stabledrop permission to create orders in your store and to read your products&apos; prices (Shopify&apos;s write_orders and read_products permissions). When a customer pays, Stabledrop creates the order for you, marked paid. Connecting does not change your theme: the button comes from the line of code in the next step.
                </p>
                {!authLoading && !user ? (
                  <div className="max-w-lg">
                    <p role={signin === 'required' ? 'alert' : undefined} className="text-sm text-secondary-700 dark:text-secondary-200 mb-4">
                      Sign in first. Your store is connected to the account you are signed in to, and only that account can change where its payments go.
                    </p>
                    <WalletChoiceCards />
                  </div>
                ) : (
                connectTo ? (
                  <a href={connectShopLink(connectTo)} className={btnPrimary}>
                    Connect {connectTo}
                  </a>
                ) : (
                  <p className="text-sm text-secondary-700 dark:text-secondary-200 max-w-lg">
                    Install the Stabledrop app in Shopify, then open it from your Shopify admin. Opening it connects your store to the account you are signed in to here, so there is no store address to type.
                  </p>
                )
                )}
                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-4">
                  Shopify asks you to approve this access before anything is connected.
                </p>
              </Fade>
            </div>
          </section>
        )}

        {/* Status messages */}
        {isConfigured && shop && (
          <section className="border-t border-secondary-100 dark:border-secondary-800">
            <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8">
              <p className="text-sm text-primary-600 dark:text-primary-400">
                Store authorization complete — <strong>{shop}</strong>. Proceed to theme integration below.
              </p>
            </div>
          </section>
        )}

        {!isConfigured && shop === undefined && (
          <section className="border-t border-secondary-100 dark:border-secondary-800">
            <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                Platform status: <strong className="text-secondary-900 dark:text-white">Operational</strong> — Payment protection: <strong className="text-secondary-900 dark:text-white">14 days</strong> — Settlement: <strong className="text-secondary-900 dark:text-white">Automated</strong>
              </p>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* THEME INTEGRATION                                                */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label="Theme integration"
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-16 lg:py-20">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                Step 3
              </p>
              <h2
                className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug max-w-2xl mb-10"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                Switch the button on in your theme.
              </h2>
            </Fade>

              <Fade>
                <div id="app-embed-steps">
                  <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Switch on the app embed</h3>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-4">
                    Once your store is connected, the button is switched on in the theme editor. No theme code is edited.
                  </p>
                  <ol className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed space-y-2 pl-5 list-decimal">
                    <li>Go to <strong className="text-secondary-900 dark:text-white">Online Store &rarr; Themes</strong></li>
                    <li>Click <strong className="text-secondary-900 dark:text-white">Customize</strong> on your current theme</li>
                    <li>Open <strong className="text-secondary-900 dark:text-white">App embeds</strong> in the left-hand panel</li>
                    <li>Switch on <strong className="text-secondary-900 dark:text-white">Pay with USDC button</strong></li>
                    <li>Click <strong className="text-secondary-900 dark:text-white">Save</strong></li>
                  </ol>
                  {themeEditorLink && (
                    <p className="mt-6">
                      <a href={themeEditorLink} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                        Open App embeds in your theme editor
                      </a>
                    </p>
                  )}
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-6">
                    If you pasted our script tag into your theme before, remove it once the app embed is on.
                  </p>
                </div>
              </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* BUTTON PREVIEW                                                   */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800 bg-secondary-50 dark:bg-secondary-900"
          aria-label="Button preview"
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-16 lg:py-20 text-center">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">
                Preview
              </p>
              <h2
                className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug mb-8"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                How it looks on product pages.
              </h2>
              <div className="inline-block bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg p-8 shadow-sm">
                <button
                  className="w-full max-w-[300px] py-4 px-6 rounded-lg text-white font-bold text-base cursor-default"
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  Buy with USDC - Instant Checkout
                </button>
                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-3">
                  Protected for 14 days &middot; No gas fees
                </p>
              </div>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* HOW PAYMENTS WORK                                                */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label="How payments work"
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-16 lg:py-20">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-16">
                How payments work
              </p>
            </Fade>

            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-x-12 gap-y-12">
              {[
                { num: '01', title: 'Customer clicks button', desc: 'Opens secure checkout window.' },
                { num: '02', title: 'Pays with USDC', desc: 'Via wallet or email sign-in.' },
                { num: '03', title: 'Order created', desc: 'Once the payment is funded, Stabledrop creates the order in your Shopify admin, marked paid and tagged stabledrop and usdc-payment, with the payment contract ID in its note.' },
                { num: '04', title: 'Payment protection', desc: '14 days for dispute resolution.' },
                { num: '05', title: 'Automatic payout', desc: 'Direct to your merchant wallet.' },
              ].map((step, i) => (
                <Fade key={step.num} delay={i * 0.08}>
                  <div>
                    <span className="text-[3rem] leading-none font-extralight text-secondary-100 dark:text-secondary-800 select-none block mb-3">
                      {step.num}
                    </span>
                    <h3 className="text-sm font-medium text-secondary-900 dark:text-white mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </Fade>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* TESTING TIP                                                      */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label="Testing"
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12">
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              <strong className="text-secondary-900 dark:text-white">Testing tip:</strong> Verify the payment flow in an incognito browser session to simulate the customer experience without cached authentication state.
            </p>
          </div>
        </section>

      </div>
    </>
  );
}
