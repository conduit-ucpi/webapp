import React from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useShopifyT } from '@/config/locales/pages/shopify';

export default function ShopifyIndex() {
  const t = useShopifyT();
  const pageTitle = t('seo.title');
  const pageDescription = t('seo.description');
  const pageUrl = "https://stabledrop.me/shopify/";
  const imageUrl = "https://stabledrop.me/preview.png";

  // Structured data for Software Application
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": t('data.name'),
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "description": t('data.offer')
    },
    "featureList": ([1, 2, 3, 4, 5, 6, 7, 8] as const).map((n) => t(`data.feature${n}`)),
    "description": pageDescription,
    "url": pageUrl,
    "creator": {
      "@type": "Organization",
      "name": "Conduit UCPI",
      "url": "https://stabledrop.me"
    }
  };

  return (
    <React.Fragment>
      <Head>
        {/* Primary Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content={t('seo.keywords')} />

        {/* Canonical URL */}
        <link rel="canonical" href={pageUrl} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:site_name" content="Conduit UCPI" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={pageUrl} />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta property="twitter:image" content={imageUrl} />

        {/* Additional SEO Meta Tags */}
        <meta name="robots" content="index, follow" />
        <meta name="language" content={t('seo.language')} />
        <meta name="author" content="Conduit UCPI" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <div className="bg-gray-50 dark:bg-secondary-900 min-h-screen py-8 sm:py-10 lg:py-12 px-4 sm:px-6">
        <article className="max-w-4xl mx-auto bg-white dark:bg-secondary-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-md">
          <header className="text-center mb-8 sm:mb-10">
            <h1 className="text-secondary-900 dark:text-white mb-3 sm:mb-4 text-3xl sm:text-4xl lg:text-5xl font-bold">{t('hero.title')}</h1>
            <p className="text-secondary-600 dark:text-secondary-300 text-base sm:text-lg lg:text-xl leading-relaxed mb-6 sm:mb-8">
              {t('hero.lead')}<br className="hidden sm:block" />
              <strong>{t('hero.facts')}</strong>
            </p>
          </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 my-8 sm:my-10 lg:my-12" aria-label={t('capabilities.ariaLabel')}>
          <div className="p-6 sm:p-8 border-2 border-primary-500 rounded-xl bg-blue-50 dark:bg-secondary-800">
            <h2 className="text-primary-500 dark:text-primary-400 mb-3 sm:mb-4 text-xl sm:text-2xl font-bold">{t('merchant.title')}</h2>
            <p className="text-secondary-600 dark:text-secondary-300 mb-4 sm:mb-5 text-sm sm:text-base">{t('merchant.lead')}</p>
            <ul className="text-left text-secondary-700 dark:text-secondary-200 pl-5 mb-5 sm:mb-6 space-y-2 text-sm sm:text-base">
              <li>{t('merchant.item1')}</li>
              <li>{t('merchant.item2')}</li>
              <li>{t('merchant.item3')}</li>
              <li>{t('merchant.item4')}</li>
            </ul>
            <Link
              href="/shopify/install-button"
              className="bg-primary-500 text-secondary-900 py-3 px-6 sm:py-4 sm:px-7 rounded-lg no-underline inline-block font-semibold text-sm sm:text-base hover:bg-primary-600 transition-colors"
            >
              {t('merchant.cta')}
            </Link>
          </div>

          <div className="p-6 sm:p-8 border-2 border-green-500 rounded-xl bg-green-50 dark:bg-secondary-800">
            <h2 className="text-green-600 dark:text-green-400 mb-3 sm:mb-4 text-xl sm:text-2xl font-bold">{t('buyer.title')}</h2>
            <p className="text-secondary-600 dark:text-secondary-300 mb-4 sm:mb-5 text-sm sm:text-base">{t('buyer.lead')}</p>
            <ul className="text-left text-secondary-700 dark:text-secondary-200 pl-5 mb-5 sm:mb-6 space-y-2 text-sm sm:text-base">
              <li>{t('buyer.item1')}</li>
              <li>{t('buyer.item2')}</li>
              <li>{t('buyer.item3')}</li>
              <li>{t('buyer.item4')}</li>
            </ul>
            <a
              href="#how-it-works"
              className="bg-green-500 text-white py-3 px-6 sm:py-4 sm:px-7 rounded-lg no-underline inline-block font-semibold text-sm sm:text-base hover:bg-green-600 transition-colors"
            >
              {t('buyer.cta')}
            </a>
          </div>
        </section>

        <section id="how-it-works" className="text-left my-10 sm:my-12 lg:my-16" aria-labelledby="how-it-works-heading">
          <h2 id="how-it-works-heading" className="text-secondary-900 dark:text-white mb-6 sm:mb-8 text-center text-2xl sm:text-3xl font-bold">{t('flow.title')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 my-6 sm:my-8">
            <div>
              <h3 className="text-primary-500 dark:text-primary-400 mb-3 sm:mb-4 text-lg sm:text-xl font-semibold">{t('flow.merchantTitle')}</h3>
              <ol className="text-secondary-700 dark:text-secondary-200 pl-5 leading-relaxed space-y-2 text-sm sm:text-base">
                <li>{t('flow.merchant1')}</li>
                <li>{t('flow.merchant2')}</li>
                <li>{t('flow.merchant3')}</li>
                <li>{t('flow.merchant4')}</li>
                <li>{t('flow.merchant5')}</li>
              </ol>
            </div>

            <div>
              <h3 className="text-green-600 dark:text-green-400 mb-3 sm:mb-4 text-lg sm:text-xl font-semibold">{t('flow.customerTitle')}</h3>
              <ol className="text-secondary-700 dark:text-secondary-200 pl-5 leading-relaxed space-y-2 text-sm sm:text-base">
                <li>{t('flow.customer1')}</li>
                <li>{t('flow.customer2')}</li>
                <li>{t('flow.customer3')}</li>
                <li>{t('flow.customer4')}</li>
                <li>{t('flow.customer5')}</li>
              </ol>
            </div>
          </div>
        </section>

        <section className="bg-blue-50 dark:bg-secondary-800 p-6 sm:p-8 rounded-xl my-8 sm:my-10" aria-label={t('advantages.ariaLabel')}>
          <h3 className="text-secondary-900 dark:text-white mb-4 sm:mb-5 text-xl sm:text-2xl font-bold">{t('advantages.title')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 text-left">
            <div>
              <p className="font-semibold mb-2 text-sm sm:text-base"><strong>{t('advantages.merchantTitle')}</strong></p>
              <ul className="text-secondary-700 dark:text-secondary-200 pl-5 space-y-1 text-sm sm:text-base">
                <li>{t('advantages.merchant1')}</li>
                <li>{t('advantages.merchant2')}</li>
                <li>{t('advantages.merchant3')}</li>
                <li>{t('advantages.merchant4')}</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-2 text-sm sm:text-base"><strong>{t('advantages.customerTitle')}</strong></p>
              <ul className="text-secondary-700 dark:text-secondary-200 pl-5 space-y-1 text-sm sm:text-base">
                <li>{t('advantages.customer1')}</li>
                <li>{t('advantages.customer2')}</li>
                <li>{t('advantages.customer3')}</li>
                <li>{t('advantages.customer4')}</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-br from-primary-500 to-purple-600 text-white p-6 sm:p-8 lg:p-10 rounded-xl my-8 sm:my-10 text-center" aria-label={t('cta.ariaLabel')}>
          <h3 className="mb-4 sm:mb-5 text-2xl sm:text-3xl font-bold">{t('cta.title')}</h3>
          <p className="mb-6 sm:mb-8 opacity-90 text-sm sm:text-base lg:text-lg">{t('cta.lead')}</p>
          <Link
            href="/shopify/install-button"
            className="bg-white text-primary-500 dark:text-primary-400 py-3 px-6 sm:py-4 sm:px-8 rounded-lg no-underline inline-block font-bold text-base sm:text-lg hover:bg-gray-100 transition-colors"
          >
            {t('cta.button')}
          </Link>
        </section>

        <footer className="border-t border-gray-200 dark:border-secondary-700 pt-6 sm:pt-8 mt-10 sm:mt-12">
          <p className="text-secondary-600 dark:text-secondary-300 text-sm sm:text-base text-center">
            <Link href="/faq" className="text-primary-500 dark:text-primary-400 hover:text-primary-600">{t('footer.docs')}</Link> •{' '}
            <Link href="/dashboard" className="text-primary-500 dark:text-primary-400 hover:text-primary-600">{t('footer.support')}</Link>
          </p>
        </footer>
        </article>
      </div>
    </React.Fragment>
  );
}