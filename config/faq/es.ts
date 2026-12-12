import { site } from '@/lib/content/site';
import type { FaqContent } from './types';

/**
 * The /faq page in Spanish (Latin American), shown when the locale is es: a Spanish-language brand,
 * or ?lang=es. See ./types.ts.
 *
 * The words are not here. They are site/faq.es.json in conduit-ucpi/site-content (lib/content/site.ts).
 */
export const faqEs: FaqContent = site.faq.es;
