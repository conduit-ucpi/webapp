import { useId } from 'react';
import { useT } from '../../i18n';
import { segmentedOptionClass, segmentedTrackClass } from '../ui/segmented';

/** Who the fee is taken from, as the person filling in the form sees it. */
export type FeePayer = 'me' | 'them';

/**
 * "Who pays the fee?": me or them, from the point of view of whoever fills in the form (the seller
 * on /create, the payer on /pay). Presentation only: what each choice does to the amount is the
 * page's, and the figures come from the factory (useFeeQuote).
 */
export default function FeePayerToggle({ value, onChange }: { value: FeePayer; onChange: (value: FeePayer) => void }) {
  const t = useT();
  const labelId = useId();
  return (
    <div className="mt-3 flex items-center justify-between gap-4">
      <span id={labelId} className="text-sm text-secondary-600 dark:text-secondary-300">
        {t('feePayer.label')}
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className={`w-44 shrink-0 ${segmentedTrackClass}`}>
        {(['me', 'them'] as const).map((choice) => (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={value === choice}
            onClick={() => onChange(choice)}
            className={segmentedOptionClass(value === choice)}
          >
            {t(choice === 'me' ? 'feePayer.me' : 'feePayer.them')}
          </button>
        ))}
      </div>
    </div>
  );
}
