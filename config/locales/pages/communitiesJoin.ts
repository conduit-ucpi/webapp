import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /communities/join, the form a group admin sends to get their group's link. The
 * landing page that leads here is /communities (conduit-ucpi/site-content, pages/communities.json).
 * Telegram and Discord are names and are written into the form as they are.
 */
const en = {
  'seo.title': "Get Your Group's Link | Stabledrop for Communities",
  'seo.description': 'Sign up your Telegram or Discord group and get its link and a message to pin, straight away.',

  'eyebrow': 'For communities',
  'heading': "Get your group's link",
  'intro': 'Tell us about your group. You get its link and a message to pin straight away, and a copy by email.',
  'formLabel': 'Group signup',

  'field.groupName': 'Group name',
  'field.platform': 'Platform',
  'field.platform.choose': 'Choose one',
  'field.platform.other': 'Other',
  'field.groupLink': 'Link to the group',
  'field.groupLink.hint': 'For example t.me/yourgroup or discord.gg/yourgroup',
  'field.memberCount': 'Roughly how many members',
  'field.trades': 'What members mostly trade',
  'field.optional': 'Optional',
  'field.contactEmail': 'Your email',
  'field.contactEmail.hint': 'A copy of your link is emailed here.',
  'field.payoutTo': "Wallet or email to receive your group's share",
  'field.payoutTo.hint': 'Optional. You can add it later.',
  'honeypot': 'Leave this empty',

  'submit': 'Send me my link',
  'sending': 'Sending…',
  'sent': 'Done',
  'confirm': "Here is your group's link. We have emailed you a copy.",
  'confirm.notEmailed': "Here is your group's link. We could not email you a copy, so copy it now.",
  'result.link': 'Your group link',
  'result.pinned': 'Message to pin in your group',
  'result.copyLink': 'Copy link',
  'result.copyPinned': 'Copy message',
  'fixFirst': 'Fix the highlighted fields first.',
  'failed': 'Your group could not be signed up. Try again in a minute.',

  'error.groupName.required': "Enter your group's name.",
  'error.platform.required': 'Choose where your group is.',
  'error.groupLink.required': 'Enter a link to your group.',
  'error.groupLink.link': "Enter the group's web address, such as t.me/yourgroup.",
  'error.contactEmail.required': 'Enter your email address, so we can send the link.',
  'error.contactEmail.email': 'Enter a full email address, such as name@example.com.',
  'error.payoutTo.payoutTo': 'Enter a wallet address starting 0x, or an email address.',
  'error.tooLong': 'This is longer than we can take. Shorten it.',
} as const;

const es: PageCatalogue<typeof en> = {
  'seo.title': 'Obtén el enlace de tu grupo | Stabledrop para comunidades',
  'seo.description': 'Registra tu grupo de Telegram o Discord y obtén al instante su enlace y un mensaje para fijar.',

  'eyebrow': 'Para comunidades',
  'heading': 'Obtén el enlace de tu grupo',
  'intro': 'Cuéntanos sobre tu grupo. Recibes al instante su enlace y un mensaje para fijar, y una copia por correo.',
  'formLabel': 'Registro del grupo',

  'field.groupName': 'Nombre del grupo',
  'field.platform': 'Plataforma',
  'field.platform.choose': 'Elige una',
  'field.platform.other': 'Otra',
  'field.groupLink': 'Enlace al grupo',
  'field.groupLink.hint': 'Por ejemplo t.me/tugrupo o discord.gg/tugrupo',
  'field.memberCount': 'Cuántos miembros, más o menos',
  'field.trades': 'Qué intercambian sobre todo los miembros',
  'field.optional': 'Opcional',
  'field.contactEmail': 'Tu correo',
  'field.contactEmail.hint': 'Aquí te llega por correo una copia de tu enlace.',
  'field.payoutTo': 'Billetera o correo para recibir la parte de tu grupo',
  'field.payoutTo.hint': 'Opcional. Puedes agregarlo más tarde.',
  'honeypot': 'Deja esto vacío',

  'submit': 'Envíame mi enlace',
  'sending': 'Enviando…',
  'sent': 'Listo',
  'confirm': 'Este es el enlace de tu grupo. Te enviamos una copia por correo.',
  'confirm.notEmailed': 'Este es el enlace de tu grupo. No pudimos enviarte una copia por correo, así que cópialo ahora.',
  'result.link': 'El enlace de tu grupo',
  'result.pinned': 'Mensaje para fijar en tu grupo',
  'result.copyLink': 'Copiar enlace',
  'result.copyPinned': 'Copiar mensaje',
  'fixFirst': 'Primero corrige los campos marcados.',
  'failed': 'No se pudo registrar tu grupo. Inténtalo de nuevo en un minuto.',

  'error.groupName.required': 'Escribe el nombre de tu grupo.',
  'error.platform.required': 'Elige dónde está tu grupo.',
  'error.groupLink.required': 'Escribe un enlace a tu grupo.',
  'error.groupLink.link': 'Escribe la dirección web del grupo, como t.me/tugrupo.',
  'error.contactEmail.required': 'Escribe tu correo, para que podamos enviarte el enlace.',
  'error.contactEmail.email': 'Escribe un correo completo, como nombre@ejemplo.com.',
  'error.payoutTo.payoutTo': 'Escribe una dirección de billetera que empiece por 0x, o un correo.',
  'error.tooLong': 'Es más largo de lo que podemos aceptar. Acórtalo.',
};

export const useCommunitiesJoinT = createTranslator({ en, es });
export const communitiesJoinEn = en;
export const communitiesJoinEs = es;
