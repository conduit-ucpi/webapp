import Head from 'next/head';
import { useRouter } from 'next/router';
import WalletChoiceCards from '@/components/auth/WalletChoiceCards';
import { useT } from '../../i18n';

interface Props {
  /** What the page is, in small capitals above the title. */
  eyebrow: string;
  /** Only for a page with words of its own; otherwise "Authenticate or connect to continue." */
  title?: string;
  /** A line under the title, only where the page has something to explain. Never "you need to…". */
  body?: string;
}

/**
 * The one sign-in screen: every page that needs a signed-in visitor shows this, so signing in
 * looks the same wherever it is asked (/dashboard, /liquidity, /api-keys, …). Once signed in, the
 * page itself shows: nobody is sent anywhere else. `?autoConnect=true` opens the sign-in at once.
 */
export default function SignInPrompt({ eyebrow, title, body }: Props) {
  const t = useT();
  const router = useRouter();
  const autoConnect = router.query.autoConnect === 'true';

  return (
    <>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap"
          rel="stylesheet"
        />
      </Head>
      <div className="bg-white dark:bg-secondary-900 transition-colors min-h-[80vh] flex items-center">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 w-full text-center">
          <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 dark:text-secondary-500 mb-6">{eyebrow}</p>
          <h1
            className="text-3xl sm:text-4xl font-light text-secondary-900 dark:text-white leading-snug mb-10"
            style={{ fontFamily: 'var(--wl-font-accent)' }}
          >
            {title ?? t('signIn.title')}
          </h1>
          {body && <p className="-mt-6 text-sm text-secondary-500 dark:text-secondary-400 mb-10 max-w-md mx-auto">{body}</p>}
          <WalletChoiceCards autoConnect={autoConnect} className="mx-auto w-full max-w-md text-left" />
        </div>
      </div>
    </>
  );
}
