import { useAuth } from '@/components/auth';
import SignInPrompt from '@/components/auth/SignInPrompt';
import EmailVerificationFlow from '@/components/auth/EmailVerificationFlow';
import Skeleton from '@/components/ui/Skeleton';
import { withFeatureGate } from '@/components/FeatureGate';
import { withNodes } from '@conduit-ucpi/whitelabel-sdk';
import { useMiscT } from '@/config/locales/pages/misc';

/**
 * Bind an email address to the connected wallet. The steps themselves (sign, then confirm from
 * the inbox) are EmailVerificationFlow, shared with the pay page.
 */
function EmailVerificationPage() {
  const t = useMiscT();
  const { isLoading, isConnected, address, user } = useAuth();
  const wallet = user?.walletAddress || address || '';

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!isConnected) {
    return <SignInPrompt eyebrow={t('emailVerification.title')} />;
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold mb-2 text-secondary-900 dark:text-white">
        {t('emailVerification.title')}
      </h1>
      <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-8">
        {withNodes(t('emailVerification.linking'), { wallet: <span className="font-mono">{wallet}</span> })}
      </p>
      <EmailVerificationFlow />
    </div>
  );
}

// Behind the EMAIL_VERIFICATION_LIVE release flag: 404s unless the flag is on.

export default withFeatureGate('emailVerificationLive', EmailVerificationPage);
