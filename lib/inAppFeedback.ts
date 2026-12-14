/**
 * The feedback form on every page: what it checks before sending and what it sends.
 *
 * Pure, so the form and its tests agree. The checks here are only fast feedback for the person
 * typing; emailservice makes the same checks and is the one that decides.
 */

/** emailservice's own limit (InAppFeedbackService.MAX_MESSAGE). */
export const MAX_MESSAGE = 5000;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

export interface FeedbackDraft {
  contactEmail: string;
  message: string;
}

export type FeedbackProblem = 'emailError' | 'messageError' | 'messageTooLong';

export function validateFeedback(draft: FeedbackDraft): Partial<Record<keyof FeedbackDraft, FeedbackProblem>> {
  const problems: Partial<Record<keyof FeedbackDraft, FeedbackProblem>> = {};
  if (!EMAIL.test(draft.contactEmail.trim())) problems.contactEmail = 'emailError';
  const message = draft.message.trim();
  if (!message) problems.message = 'messageError';
  else if (message.length > MAX_MESSAGE) problems.message = 'messageTooLong';
  return problems;
}

/**
 * The body for POST /api/in-app-feedback. No recipient (emailservice fixes it) and no account:
 * the server looks up who is signed in itself, so the browser cannot claim to be anyone.
 */
export function buildFeedbackPayload(draft: FeedbackDraft, pageUrl: string) {
  return {
    contactEmail: draft.contactEmail.trim(),
    message: draft.message.trim(),
    pageUrl,
  };
}

/**
 * The call-back request offered on the pay and create screens. It travels as an ordinary feedback
 * message (same route, same inbox), with the number written at the top, so emailservice needs no
 * new field. The email is still required: it is that endpoint's reply address, and our fallback.
 */
export interface CallbackDraft extends FeedbackDraft {
  phone: string;
}

export type CallbackProblem = FeedbackProblem | 'phoneError';

/** Room left in emailservice's limit for what they write, after the heading and the number. */
export const MAX_CALLBACK_MESSAGE = MAX_MESSAGE - 200;

/** Digits with the usual separators, 7 to 15 digits (E.164's longest). */
export function isPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed) || trimmed.length > 30) return false;
  const digits = trimmed.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}

/** What they write is optional here: the number is the point. */
export function validateCallback(draft: CallbackDraft): Partial<Record<keyof CallbackDraft, CallbackProblem>> {
  const problems: Partial<Record<keyof CallbackDraft, CallbackProblem>> = {};
  if (!isPhoneNumber(draft.phone)) problems.phone = 'phoneError';
  if (!EMAIL.test(draft.contactEmail.trim())) problems.contactEmail = 'emailError';
  if (draft.message.trim().length > MAX_CALLBACK_MESSAGE) problems.message = 'messageTooLong';
  return problems;
}

export function buildCallbackPayload(draft: CallbackDraft, pageUrl: string) {
  const note = draft.message.trim();
  return {
    contactEmail: draft.contactEmail.trim(),
    message: `CALL-BACK REQUEST\nPlease call: ${draft.phone.trim()}${note ? `\n\n${note}` : ''}`,
    pageUrl,
  };
}
