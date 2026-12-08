/**
 * Route for the SDK's PayPage: a buyer pushes a payment into an escrow they can dispute.
 *
 * The page lives in packages/whitelabel-sdk/src/pages, like CreatePage, so a tenant can mount
 * the same flow; this file only gives it a URL here.
 *
 * noindex: an app screen, not a search result. Saying it here also keeps the page out of the
 * sitemap (scripts/generate-sitemap.js skips any page file that says noindex). robots.txt must
 * not block it, or search engines could never fetch the page to see the tag.
 */
import Head from 'next/head';
import type { ComponentProps } from 'react';
import { PayPage } from '@conduit-ucpi/whitelabel-sdk';

export default function Pay(props: ComponentProps<typeof PayPage>) {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <PayPage {...props} />
    </>
  );
}
