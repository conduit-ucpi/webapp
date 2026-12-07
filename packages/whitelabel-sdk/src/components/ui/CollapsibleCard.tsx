import { useEffect, useState, type ReactNode } from 'react';
import { useT } from '../../i18n';

interface CollapsibleCardProps {
  /** The section's id: its jump link (#id) opens it again. */
  id: string;
  heading: string;
  /** The card's own classes, as the page styles its other sections. */
  className: string;
  headingClassName: string;
  /** Beside the button in the header, shown only while open (a picker for what is inside, say). */
  headerExtra?: ReactNode;
  children: ReactNode;
}

/**
 * A section of a page that can be hidden down to its heading, to get past it to what is underneath.
 *
 * ⚠️ OPEN EVERY TIME THE PAGE IS OPENED. Nothing is remembered: a section the buyer hid last time
 *    is not missing this time. The button says what it does in words ("Hide", "Show"), not only an
 *    arrow, so it is seen. Following the section's own jump link (#id) opens it again.
 *
 * ⚠️ HIDDEN, NOT REMOVED. What is inside stays mounted while hidden: a purchase window opened from
 *    it keeps reporting back to the page.
 */
export default function CollapsibleCard({ id, heading, className, headingClassName, headerExtra, children }: CollapsibleCardProps) {
  const t = useT();
  const [open, setOpen] = useState(true);
  const headingId = `${id}-heading`;
  const bodyId = `${id}-body`;

  useEffect(() => {
    const openIfJumpedTo = () => {
      if (window.location.hash === `#${id}`) setOpen(true);
    };
    window.addEventListener('hashchange', openIfJumpedTo);
    return () => window.removeEventListener('hashchange', openIfJumpedTo);
  }, [id]);

  return (
    <section id={id} className={className} aria-labelledby={headingId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id={headingId} className={headingClassName}>{heading}</h2>
        <div className="flex items-center gap-2">
          {open && headerExtra}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={bodyId}
            className="inline-flex items-center gap-1 rounded-full border border-secondary-300 dark:border-secondary-600 px-3 py-1.5 text-sm font-medium text-secondary-700 dark:text-secondary-200 hover:border-primary-500"
          >
            {open ? t('collapsibleCard.hide') : t('collapsibleCard.show')}
            <span className="sr-only"> {heading}</span>
            <svg
              className={`h-4 w-4 transform transition-transform ${open ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
