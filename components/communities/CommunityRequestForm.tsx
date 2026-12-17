import { useMemo, useState, type ChangeEvent } from 'react';
import { apiFetch } from '@/lib/apiFetch';
import { FormField, formInputClass } from '@/components/forms/FormField';
import { CopyButton } from '@/components/developer/CopySnippets';
import { useCommunitiesJoinT } from '@/config/locales/pages/communitiesJoin';
import {
  EMPTY_COMMUNITY_REQUEST,
  buildCommunityPayload,
  validateCommunityRequest,
  type CommunityRequest,
  type ProblemCode,
} from '@/lib/communityRequest';

/*
 * The /communities/join form: a group admin signs their group up through /api/community-request
 * (communitiesservice), and gets the group's link and the message to pin at once, each with a copy
 * button. What is required, and what is sent, is lib/communityRequest.ts, which the route checks
 * again.
 */

interface SignedUp {
  link: string;
  pinnedMessage: string;
  emailed: boolean;
}
type SendState = { kind: 'idle' } | { kind: 'sending' } | ({ kind: 'sent' } & SignedUp) | { kind: 'failed'; message: string };
type Key = keyof CommunityRequest;

export default function CommunityRequestForm() {
  const t = useCommunitiesJoinT();
  const [req, setReq] = useState<CommunityRequest>(EMPTY_COMMUNITY_REQUEST);
  const [website, setWebsite] = useState('');
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [triedToSend, setTriedToSend] = useState(false);
  const [state, setState] = useState<SendState>({ kind: 'idle' });

  const problems = useMemo(() => validateCommunityRequest(req), [req]);
  const ready = Object.keys(problems).length === 0;

  const words = (key: Key, code: ProblemCode): string => {
    if (code === 'tooLong') return t('error.tooLong');
    switch (`${key}.${code}`) {
      case 'groupName.required': return t('error.groupName.required');
      case 'platform.required': return t('error.platform.required');
      case 'groupLink.required': return t('error.groupLink.required');
      case 'groupLink.link': return t('error.groupLink.link');
      case 'contactEmail.required': return t('error.contactEmail.required');
      case 'contactEmail.email': return t('error.contactEmail.email');
      default: return t('error.payoutTo.payoutTo');
    }
  };
  const errorFor = (key: Key) => {
    const code = problems[key];
    return code && (touched[key] || triedToSend) ? words(key, code) : undefined;
  };
  const props = (key: Key) => ({
    id: `community-${key}`,
    name: key,
    className: formInputClass,
    value: req[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setReq((r) => ({ ...r, [key]: e.target.value })),
    onBlur: () => setTouched((s) => ({ ...s, [key]: true })),
    'aria-invalid': !!errorFor(key),
    'aria-describedby': errorFor(key) ? `community-${key}-error` : undefined,
  });

  const send = async () => {
    setTriedToSend(true);
    if (!ready || state.kind === 'sending') return;
    setState({ kind: 'sending' });
    try {
      const response = await apiFetch('/api/community-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buildCommunityPayload(req), website }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && typeof body.link === 'string' && typeof body.pinnedMessage === 'string') {
        return setState({ kind: 'sent', link: body.link, pinnedMessage: body.pinnedMessage, emailed: body.emailed === true });
      }
      setState({ kind: 'failed', message: body.error || t('failed') });
    } catch {
      setState({ kind: 'failed', message: t('failed') });
    }
  };

  return (
    <form
      aria-label={t('formLabel')}
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField id="community-groupName" label={t('field.groupName')} error={errorFor('groupName')}>
          <input {...props('groupName')} />
        </FormField>
        <FormField id="community-platform" label={t('field.platform')} error={errorFor('platform')}>
          <select {...props('platform')}>
            <option value="">{t('field.platform.choose')}</option>
            <option value="telegram">{'Telegram'}</option>
            <option value="discord">{'Discord'}</option>
            <option value="other">{t('field.platform.other')}</option>
          </select>
        </FormField>
        <FormField id="community-groupLink" label={t('field.groupLink')} hint={t('field.groupLink.hint')} error={errorFor('groupLink')}>
          <input {...props('groupLink')} inputMode="url" />
        </FormField>
        <FormField id="community-memberCount" label={t('field.memberCount')} hint={t('field.optional')} error={errorFor('memberCount')}>
          <input {...props('memberCount')} />
        </FormField>
      </div>
      <FormField id="community-trades" label={t('field.trades')} hint={t('field.optional')} error={errorFor('trades')}>
        <textarea {...props('trades')} rows={3} />
      </FormField>
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField id="community-contactEmail" label={t('field.contactEmail')} hint={t('field.contactEmail.hint')} error={errorFor('contactEmail')}>
          <input {...props('contactEmail')} type="email" autoComplete="email" />
        </FormField>
        <FormField id="community-payoutTo" label={t('field.payoutTo')} hint={t('field.payoutTo.hint')} error={errorFor('payoutTo')}>
          <input {...props('payoutTo')} />
        </FormField>
      </div>

      {/* The honeypot: off screen, out of the tab order and hidden from screen readers, so only a bot fills it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="community-website">{t('honeypot')}</label>
        <input id="community-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <button type="submit" disabled={state.kind === 'sending' || state.kind === 'sent'} className="rounded-md bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2 disabled:opacity-60">
        {state.kind === 'sending' ? t('sending') : state.kind === 'sent' ? t('sent') : t('submit')}
      </button>
      {triedToSend && !ready && state.kind !== 'sending' && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{t('fixFirst')}</p>
      )}
      {state.kind === 'sent' && (
        <section aria-label={t('result.link')} className="space-y-4 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 p-4">
          <p role="status" className="text-sm font-medium text-teal-800 dark:text-teal-200">
            {t(state.emailed ? 'confirm' : 'confirm.notEmailed')}
          </p>
          <FormField id="community-result-link" label={t('result.link')}>
            <div className="flex gap-2">
              <input id="community-result-link" readOnly value={state.link} className={formInputClass} onFocus={(e) => e.target.select()} />
              <CopyButton text={state.link} label={t('result.copyLink')} />
            </div>
          </FormField>
          <FormField id="community-result-pinned" label={t('result.pinned')}>
            <div className="flex gap-2 items-start">
              <textarea id="community-result-pinned" readOnly rows={4} value={state.pinnedMessage} className={formInputClass} onFocus={(e) => e.target.select()} />
              <CopyButton text={state.pinnedMessage} label={t('result.copyPinned')} />
            </div>
          </FormField>
        </section>
      )}
      {state.kind === 'failed' && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{state.message}</p>
      )}
    </form>
  );
}
