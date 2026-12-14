import Head from 'next/head';
import { usePageAddress } from '@/components/i18n/PageAddress';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
  canonical?: string;
  noindex?: boolean;
  structuredData?: object;
}

export default function SEO({
  title = 'Stabledrop - Protected Payments with Built-in Buyer Protection',
  description = 'Payment protection made simple. Payments are held until delivery is confirmed. No lawyers, no banks, just security. 1% fee, 60 second setup.',
  keywords = 'escrow, crypto escrow, blockchain escrow, USDC payments, secure payments, buyer protection, smart contract escrow, cryptocurrency escrow, Base network, time-delayed escrow, trustless payments',
  ogImage = '/preview.png',
  ogType = 'website',
  canonical,
  noindex = false,
  structuredData,
}: SEOProps) {
  const baseUrl = 'https://stabledrop.me';
  // With the trailing slash: the static export serves /faq/ and redirects /faq to it, and the
  // canonical should name the address that answers (as public/sitemap.xml does).
  const slashed = (address: string) => address.replace(/\/?$/, '/');
  // A page with an address in each language (lib/content/addresses.ts) is canonical at the
  // address being shown, and names both: without the pair a search engine takes the Spanish page
  // for a copy of the English one, or shows a Spanish searcher the English.
  const address = usePageAddress();
  const path = slashed(address ? address.alternate[address.locale] : canonical ?? '/');
  const fullCanonical = `${baseUrl}${path}`;
  const spanish = address?.locale === 'es';

  return (
    <Head children={
      <>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      {/* Canonical URL */}
      <link rel="canonical" href={fullCanonical} />
      {address && (
        <>
          <link rel="alternate" hrefLang="en" href={`${baseUrl}${slashed(address.alternate.en)}`} />
          <link rel="alternate" hrefLang="es" href={`${baseUrl}${slashed(address.alternate.es)}`} />
          <link rel="alternate" hrefLang="x-default" href={`${baseUrl}${slashed(address.alternate.en)}`} />
          {/* es_419: Latin American Spanish, which is what ours is. */}
          <meta property="og:locale" content={spanish ? 'es_419' : 'en_US'} />
        </>
      )}

      {/* Robots */}
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${baseUrl}${ogImage}`} />
      <meta property="og:site_name" content="Stabledrop" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={fullCanonical} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={`${baseUrl}${ogImage}`} />

      {/* Additional SEO tags */}
      <meta name="language" content={spanish ? 'Spanish' : 'English'} />
      <meta name="revisit-after" content="7 days" />
      <meta name="author" content="Conduit UCPI" />

      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      </>
    } />
  );
}
