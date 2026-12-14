import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /email-verification and of the pages that have moved (components/MovedPage and the
 * names /b2b, /p2p, /merchant, /a and /b give it). The English is what they have always shown.
 */
const en = {
  'emailVerification.title': 'Verify an email address',
  'emailVerification.linking': 'Linking to wallet {wallet}',

  'moved.sentence': 'This page has moved to {link}.',
  'moved.label.home': 'Stabledrop',
  'moved.label.business': 'Stabledrop for business',
  'moved.label.p2p': 'Private deals',
  'moved.label.merchants': 'Stabledrop for merchants',
} as const;

const es: PageCatalogue<typeof en> = {
  'emailVerification.title': 'Verifica una dirección de correo',
  'emailVerification.linking': 'Se vinculará a la billetera {wallet}',

  'moved.sentence': 'Esta página se movió a {link}.',
  'moved.label.home': 'Stabledrop',
  'moved.label.business': 'Stabledrop para empresas',
  'moved.label.p2p': 'Tratos privados',
  'moved.label.merchants': 'Stabledrop para comercios',
};

export const useMiscT = createTranslator({ en, es });
export const miscEn = en;
export const miscEs = es;
