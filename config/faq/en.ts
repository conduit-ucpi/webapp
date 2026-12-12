import { site } from '@/lib/content/site';
import type { FaqContent } from './types';

/**
 * The /faq page in English: the source every other language follows. See ./types.ts.
 *
 * The words are not here. They are site/faq.en.json in conduit-ucpi/site-content (lib/content/site.ts).
 */
export const faqEn: FaqContent = site.faq.en;
