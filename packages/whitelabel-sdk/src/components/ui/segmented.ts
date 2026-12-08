/**
 * The look of a small segmented choice (a radiogroup of buttons in a tinted track), shared by every
 * control that offers one: the payout choice in ReleaseDateField and "Who pays the fee?".
 */
export const segmentedTrackClass = 'flex gap-1 rounded-lg bg-secondary-100 dark:bg-secondary-800 p-1';

export const segmentedOptionClass = (selected: boolean) =>
  [
    'flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
    selected
      ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
      : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white',
  ].join(' ');
