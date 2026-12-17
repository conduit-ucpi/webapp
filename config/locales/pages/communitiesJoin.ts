import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /communities/join, the form a group admin sends to get their group's link. The
 * landing page that leads here is /communities (conduit-ucpi/site-content, pages/communities.json).
 * Telegram and Discord are names and are written into the form as they are.
 */
const en = {
  'seo.title': "Get Your Group's Link | Stabledrop for Communities",
  'seo.description': 'Tell us about your Telegram or Discord group. We send you your group link and a message to pin.',

  'eyebrow': 'For communities',
  'heading': "Get your group's link",
  'intro': 'Tell us about your group. We send you your group link and a pinned message you can paste.',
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
  'field.contactEmail.hint': 'We send the link here.',
  'field.payoutTo': "Wallet or email to receive your group's share",
  'field.payoutTo.hint': 'Optional. You can add it later.',
  'honeypot': 'Leave this empty',

  'submit': 'Send me my link',
  'sending': 'Sending…',
  'sent': 'Sent',
  'confirm': 'Thanks. We will email your group link.',
  'fixFirst': 'Fix the highlighted fields first.',
  'failed': 'The request could not be sent. Try again, or email us.',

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
  'seo.description': 'Cuéntanos sobre tu grupo de Telegram o Discord. Te enviamos el enlace de tu grupo y un mensaje para fijar.',

  'eyebrow': 'Para comunidades',
  'heading': 'Obtén el enlace de tu grupo',
  'intro': 'Cuéntanos sobre tu grupo. Te enviamos el enlace de tu grupo y un mensaje fijado que puedes pegar.',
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
  'field.contactEmail.hint': 'Te enviamos el enlace aquí.',
  'field.payoutTo': 'Billetera o correo para recibir la parte de tu grupo',
  'field.payoutTo.hint': 'Opcional. Puedes agregarlo más tarde.',
  'honeypot': 'Deja esto vacío',

  'submit': 'Envíame mi enlace',
  'sending': 'Enviando…',
  'sent': 'Enviado',
  'confirm': 'Gracias. Te enviaremos por correo el enlace de tu grupo.',
  'fixFirst': 'Primero corrige los campos marcados.',
  'failed': 'No se pudo enviar la solicitud. Inténtalo de nuevo o escríbenos.',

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
