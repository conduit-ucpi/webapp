import type { JourneyStep } from './CreateProgressSteps';

/**
 * The paying journey's steps: PayPage's, and /contract-pay's signed-out preview, which shows the
 * same steps in the same place so signing in moves nothing.
 */
export const PUSH_JOURNEY_STEPS: JourneyStep[] = [
  { titleKey: 'push.step.details.title', detailKey: 'push.step.details.detail' },
  { titleKey: 'push.step.confirm.title', detailKey: 'push.step.confirm.detail' },
  { titleKey: 'push.step.done.title', detailKey: 'push.step.done.detail' },
];
