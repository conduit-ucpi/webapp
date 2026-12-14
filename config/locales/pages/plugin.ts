import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * /plugin's own words that are not already in the site catalogue. Its heading, tab labels and the
 * note on the dispute policy are `plugin.*` in config/locales/en.ts and es.ts; the FAQ it shows is
 * config/faq; the legal texts it shows are English only.
 */
const en = {
  'tabs.ariaLabel': 'Tabs',
} as const;

const es: PageCatalogue<typeof en> = {
  'tabs.ariaLabel': 'Pestañas',
};

export const usePluginT = createTranslator({ en, es });
export const pluginEn = en;
export const pluginEs = es;
