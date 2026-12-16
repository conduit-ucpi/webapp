import { ethers } from 'ethers';
import WalletChoiceCards from '@/components/auth/WalletChoiceCards';
import CreateProgressSteps from '@/components/contracts/CreateProgressSteps';
import CustomArbiterNotice from '@/components/contracts/CustomArbiterNotice';
import RequestTermsCard from '@/components/contracts/RequestTermsCard';
import type { RequestPreview } from '@/lib/requestPreview';
import { PUSH_JOURNEY_STEPS } from '@/components/contracts/payJourneySteps';
import { useT } from '../../i18n';

/**
 * /contract-pay for a buyer who has not signed in, when the request can be previewed: its terms,
 * with the sign-in choices under them (decided by the owner, 16 Dec 2026).
 *
 * ⚠️ LAID OUT AS PAYPAGE IS ONCE SIGNED IN: the same steps, the same card in the same place, the
 *    notice under it. Signing in replaces only what is below the card ('signIn' here, then
 *    'preparing' while the request is read, then PayPage's ways of paying), so nothing the buyer
 *    has read moves. The seller's email is partly hidden here and whole after sign-in.
 */
export interface RequestPreviewScreenProps {
  preview: RequestPreview;
  /** The request token's decimals, from the site's config. */
  decimals: number;
  below: 'signIn' | 'preparing';
}

/** Base units → whole units, as /contract-pay hands a request's amount to PayPage. */
export function wholeUnits(baseUnits: number, decimals: number): string {
  return ethers.formatUnits(BigInt(Math.round(baseUnits)), decimals).replace(/\.0$/, '');
}

export default function RequestPreviewScreen({ preview, decimals, below }: RequestPreviewScreenProps) {
  const t = useT();
  const steps = [t('paymentRequestIntro.previewStep1'), t('paymentRequestIntro.step2'), t('paymentRequestIntro.step3')];

  return (
    <div className="py-10">
      <div className="w-full max-w-2xl mx-auto px-4">
        <CreateProgressSteps current={1} steps={PUSH_JOURNEY_STEPS} className="mb-8" titlesOnly />
        <div className="mb-5">
          <RequestTermsCard
            amount={wholeUnits(preview.amount, decimals)}
            tokenSymbol={preview.currencySymbol}
            decimals={decimals}
            description={preview.description}
            expiryTimestamp={preview.expiryTimestamp}
            deliveryDisputeWindow={preview.deliveryDisputeWindow}
            payingLabel={preview.sellerEmail ?? preview.sellerAddress}
          />
          {preview.arbiterAddress && (
            <div className="mt-5">
              <CustomArbiterNotice arbiterAddress={preview.arbiterAddress} arbiterEmail={preview.arbiterEmail} />
            </div>
          )}
        </div>

        {below === 'preparing' ? (
          <div className="rounded-2xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 p-6 sm:p-8 text-center">
            <p role="status" className="text-secondary-600 dark:text-secondary-300">{t('push.checkoutPreparing')}</p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 p-6 sm:p-8">
              <div className="text-center">
                <h2 className="text-lg font-medium text-secondary-900 dark:text-white">{t('paymentRequestIntro.signInToPay')}</h2>
                <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-300">{t('paymentRequestIntro.signInToPayBlurb')}</p>
              </div>
              <WalletChoiceCards className="mt-6 mx-auto w-full max-w-md" />
              {/* Where people hesitate: beside the sign-in, not on a screen before it. */}
              <p className="mt-6 text-center text-sm text-secondary-500 dark:text-secondary-400">
                {t('paymentRequestIntro.step1FirstTime')}
              </p>
            </div>
            <div className="mt-5 rounded-2xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 p-6">
              <h2 className="text-base font-semibold text-secondary-900 dark:text-white">{t('paymentRequestIntro.howThisWorks')}</h2>
              <ol className="mt-4 space-y-4">
                {steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 grid place-items-center w-7 h-7 rounded-full bg-secondary-100 dark:bg-secondary-700 text-xs font-semibold text-secondary-700 dark:text-secondary-200">
                      {i + 1}
                    </span>
                    <span className="text-sm text-secondary-600 dark:text-secondary-300 leading-6">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
