import { Html, Head, Main, NextScript, DocumentContext } from 'next/document';
import Document from 'next/document';
import { THEME_INIT_SCRIPT } from '../config/csp';

interface DocumentProps {
  farcasterBaseUrl: string;
}

export default class CustomDocument extends Document<DocumentProps> {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx);

    // Auto-detect the base URL from the request (SSR), fallback to env for SSG
    const { req } = ctx;
    // The static export (Cloudflare Pages) has no request, so this is what ships there.
    let farcasterBaseUrl = 'https://stabledrop.me';

    if (req && req.headers.host) {
      const protocol = req.headers['x-forwarded-proto'] || ((req.connection as any)?.encrypted ? 'https' : 'http');
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      farcasterBaseUrl = `${protocol}://${host}`;
    }

    return {
      ...initialProps,
      farcasterBaseUrl,
    };
  }

  render() {
    const { farcasterBaseUrl } = this.props;
    // The Spanish pages (pages/es/) are Spanish in the HTML as served: lib/content/addresses.ts.
    const page = this.props.__NEXT_DATA__?.page ?? '';
    const lang = page === '/es' || page.startsWith('/es/') ? 'es' : 'en';
  return (
    <Html lang={lang} translate="no">
      <Head>
        {/* Google Analytics loads only after cookie consent — see components/consent/CookieConsent.tsx */}

        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta httpEquiv="Content-Language" content={lang} />
        <meta name="google" content="notranslate" />

        {/* Favicons */}
        {/* favicon.png is the 383KB hero illustration, unreadable at tab size
            and wasteful to ship as an icon. icon-512.png is the mark cropped
            out of it. */}
        <link rel="icon" type="image/png" href="/icon-512.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon-512.png" />

        {/* Farcaster mini-app configuration */}
        <meta name="fc:miniapp" content={`{"version": "next", "imageUrl": "${farcasterBaseUrl}/preview.png", "button": {"title": "🚩 Start", "action": {"type": "launch_frame", "name": "Stabledrop", "url": "${farcasterBaseUrl}"}}}`} />
        {/* For backward compatibility */}
        <meta name="fc:frame" content={`{"version": "next", "imageUrl": "${farcasterBaseUrl}/preview.png", "button": {"title": "🚩 Start", "action": {"type": "launch_frame", "name": "Stabledrop", "url": "${farcasterBaseUrl}"}}}`} />
        <meta property="og:image" content={`${farcasterBaseUrl}/preview.png`} />
        <meta property="og:title" content="Stabledrop" />
        <meta property="og:description" content="Protected payments with a dispute window, settled on-chain" />

        {/* MetaMask compatibility script removed - Web3Auth Modal handles MetaMask coexistence automatically */}
      </Head>
      <body>
        {/* Apply theme before React hydrates to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <Main />
        <NextScript />
      </body>
    </Html>
    );
  }
}
