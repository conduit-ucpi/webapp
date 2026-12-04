import { useState } from 'react';
import { apiFetch } from '@/lib/apiFetch';
import { useWallet } from '@/lib/auth/react/hooks/useWallet';
import Button from '@/components/ui/Button';
import { useT } from '../../i18n';

type Stage = 'enter' | 'signing' | 'sent' | 'unsent';

/** Thrown for a refusal the person is told about in our own words, not the server's. */
class Explained extends Error {}

/**
 * Turn a failed response into something a person can act on.
 *
 * The generic fallbacks that used to live at each call site hid the server's own reason whenever
 * the body was shaped differently than expected, which is exactly when you most need to see it.
 * userservice answers `{ reason, error }`: `reason` is a code, `error` the sentence.
 */
async function describeFailure(res: Response, fallback: string): Promise<{ reason?: string; text: string }> {
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  const record = (body ?? {}) as Record<string, unknown>;
  const reason = typeof record.reason === 'string' ? record.reason : undefined;
  const detail =
    (typeof record.error === 'string' && record.error) ||
    (typeof record.message === 'string' && record.message) ||
    reason ||
    '';
  return { reason, text: detail ? `${detail} (${res.status})` : `${fallback} (${res.status})` };
}

interface EmailVerificationFlowProps {
  /** Called once the verification email has gone out: the link in it is what finishes the job. */
  onSent?: () => void;
}

/**
 * Link an email address to the connected wallet: the wallet signs a message naming the email,
 * then the emailed link proves the mailbox (userservice's email verification). Shared by the
 * /email-verification page and the pay page, which needs a delivery-mode buyer's email.
 *
 * The wallet is already proven by the session, so the signature collected here is not a second
 * login — it is the artifact a third party can check without trusting us. It is collected in the
 * app, where the wallet already is, and the email goes out only afterwards.
 *
 * An email another account already holds is refused when it is entered (`email_in_use`), and the
 * person is told to contact support: verifying it would never move it to this wallet.
 */
export default function EmailVerificationFlow({ onSent }: EmailVerificationFlowProps) {
  const t = useT();
  const { signMessage } = useWallet();

  const [stage, setStage] = useState<Stage>('enter');
  const [email, setEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

  const sent = (masked: string) => {
    setMaskedEmail(masked);
    setStage('sent');
    onSent?.();
  };

  const start = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch('/api/email-verification/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const failure = await describeFailure(res, t('emailVerify.couldNotStart'));
        if (failure.reason === 'email_in_use') throw new Explained(t('emailVerify.inUse'));
        throw new Error(failure.text);
      }
      const data = await res.json();

      // A live verification that has already been signed is waiting on the mailbox, not on the
      // wallet. Signing its message again goes nowhere: the server only ever looks for one that
      // is still awaiting a signature.
      //
      // Signed does not mean sent. A send that failed leaves the row signed with nothing
      // delivered, and telling someone to check an inbox that will never receive anything is
      // worse than the error it replaced.
      if (data.status && data.status !== 'awaiting_signature') {
        if (data.emailSent) sent('');
        else setStage('unsent');
        return;
      }

      setStage('signing');

      // Sign the string exactly as returned. Any trimming or re-encoding here recovers a
      // different address, which reads as a mismatched signer.
      const signature = await signMessage(data.message);

      const signRes = await apiFetch('/api/email-verification/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signature }),
      });
      if (!signRes.ok) throw new Error((await describeFailure(signRes, t('emailVerify.couldNotSign'))).text);
      const signData = await signRes.json();
      sent(signData.email || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('emailVerify.somethingWrong'));
      setStage('enter');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch('/api/email-verification/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!res.ok) throw new Error((await describeFailure(res, t('emailVerify.couldNotResend'))).text);
      const data = await res.json();
      setResent(true);
      setMaskedEmail(data.email || maskedEmail);
      setStage('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('emailVerify.couldNotResend'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-6 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {stage === 'enter' && (
        <div className="space-y-4">
          <label htmlFor="verify-email" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
            {t('emailVerify.label')}
          </label>
          <input
            id="verify-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('emailVerify.placeholder')}
            className="w-full rounded-lg border border-secondary-300 dark:border-secondary-700 bg-white dark:bg-secondary-900 px-3 py-2 text-secondary-900 dark:text-white"
          />
          <p className="text-sm text-secondary-500 dark:text-secondary-400">{t('emailVerify.explain')}</p>
          <Button onClick={start} disabled={busy || !email.trim()}>
            {busy ? t('emailVerify.working') : t('emailVerify.continue')}
          </Button>
        </div>
      )}

      {stage === 'signing' && (
        <div className="space-y-3">
          <p className="text-secondary-900 dark:text-white">{t('emailVerify.checkWallet')}</p>
          <p className="text-sm text-secondary-600 dark:text-secondary-400">{t('emailVerify.approve')}</p>
        </div>
      )}

      {stage === 'unsent' && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-secondary-900 dark:text-white">{t('emailVerify.unsentTitle')}</h2>
          <p className="text-secondary-600 dark:text-secondary-400">{t('emailVerify.unsentBody')}</p>
          <Button onClick={resend} disabled={busy}>
            {busy ? t('emailVerify.sending') : t('emailVerify.tryAgain')}
          </Button>
        </div>
      )}

      {stage === 'sent' && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-secondary-900 dark:text-white">{t('emailVerify.sentTitle')}</h2>
          <p className="text-secondary-600 dark:text-secondary-400">
            {t('emailVerify.sentBody', { email: maskedEmail || t('emailVerify.yourAddress') })}
          </p>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={resend} disabled={busy}>
              {busy ? t('emailVerify.sending') : resent ? t('emailVerify.sendAgain') : t('emailVerify.resend')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
