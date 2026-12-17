import type { ReactNode } from 'react';

/** The look of a text input, select or textarea in our forms (/white-label, /communities/join). */
export const formInputClass =
  'w-full rounded-md border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500';

/** A labelled field with its hint, or its error in place of the hint. The error's id is `${id}-error`. */
export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-1">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">{hint}</p>
      ) : null}
    </div>
  );
}
