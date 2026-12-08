/**
 * Route for the SDK's CreatePage.
 *
 * The page itself lives in packages/whitelabel-sdk/src/pages so a tenant can
 * mount the same flow in their own app. This file exists only to give it a
 * URL here — which makes our own site the first consumer of the SDK rather
 * than a separate implementation that can drift from it.
 *
 * noindex: an app screen, not a search result. Saying it here also keeps the page out of the
 * sitemap (scripts/generate-sitemap.js skips any page file that says noindex). robots.txt must
 * not block it, or search engines could never fetch the page to see the tag.
 */
import Head from 'next/head';
import { CreatePage } from '@conduit-ucpi/whitelabel-sdk';

export default function Create() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <CreatePage />
    </>
  );
}
