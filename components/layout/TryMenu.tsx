import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/apiFetch';
import { usePageT } from '@/config/locales';
import { TRY_CHOICES, TRY_DESTINATIONS, TryChoice, TryPlace } from '@/lib/tryChoices';
import { itemClass, panelClass } from './navStyles';
import { useDismiss } from './useDismiss';

interface Props {
  /** The button's words: "Try Stabledrop" (in the header, "Try <partner>" on a partner's pages). */
  label: string;
  /** Where it sits, for the log line. */
  place: TryPlace;
  /** The button's look. */
  className: string;
  /** Classes on the wrapper, such as flex-1 in the mobile menu. */
  wrapperClassName?: string;
  /** Which edge the list lines up with: right at the end of the header bar. */
  align?: 'left' | 'right';
  /** After a choice, such as closing the mobile menu. */
  onChoose?: () => void;
}

/** Tells the server what was chosen. Fire and forget: the visitor is already on their way. */
function logChoice(choice: TryChoice, place: TryPlace): void {
  apiFetch('/api/telemetry/try-choice', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ choice, place, page: window.location.pathname }),
  }).catch(() => {
    // Unrecorded.
  });
}

/**
 * The way in for a visitor who is not signed in: a button that opens six choices. Checkout goes to
 * /plugins, Liquidity to /liquidity, the rest to the dashboard, which signs them in (lib/tryChoices). Every choice
 * is logged (pages/api/telemetry/try-choice.ts) so we learn what visitors came for.
 */
export default function TryMenu({ label, place, className, wrapperClassName = '', align = 'left', onChoose }: Props) {
  const t = usePageT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const shut = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, shut);

  return (
    <div ref={ref} className={`relative inline-flex ${wrapperClassName}`}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${className} w-full`}>
        {label}
      </button>
      {open && (
        <div role="menu" aria-label={label} className={`${panelClass} ${align === 'right' ? 'right-0' : 'left-0'} w-48`}>
          {TRY_CHOICES.map((choice) => (
            <Link
              key={choice}
              role="menuitem"
              href={TRY_DESTINATIONS[choice]}
              className={itemClass}
              onClick={() => {
                logChoice(choice, place);
                setOpen(false);
                onChoose?.();
              }}
            >
              {t(`try.${choice}`)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
