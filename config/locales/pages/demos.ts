import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/** The words of /demos. The English is what the page has always shown. */
const en = {
  'seo.title': 'Demo Videos | Conduit UCPI Protected Payment Integrations',
  'seo.description': 'Watch demo videos showing how to integrate protected payments into WordPress WooCommerce and Shopify stores.',

  'hero.label': 'Hero',
  'hero.eyebrow': 'Demos',
  'hero.title': 'See it in action.',
  'hero.subtitle': 'Watch how protected checkout works in WordPress and Shopify.',

  'wordpress.label': 'WordPress demo',
  'wordpress.heading': 'Protected checkout for WooCommerce',
  'wordpress.videoTitle': 'WordPress WooCommerce USDC Payment Plugin Demo',
  'wordpress.cta': 'Get WordPress Plugin',

  'shopify.label': 'Shopify demo',
  'shopify.heading': 'Protected checkout for Shopify',
  'shopify.videoTitle': 'Shopify USDC Payment Integration Demo',
  'shopify.cta': 'Install Shopify Integration',

  'back': 'Back to integrations',
} as const;

const es: PageCatalogue<typeof en> = {
  'seo.title': 'Videos de demostración | Integraciones de pago protegido de Conduit UCPI',
  'seo.description': 'Mira videos de demostración que muestran cómo integrar pagos protegidos en tiendas de WordPress WooCommerce y Shopify.',

  'hero.label': 'Encabezado',
  'hero.eyebrow': 'Demostraciones',
  'hero.title': 'Míralo en acción.',
  'hero.subtitle': 'Mira cómo funciona el checkout protegido en WordPress y Shopify.',

  'wordpress.label': 'Demo de WordPress',
  'wordpress.heading': 'Checkout protegido para WooCommerce',
  'wordpress.videoTitle': 'Demo del plugin de pagos en USDC para WordPress WooCommerce',
  'wordpress.cta': 'Obtener el plugin de WordPress',

  'shopify.label': 'Demo de Shopify',
  'shopify.heading': 'Checkout protegido para Shopify',
  'shopify.videoTitle': 'Demo de la integración de pagos en USDC para Shopify',
  'shopify.cta': 'Instalar la integración de Shopify',

  'back': 'Volver a las integraciones',
};

export const useDemosT = createTranslator({ en, es });
export const demosEn = en;
export const demosEs = es;
