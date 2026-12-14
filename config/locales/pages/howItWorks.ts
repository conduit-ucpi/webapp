import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /how-it-works and of the demonstration it draws
 * (components/landing/InteractiveDemo.tsx). The English is what the page has always shown.
 */
const en = {
  'seo.title': 'How It Works - See a Protected Payment in Action',
  'seo.description':
    'Watch how Stabledrop protects buyers and sellers with time-delayed smart contract payments. Step-by-step walkthrough of a real transaction.',
  'seo.keywords':
    'escrow tutorial, how escrow works, smart contract payment, buyer protection demo, secure payment walkthrough',

  'cta.prompt': 'Ready to try it yourself?',
  'cta.getStarted': 'Get Started',
  'cta.faq': 'Read the FAQ',

  'demo.title': 'Watch a Transaction in 30 Seconds',
  'demo.subtitle': 'Follow Sarah and John through a real transaction to see how secure payments work',

  'demo.step1.title': 'Sarah creates payment request',
  'demo.step1.description':
    'Sarah is selling her laptop for $800. She creates a payment request with a 7-day delivery window.',
  'demo.step1.action': 'Create Request',
  'demo.step1.item': 'Laptop Sale',
  'demo.step1.terms': '$800 • 7 days delivery',

  'demo.step2.title': 'John puts money in secure trust',
  'demo.step2.description':
    "John wants the laptop. He deposits $800 into a protected payment - money doesn't go to Sarah yet.",
  'demo.step2.action': 'Fund Payment',
  'demo.step2.protected': 'Protected Payment',

  'demo.step3.title': 'Sarah ships the laptop',
  'demo.step3.description': 'Sarah sees the payment is secured and ships the laptop to John with tracking.',
  'demo.step3.action': 'Ship Item',
  'demo.step3.shipped': 'Laptop Shipped',
  'demo.step3.tracking': 'Tracking: #TRK123456',
  'demo.step3.stillProtected': 'Funds Still Protected',

  'demo.step4.title': 'Automatic payment after 7 days',
  'demo.step4.description':
    "Time's up! John received the laptop and didn't dispute. Sarah automatically gets paid.",
  'demo.step4.action': 'Auto Release',
  'demo.step4.released': 'Payment Released',
  'demo.step4.paid': 'Sarah gets paid!',
  'demo.step4.complete': 'Transaction complete',

  'demo.try.prompt': 'Want to try it yourself? Create a test payment with just $0.001',
  'demo.try.button': 'Start Free Test',
} as const;

const es: PageCatalogue<typeof en> = {
  'seo.title': 'Cómo funciona - Mira un pago protegido en acción',
  'seo.description':
    'Mira cómo Stabledrop protege a compradores y vendedores con pagos de contrato inteligente con liberación diferida. Recorrido paso a paso de una transacción real.',
  'seo.keywords':
    'tutorial de pago protegido, cómo funciona un pago protegido, pago con contrato inteligente, demostración de protección al comprador, recorrido de pago seguro',

  'cta.prompt': '¿Listo para probarlo tú mismo?',
  'cta.getStarted': 'Comenzar',
  'cta.faq': 'Leer las preguntas frecuentes',

  'demo.title': 'Mira una transacción en 30 segundos',
  'demo.subtitle': 'Sigue a Sarah y John en una transacción real para ver cómo funcionan los pagos seguros',

  'demo.step1.title': 'Sarah crea una solicitud de pago',
  'demo.step1.description':
    'Sarah vende su laptop por $800. Crea una solicitud de pago con un plazo de entrega de 7 días.',
  'demo.step1.action': 'Crear solicitud',
  'demo.step1.item': 'Venta de laptop',
  'demo.step1.terms': '$800 • 7 días de entrega',

  'demo.step2.title': 'John pone el dinero en resguardo seguro',
  'demo.step2.description':
    'John quiere la laptop. Deposita $800 en un pago protegido - el dinero todavía no llega a Sarah.',
  'demo.step2.action': 'Fondear el pago',
  'demo.step2.protected': 'Pago protegido',

  'demo.step3.title': 'Sarah envía la laptop',
  'demo.step3.description':
    'Sarah ve que el pago está asegurado y le envía la laptop a John con número de seguimiento.',
  'demo.step3.action': 'Enviar artículo',
  'demo.step3.shipped': 'Laptop enviada',
  'demo.step3.tracking': 'Seguimiento: #TRK123456',
  'demo.step3.stillProtected': 'Fondos aún protegidos',

  'demo.step4.title': 'Pago automático después de 7 días',
  'demo.step4.description':
    '¡Se acabó el tiempo! John recibió la laptop y no abrió una disputa. Sarah cobra automáticamente.',
  'demo.step4.action': 'Liberación automática',
  'demo.step4.released': 'Pago liberado',
  'demo.step4.paid': '¡Sarah cobra!',
  'demo.step4.complete': 'Transacción completada',

  'demo.try.prompt': '¿Quieres probarlo tú mismo? Crea un pago de prueba con solo $0.001',
  'demo.try.button': 'Iniciar prueba gratis',
};

export const useHowItWorksT = createTranslator({ en, es });
export const howItWorksEn = en;
export const howItWorksEs = es;
