import React, { useEffect, useRef, useState, ReactNode } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { initRedditPixel, trackConversion } from '@/lib/tracking';
import { useScrollTracking, useTimeTracking } from '@/hooks/usePageTracking';
import { motion } from 'framer-motion';
import Fade from '@/components/ui/Fade';
import { btnOutline, btnPrimary } from '@/utils/landingStyles';
import { useApiDocsUrl } from '@/lib/apiDocs';
import { useApiOrigin } from '@/lib/useApiOrigin';
import { withNodes } from '@conduit-ucpi/whitelabel-sdk';
import { usePluginsT } from '@/config/locales/pages/plugins';

// ---------------------------------------------------------------------------
// Collapsible section — eyebrow + heading always visible, content toggles
// ---------------------------------------------------------------------------

function Collapsible({
  eyebrow,
  heading,
  children,
  defaultOpen = false,
  className = '',
  id,
}: {
  eyebrow: string;
  heading?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  // The hash is only known on the client, so a section linked as /plugins#id opens after mount.
  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);
  return (
    <div className={className} id={id}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full text-left group cursor-pointer"
      >
        {heading ? (
          <>
            <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-3">
              {eyebrow}
            </p>
            <div className="flex items-start justify-between gap-4">
              <h2
                className="text-2xl sm:text-3xl font-light text-secondary-900 dark:text-white leading-snug max-w-2xl"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {heading}
              </h2>
              <span className="mt-2 flex-shrink-0 text-secondary-400 dark:text-secondary-500 transition-transform duration-300" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white">
              {eyebrow}
            </h3>
            <span className="flex-shrink-0 text-secondary-400 dark:text-secondary-500 transition-transform duration-300" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        )}
      </button>
      {/* ⚠️ ALWAYS IN THE DOCUMENT, closed by height. The static HTML is what an agent or a crawler
          reads, and neither clicks: a closed panel that unmounted its contents hid the MCP setup
          from both. Closed, it is still hidden from assistive technology and from the tab order. */}
      <motion.div
        initial={false}
        animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
        className="overflow-hidden"
        style={open ? undefined : { height: 0, opacity: 0 }}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="pt-8">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Plugins() {
  const t = usePluginsT();
  // The MCP endpoint on this environment's own API host, never one written into the code.
  const MCP_URL = `${useApiOrigin()}/api/ap2/mcp`;
  const API_DOCS_URL = useApiDocsUrl();
  const pageTitle = t('seo.title');
  const pageDescription = t('seo.description');
  const pageUrl = "https://stabledrop.me/plugins/";
  const imageUrl = "https://stabledrop.me/preview.png";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": t('seo.appName'),
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "description": t('seo.offer')
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "5",
      "ratingCount": "1"
    },
    "featureList": [
      t('seo.feature.nonCustodial'),
      t('seo.feature.sdk'),
      t('seo.feature.tools'),
      t('seo.feature.mcp'),
      t('seo.feature.audited'),
      t('seo.feature.settlement'),
      t('seo.feature.disputes'),
      t('seo.feature.education'),
      t('seo.feature.time')
    ],
    "description": pageDescription,
    "url": pageUrl,
    "creator": {
      "@type": "Organization",
      "name": "Conduit UCPI",
      "url": "https://stabledrop.me"
    }
  };

  useScrollTracking();
  useTimeTracking();

  const [hash, setHash] = useState('');
  useEffect(() => {
    setHash(window.location.hash);
  }, []);

  useEffect(() => {
    const redditPixelId = process.env.NEXT_PUBLIC_REDDIT_PIXEL_ID;
    if (redditPixelId && redditPixelId !== 'your_reddit_pixel_id_here') {
      initRedditPixel(redditPixelId);
    }
  }, []);

  const handleWordPressClick = () => {
    trackConversion({
      conversionType: 'wordpress_plugin',
      buttonText: 'Get WordPress Plugin',
      targetUrl: 'https://wordpress.org/plugins/usdc-payments-with-buyer-protection/',
    });
  };

  const handleShopifyClick = () => {
    trackConversion({
      conversionType: 'shopify_integration',
      buttonText: 'Install Shopify Integration',
      targetUrl: '/shopify/install-button',
    });
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content={t('seo.keywords')} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:site_name" content="Conduit UCPI" />
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={pageUrl} />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta property="twitter:image" content={imageUrl} />
        <meta name="robots" content="index, follow" />
        <meta name="language" content={t('seo.language')} />
        <meta name="author" content="Conduit UCPI" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className="bg-white dark:bg-secondary-900 transition-colors">

        {/* ================================================================ */}
        {/* HERO                                                             */}
        {/* ================================================================ */}
        <section className="flex items-center" aria-label={t('hero.label')}>
          <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-24 lg:pt-32 pb-16 lg:pb-20 w-full">
            <Fade>
              <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-10">
                {t('hero.eyebrow')}
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-secondary-900 dark:text-white leading-[1.1] tracking-tight max-w-3xl"
              >
                {t('hero.title')}
              </h1>
              <p
                className="mt-6 text-base text-secondary-500 dark:text-secondary-400 max-w-xl leading-relaxed"
                style={{ fontFamily: 'var(--wl-font-accent)' }}
              >
                {t('hero.subtitle')}
              </p>
              {/* In plain sight, not only inside a collapsed panel: developers come here looking for it. */}
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href={API_DOCS_URL} target="_blank" rel="noopener noreferrer">
                  <button className={btnOutline}>{t('hero.apiReference')}</button>
                </a>
                <span className="text-sm text-secondary-500 dark:text-secondary-400">
                  {t('hero.apiNote')}
                </span>
              </div>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* INTEGRATIONS                                                     */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('integrations.label')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 lg:py-12">
            <Fade>
              <h2 className="text-lg font-medium text-secondary-900 dark:text-white mb-8">
                {t('integrations.heading')}
              </h2>
            </Fade>

            <div className="space-y-0 divide-y divide-secondary-100 dark:divide-secondary-800">
              {/* WordPress */}
              <Fade>
                <div className="py-6 first:pt-0">
                  <Collapsible eyebrow="WordPress / WooCommerce">
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-10 max-w-md">
                      {t('wordpress.body')}
                    </p>

                    <div className="flex items-center gap-6 flex-wrap">
                      <a
                        href="https://wordpress.org/plugins/usdc-payments-with-buyer-protection/"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWordPressClick}
                      >
                        <button className={btnPrimary}>{t('wordpress.cta')}</button>
                      </a>
                      <Link
                        href="/demos"
                        className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                      >
                        {t('integrations.watchDemo')}{' '}&rarr;
                      </Link>
                    </div>
                  </Collapsible>
                </div>
              </Fade>

              {/* Shopify */}
              <Fade delay={0.1}>
                <div className="py-6">
                  <Collapsible eyebrow="Shopify">
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-10 max-w-md">
                      {t('shopify.body')}
                    </p>

                    <div className="flex items-center gap-6 flex-wrap">
                      <Link href="/shopify/install-button" onClick={handleShopifyClick}>
                        <button className={btnPrimary}>{t('shopify.cta')}</button>
                      </Link>
                      <Link
                        href="/demos"
                        className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                      >
                        {t('integrations.watchDemo')}{' '}&rarr;
                      </Link>
                    </div>
                  </Collapsible>
                </div>
              </Fade>

              {/* JavaScript SDK */}
              <Fade delay={0.2}>
                <div className="py-6">
                  <Collapsible eyebrow={t('website.eyebrow')}>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-10 max-w-md">
                      {t('website.body')}
                    </p>

                    <div className="mb-10">
                      <pre className="bg-secondary-900 dark:bg-secondary-800 text-green-400 p-6 rounded-lg overflow-x-auto text-xs sm:text-sm leading-relaxed">
                        <code>{`<!-- Add script to your HTML -->
<script src="https://stabledrop.me/conduit-checkout.js"></script>

<!-- Initialize checkout with your wallet -->
<script>
  ConduitCheckout.init({
    sellerAddress: "0xYourWalletAddress",
    baseUrl: "https://stabledrop.me",
    onSuccess: (data) => {
      console.log("Payment successful:", data);
    }
  });
</script>

<!-- Add checkout button -->
<button onclick="ConduitCheckout.open({ amount: '99.99', description: 'Product Name' })">
  Pay with USDC
</button>`}</code>
                      </pre>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Link href="/integrate">
                        <button className={btnPrimary}>{t('website.cta')}</button>
                      </Link>
                      {/* No script at all: prepare, fund and settle from a server, as described here. */}
                      <a href={API_DOCS_URL} target="_blank" rel="noopener noreferrer">
                        <button className={btnOutline}>{t('integrations.apiReference')}</button>
                      </a>
                    </div>
                  </Collapsible>
                </div>
              </Fade>

              {/* MCP server */}
              <Fade delay={0.3}>
                <div className="py-6 last:pb-0">
                  <Collapsible eyebrow={t('mcp.eyebrow')} id="mcp" defaultOpen={hash === '#mcp'}>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6 max-w-md">
                      {t('mcp.body')}
                    </p>
                    <p className="text-sm text-secondary-700 dark:text-secondary-300 mb-6 max-w-md">
                      {withNodes(t('mcp.first'), {
                        link: <Link href="/myAPIAccessCode" className="underline font-medium">{t('mcp.first.link')}</Link>,
                      })}
                    </p>

                    <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-2">
                      {t('mcp.endpoint')}
                    </p>
                    <div className="mb-8">
                      <pre className="bg-secondary-900 dark:bg-secondary-800 text-green-400 p-6 rounded-lg overflow-x-auto text-xs sm:text-sm leading-relaxed">
                        <code>{MCP_URL}</code>
                      </pre>
                    </div>

                    <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-2">
                      Claude Code
                    </p>
                    <div className="mb-8">
                      <pre className="bg-secondary-900 dark:bg-secondary-800 text-green-400 p-6 rounded-lg overflow-x-auto text-xs sm:text-sm leading-relaxed">
                        <code>{`claude mcp add --transport http stabledrop ${MCP_URL} \\
  --header "Authorization: Bearer <your access code>"`}</code>
                      </pre>
                    </div>

                    <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-2">
                      {t('mcp.jsonConfigs')}
                    </p>
                    <div className="mb-8">
                      <pre className="bg-secondary-900 dark:bg-secondary-800 text-green-400 p-6 rounded-lg overflow-x-auto text-xs sm:text-sm leading-relaxed">
                        <code>{`{
  "mcpServers": {
    "stabledrop": {
      "url": "${MCP_URL}",
      "headers": { "Authorization": "Bearer <your access code>" }
    }
  }
}`}</code>
                      </pre>
                    </div>

                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-10 max-w-md">
                      {withNodes(t('mcp.connector'), {
                        address: <code className="break-all">{`${MCP_URL}?code=<your access code>`}</code>,
                      })}
                    </p>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-8 mb-10">
                      {[
                        { name: 'prepare_escrow_payment', text: t('mcp.tool.prepare') },
                        { name: 'settle_escrow_payment', text: t('mcp.tool.settle') },
                        { name: 'check_escrow_payment', text: t('mcp.tool.check') },
                        { name: 'verify_escrow_receipt', text: t('mcp.tool.verify') },
                        { name: 'payment_qr', text: t('mcp.tool.qr') },
                        { name: 'mark_escrow_delivered', text: t('mcp.tool.deliver') },
                        { name: 'read_published_page', text: t('mcp.tool.read') },
                      ].map((tool) => (
                        <div key={tool.name}>
                          <h3 className="text-sm font-medium text-secondary-900 dark:text-white mb-1 font-mono">
                            {tool.name}
                          </h3>
                          <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                            {tool.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-6 flex-wrap">
                      <a
                        href={API_DOCS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <button className={btnPrimary}>{t('integrations.apiReference')}</button>
                      </a>
                      <a
                        href="/.well-known/mcp.json"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                      >
                        {t('mcp.serverCard')}{' '}&rarr;
                      </a>
                      <a
                        href="https://registry.modelcontextprotocol.io/?search=stabledrop"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                      >
                        {t('mcp.registry')}{' '}&rarr;
                      </a>
                    </div>
                  </Collapsible>
                </div>
              </Fade>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* THE OPPORTUNITY                                                  */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('opportunity.label')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 lg:py-12">
            <Fade>
              <Collapsible
                eyebrow={t('opportunity.eyebrow')}
                heading={t('opportunity.heading')}
              >
                <div className="space-y-6 max-w-2xl">
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                    {t('opportunity.p1')}
                  </p>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                    {t('opportunity.p2')}
                  </p>
                </div>
              </Collapsible>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* FEATURES                                                         */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('features.label')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 lg:py-12">
            <Fade>
              <Collapsible eyebrow={t('features.eyebrow')} heading={t('features.heading')}>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10">
                  {([
                    'features.rapid',
                    'features.pricing',
                    'features.audited',
                    'features.nonCustodial',
                    'features.infrastructure',
                    'features.openSource',
                  ] as const).map((key) => ({ label: t(`${key}.label`), text: t(`${key}.text`) })).map((item, i) => (
                    <div key={i}>
                      <h3 className="text-sm font-medium text-secondary-900 dark:text-white mb-1">
                        {item.label}
                      </h3>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </Collapsible>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* HOW IT WORKS                                                     */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('how.label')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 lg:py-12">
            <Fade>
              <Collapsible eyebrow={t('how.eyebrow')} heading={t('how.heading')}>
                <div className="grid md:grid-cols-3 gap-x-12 gap-y-16">
                  {([
                    { num: '01', key: 'how.protect' },
                    { num: '02', key: 'how.dispute' },
                    { num: '03', key: 'how.settle' },
                  ] as const).map(({ num, key }) => ({ num, title: t(`${key}.title`), desc: t(`${key}.desc`) })).map((step) => (
                    <div key={step.num}>
                      <span className="text-[3.5rem] sm:text-[5rem] leading-none font-extralight text-secondary-100 dark:text-secondary-800 select-none block mb-4">
                        {step.num}
                      </span>
                      <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-12">
                  <Link
                    href="/dispute-policy"
                    className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    {t('how.policyLink')}{' '}&rarr;
                  </Link>
                </div>
              </Collapsible>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* DISCLAIMER                                                       */}
        {/* ================================================================ */}
        <section
          className="border-t border-secondary-100 dark:border-secondary-800"
          aria-label={t('disclaimer.label')}
        >
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 lg:py-12">
            <Fade>
              <Collapsible eyebrow={t('disclaimer.eyebrow')} heading={t('disclaimer.heading')}>
                <div className="space-y-4 text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed max-w-2xl">
                  <p>
                    <strong className="text-secondary-900 dark:text-white">{t('disclaimer.is.label')}</strong> {t('disclaimer.is.text')}
                  </p>
                  <div>
                    <strong className="text-secondary-900 dark:text-white">{t('disclaimer.isNot.label')}</strong>
                    <ul className="mt-2 space-y-1 list-disc ml-5">
                      <li>{t('disclaimer.isNot.exchange')}</li>
                      <li>{t('disclaimer.isNot.assets')}</li>
                      <li>{t('disclaimer.isNot.custodial')}</li>
                      <li>{t('disclaimer.isNot.financial')}</li>
                    </ul>
                  </div>
                  <p>
                    {t('disclaimer.control')}
                  </p>
                  <p className="text-xs text-secondary-400 dark:text-secondary-500 italic">
                    {t('disclaimer.note')}
                  </p>
                </div>
              </Collapsible>
            </Fade>
          </div>
        </section>

        {/* ================================================================ */}
        {/* FOOTER                                                           */}
        {/* ================================================================ */}
        <section className="border-t border-secondary-100 dark:border-secondary-800">
          <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8">
            <Fade>
              <div className="flex flex-wrap gap-x-8 gap-y-3 text-xs text-secondary-400 dark:text-secondary-500">
                <Link href="/faq" className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">
                  {t('footer.faq')}
                </Link>
                <a
                  href={API_DOCS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                >
                  {t('footer.apiReference')}
                </a>
                <Link href="/white-label" className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">
                  {t('footer.whiteLabel')}
                </Link>
                <a
                  href="mailto:info@stabledrop.me"
                  className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                >
                  {t('footer.support')}
                </a>
              </div>
            </Fade>
          </div>
        </section>

      </div>
    </>
  );
}
