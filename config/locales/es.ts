import type { PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';
import type { pagesEn } from './en';
import { site } from '@/lib/content/site';

/**
 * Spanish (Latin American) for this deployment's own pages.
 *
 * Same register as the SDK catalogue, so the two do not read as different
 * voices on one screen: second person informal ("tú"), "billetera" rather than
 * "cartera", "pago protegido" for escrow ("escrow", and its translation "depósito
 * en garantía", is a licensed term in some jurisdictions).
 *
 * ⚠️ Written without a native reviewer. Have a native speaker from the target
 *    market read this before it goes in front of customers — COBRO's own site
 *    is the register to match.
 */
export const pagesEs: PageCatalogue<typeof pagesEn> = {
  // /integrate — la guía de integración. El código, los nombres de campo y los
  // identificadores se quedan en la página sin traducir.
  'integrate.seo.title':
    'Guía de integración — Agrega un checkout con stablecoins a tu sitio web | {siteName}',
  'integrate.seo.description':
    'Agrega pagos protegidos con stablecoins a tu sitio web en minutos. Sin backend. Comisión del 1 %, protección de pagos y soporte para webhooks.',
  'integrate.seo.keywords':
    'integrar pagos cripto, widget de checkout USDC, integración de pagos con stablecoins, checkout con depósito en garantía, aceptar pagos cripto en tu sitio web',

  'integrate.copy': 'Copiar',
  'integrate.copied': 'Copiado al portapapeles',
  'integrate.yes': 'Sí',
  'integrate.no': 'No',
  'integrate.apiReference': 'Referencia de la API',
  'integrate.col.option': 'Opción',
  'integrate.col.parameter': 'Parámetro',
  'integrate.col.field': 'Campo',
  'integrate.col.type': 'Tipo',
  'integrate.col.required': 'Obligatorio',
  'integrate.col.default': 'Valor predeterminado',
  'integrate.col.description': 'Descripción',
  'integrate.col.meaning': 'Significado',

  'integrate.hero.ariaLabel': 'Portada',
  'integrate.hero.eyebrow': 'Guía de integración',
  'integrate.hero.title': 'Agrega un checkout con stablecoins a tu sitio web.',
  'integrate.hero.subtitle':
    'Incluye un script, configura tu billetera y empieza a aceptar pagos. El botón no necesita backend; antes de entregar un pedido, comprueba el pago desde tu servidor.',
  'integrate.hero.setup': 'Configuración en 3 pasos',
  'integrate.hero.noBackend':
    'El botón no necesita backend',
  'integrate.hero.webhooks': 'Soporte para webhooks',
  'integrate.hero.liveDemo': 'Demo en vivo',

  'integrate.quick.eyebrow': 'Inicio rápido',
  'integrate.quick.title': 'Tres pasos para empezar a aceptar pagos.',
  'integrate.quick.subtitle':
    'El botón no necesita backend: agrega el script, configura tu billetera y crea botones de pago. Entrega los pedidos solo después de que tu servidor compruebe el pago en /api/results.',
  'integrate.quick.step1.title': 'Incluye el script',
  'integrate.quick.step1.body': 'Agrega esta línea justo antes de la etiqueta de cierre {tag}.',
  'integrate.quick.step2.title': 'Inicializa con tu billetera',
  'integrate.quick.step2.body': 'Configura el checkout con la dirección de tu billetera de comercio.',
  'integrate.quick.step3.title': 'Agrega botones de pago',
  'integrate.quick.step3.body': 'Crea botones que abran el checkout.',

  'integrate.modes.eyebrow': 'Modos de visualización',
  'integrate.modes.title': 'Elige cómo se muestra el checkout.',
  'integrate.modes.tab.popup': 'Ventana emergente',
  'integrate.modes.tab.redirect': 'Redirección completa',
  'integrate.modes.popup.title': 'Ventana emergente',
  'integrate.modes.popup.body':
    'Se abre en una ventana emergente centrada. Ideal para interrumpir lo menos posible la experiencia de compra.',
  'integrate.modes.redirect.title': 'Redirección completa',
  'integrate.modes.redirect.body':
    'Redirige a la página de checkout. Ideal para dispositivos móviles y flujos de un solo producto.',

  'integrate.examples.eyebrow': 'Ejemplos',
  'integrate.examples.title': 'Patrones de integración comunes.',
  'integrate.examples.tab.basic': 'Pago básico',
  'integrate.examples.tab.extended': 'Protección extendida',
  'integrate.examples.tab.custom': 'Monto personalizado',
  'integrate.examples.tab.usdt': 'Pago en USDT',
  'integrate.examples.basic.title': 'Pago básico de un producto',
  'integrate.examples.basic.body':
    'Checkout sencillo para un solo producto, con seguimiento del pedido.',
  'integrate.examples.extended.title': 'Protección extendida para el comprador',
  'integrate.examples.extended.body':
    'Define un periodo de protección más largo para servicios o artículos de alto valor.',
  'integrate.examples.custom.title': 'Monto personalizado (donaciones, propinas)',
  'integrate.examples.custom.body': 'Deja que el usuario ingrese su propio monto antes del checkout.',
  'integrate.examples.usdt.title': 'Acepta USDT en lugar de USDC',
  'integrate.examples.usdt.body': 'Cambia el token predeterminado en cada pago.',

  'integrate.reference.ariaLabel': 'Referencia de configuración',
  'integrate.reference.eyebrow': 'Referencia',
  'integrate.reference.title': 'Opciones de configuración.',
  'integrate.init.sellerAddress': 'La dirección de tu billetera para recibir pagos',
  'integrate.init.baseUrl':
    'El sitio donde se abre el checkout: https://stabledrop.me, o el sitio propio de un socio white-label. El script no arranca sin él.',
  'integrate.init.brand':
    'El id de marca de un socio white-label: el checkout muestra su marca y los pagos se le atribuyen',
  'integrate.init.webhookUrl':
    'Donde nuestro servidor envía por POST payment_funded cuando un pago recibe los fondos, para cada open() que no dé su propio webhookUrl. Esta página también envía ahí una copia desde el navegador del comprador mientras sigue en ella; esa copia no tiene event y no es la que sirve para entregar pedidos',
  'integrate.init.webhookSecret':
    'Secreto HMAC opcional que firma ese POST del navegador. Se define en el navegador, así que confirma con /api/results antes de entregar el pedido',
  'integrate.init.tokenSymbol': "'USDC' o 'USDT'",
  'integrate.init.expiryDays':
    'Días desde ahora hasta la fecha de cobro, cuando el vendedor cobra si no hay disputa',
  'integrate.init.mode': "'popup' o 'redirect'",
  'integrate.init.onSuccess':
    'Se llama cuando el pago está verificado (ver Callbacks)',
  'integrate.init.onError':
    'Se llama con un mensaje cuando el pago falla',
  'integrate.init.onCancel':
    'Se llama sin argumentos cuando el comprador cancela',
  'integrate.callbacks.title':
    'Callbacks',
  'integrate.callbacks.onSuccess':
    'El pago, después de que el script lo consultó y lo comparó con lo que pediste. Trae estos campos; tu propio id de pedido no está entre ellos, así que guárdalo en tu página.',
  'integrate.callbacks.onError':
    'Un mensaje que dice qué falló, como texto. El checkout sigue abierto, así que el comprador puede intentarlo de nuevo.',
  'integrate.callbacks.onCancel':
    'Sin argumentos. El comprador cerró el checkout sin pagar.',
  'integrate.callbacks.redirect':
    'En modo redirect no se llama a ninguno: el comprador sale de tu página y, después de pagar o cancelar, vuelve a la página de donde vino. Conoce el resultado por tu webhook o consultando {results}.',
  'integrate.open.amount': "Monto del pago (p. ej., '50.00')",
  'integrate.open.description': 'Descripción del pago (máx. 160 caracteres)',
  'integrate.open.orderId':
    'Tu referencia de pedido: hasta 64 letras, dígitos y . _ : # / -. Se devuelve en el webhook',
  'integrate.open.email': 'Correo electrónico del cliente',
  'integrate.open.tokenSymbol': 'Cambia el token predeterminado para este pago',
  'integrate.open.expiryDays': 'Cambia el vencimiento predeterminado',
  'integrate.open.webhookUrl':
    'Donde nuestro servidor envía payment_funded por POST cuando este pago recibe los fondos, aunque el comprador haya cerrado la página (https)',
  'integrate.open.metadata': 'Metadatos personalizados que se incluyen',

  'integrate.server.ariaLabel': 'Pagos desde el servidor',
  'integrate.server.eyebrow': 'Desde el servidor',
  'integrate.server.title': 'Sin script: prepara, fondea, liquida.',
  'integrate.server.intro':
    'Si tienes un backend, puedes omitir el script de checkout. Llama a {prepare} con las condiciones; la respuesta te dice a dónde va el dinero, cómo fondearlo, un enlace que abre el pago para tu cliente y la solicitud exacta que crea el pago protegido una vez recibido el dinero. Envía con ella tu código de acceso gratis (obtén el tuyo en /myAPIAccessCode, toma un minuto).',
  'integrate.server.step1.title': 'Prepara el pago',
  'integrate.server.step1.body':
    'Los montos están en las unidades base del token (1 USDC = 1000000). El vendedor y el comprador pueden ser billeteras o correos electrónicos; el comprador es quien puede abrir una disputa.',
  'integrate.server.step1.response':
    'La respuesta, recortada:',
  'integrate.server.step2.title': 'Recibe el pago',
  'integrate.server.step2.body':
    'Envía a tu cliente {payLink} (o un código QR de ese enlace): abre exactamente este pago, y puede pagar con billetera, tarjeta o transferencia. O fondea tú mismo {escrowAddress} usando {fundByTransfer}.',
  'integrate.server.step3.title': 'Liquida',
  'integrate.server.step3.body':
    'Cuando el dinero haya llegado, envía sin cambios la solicitud del bloque {settle} de la respuesta: {settleRequest}. Crea el pago protegido y devuelve un recibo firmado. Si la envías demasiado pronto, te dice cuánto tiene la dirección y no gasta nada; si nunca la envías, un pago fondeado se activa de todos modos en unos 30 minutos.',
  'integrate.server.step3.reference': 'Cada campo está descrito en la {link}.',
  'integrate.server.step3.response':
    'Responde con {receipt}, el recibo AP2 firmado como JWT compacto, y {claims}, los mismos datos decodificados. Verifica el JWT con la clave en {jwks}, tomada del propio iss del recibo. El bloque del pago contiene:',
  'integrate.receipt.state':
    'El estado del pago cuando se emitió el recibo',
  'integrate.receipt.escrow_account':
    'La dirección del contrato de pago',
  'integrate.receipt.token_amount':
    'Lo que recibirá el vendedor, en unidades base del token',
  'integrate.receipt.creator_fee':
    'La comisión, en unidades base del token. token_amount más creator_fee es el monto pagado',
  'integrate.receipt.nominal_buyer_account':
    'El comprador: quien puede disputar y recibe un reembolso',
  'integrate.receipt.seller_account':
    'El vendedor: a quien se paga',
  'integrate.receipt.dispute_window_closes_at':
    'La fecha de cobro (expiry_timestamp), en segundos Unix. En modo entrega, el respaldo',
  'integrate.receipt.delivery_dispute_window_seconds':
    'Solo en modo entrega: segundos que tiene el comprador para disputar después de que el vendedor marca el pago como entregado',
  'integrate.receipt.status_url':
    'Dónde se lee el estado actual del pago',
  'integrate.receipt.contract_id':
    'El id que se envía a status_url como contractid',
  'integrate.receipt.manage_url':
    'Adónde va una persona para actuar sobre el pago',

  'integrate.webhook.ariaLabel': 'Integración con webhooks',
  'integrate.webhook.eyebrow': 'Integración con el backend',
  'integrate.webhook.title': 'Entrega de pedidos basada en webhooks.',
  'integrate.webhook.intro':
    'Recibe un aviso cuando un pago recibe los fondos y luego confírmalo tú mismo. Nuestro servidor envía el webhook; {results} es la fuente de verdad, y es un endpoint público que puedes consultar desde tu servidor sin clave y sin configuración.',
  'integrate.webhook.step1.title': 'Configura el SDK con un webhook',
  'integrate.webhook.step1.body':
    'Pasa webhookUrl y orderId a open(). Se guardan con el pago, y nuestro servidor envía un POST a la URL cuando el pago recibe los fondos, aunque el comprador haya cerrado la página, y reintenta una entrega que falla. El webhook solo te dice que mires. Debes tener un proceso que compruebe la billetera pagada, el monto, el estado y la fecha de pago antes de enviar cualquier pedido; el paso 2 muestra uno. Un webhookUrl dado a init() se usa para cada open() que no dé el suyo. La página también envía una copia del pago a esa URL desde el navegador del comprador mientras sigue en ella; esa copia no tiene el campo event: respóndela y no entregues pedidos con ella.',
  'integrate.webhook.step2.title': 'Confírmalo y luego entrega',
  'integrate.webhook.step2.body':
    'Pregunta a {results} qué pasó realmente antes de enviar cualquier cosa. Lee el mismo registro que consulta el checkout, así que confirma el monto, la moneda y a quién se pagó; y una solicitud que nunca llega no cambia nada. Todo aquello con lo que se abrió el checkout pasó por el navegador del comprador, así que comprueba las cuatro cosas: la billetera pagada es la tuya, el monto es el del pedido, el estado es uno con fondos y la fecha de pago no es posterior a la que pediste.',
  'integrate.webhook.step3.title': 'Verifica un pago tú mismo',
  'integrate.webhook.step3.body':
    'La misma consulta, por sí sola. Pública, sin autenticación, sin clave que solicitar: dale un {contractid} y te dice qué se pagó y a quién. Útil para conciliaciones, para soporte y para volver a procesar cualquier cosa que un webhook no haya entregado.',
  'integrate.webhook.step3.openapi':
    'El esquema completo de la solicitud y la respuesta está publicado como documento OpenAPI: {link}. Apunta tus herramientas de OpenAPI a él para generar un cliente.',
  'integrate.webhook.step3.response': 'Respuesta:',
  'integrate.webhook.payloadTitle': 'Payload del webhook',
  'integrate.webhook.payloadBody':
    'Lo que nuestro servidor envía por POST cuando el pago recibe los fondos. {orderId} es el tuyo, como texto. {transactionHash} es null cuando no se conoce. {check} dice dónde consultar el pago: hazlo antes de entregar el pedido. Envía {recordId} a /api/results como {contractid}; {contractId} es un identificador en la cadena, no lo que acepta /api/results.',

  'integrate.results.queryTitle': 'Campos de consulta',
  'integrate.results.query.contractid':
    'Coincidencia exacta con el id de contrato que devuelve el checkout',
  'integrate.results.query.chainAddress': 'Coincidencia exacta con la dirección de pago',
  'integrate.results.query.chainAddresses':
    'La forma por lotes. Se combinan con OR dentro de la lista, así que una sola consulta completa una página entera de contratos en lugar de una llamada por cada uno. No distingue mayúsculas y minúsculas, porque las direcciones leídas de los logs de eventos están en minúsculas mientras que los registros pueden tener checksum',
  'integrate.results.query.sellerWalletId':
    'Coincide con el vendedor O el comprador, sin distinguir mayúsculas y minúsculas: así listas todo lo que se pagó a tu billetera',
  'integrate.results.queryNote':
    'Todos son opcionales, pero se requiere al menos uno: un cuerpo vacío devuelve 400. Si usas varios campos, se combinan con AND.',
  'integrate.results.responseTitle': 'Campos de la respuesta',
  'integrate.results.response.contractid': 'El id del contrato',
  'integrate.results.response.chainAddress':
    'La dirección de pago. Se asigna cuando el comprador abre la página de pago, así que su presencia no indica si pagó: para eso, lee state',
  'integrate.results.response.sellerWalletId':
    'Quién recibe el pago. Compáralo con tu propia billetera',
  'integrate.results.response.amount':
    'En las unidades de currency (abajo), así que divide entre 1,000,000 si es una moneda micro',
  'integrate.results.response.description': 'El concepto del pago',
  'integrate.results.response.currency':
    'p. ej., microUSDC. No existe un campo currencySymbol aparte',
  'integrate.results.response.state':
    'Si el dinero llegó. ACTIVE, DISPUTED, RESOLVED, CLAIMED y COMPLETED significan que sí; trata cualquier otro valor como aún no pagado, incluidos los estados que no reconozcas',
  'integrate.results.response.chainId': 'p. ej., 8453 para Base',
  'integrate.results.response.createdate': 'Segundos Unix en que se creó el registro',
  'integrate.results.response.maturity':
    'Segundos Unix en que se desbloquean los fondos. Distinto de createdate',
  'integrate.results.note':
    '{countZero} significa que no existe ese pago: trátalo como no pagado, nunca como un error. También puedes consultar por {chainAddress}, o por {sellerWalletId} para listar todo lo que se pagó a tu billetera. Los montos en una moneda con prefijo {micro} están en millonésimas, así que divide entre 1,000,000. {state} es el ciclo de vida del pago, no un aprobado/rechazado: un pago completado aparece como {claimed}, así que verifica los estados de error en lugar de buscar un único valor de éxito.',

  'integrate.verified.ariaLabel': 'Datos verificados',
  'integrate.verified.eyebrow': 'Verificación',
  'integrate.verified.title': 'Qué significan los datos verificados.',
  'integrate.verified.verified': 'El backend confirmó que el pago existe en la blockchain',
  'integrate.verified.state': 'Los fondos están bloqueados en el contrato de pago',
  'integrate.verified.seller': 'Coincide con tu billetera (verificado por el SDK)',
  'integrate.verified.amount': 'Coincide con el monto esperado (verificado por el SDK)',
  'integrate.verified.chainAddress':
    'Dirección del contrato en la blockchain (registro permanente)',
  'integrate.verified.note':
    'Estas comprobaciones se hacen en el navegador del comprador, así que bastan para mostrar una página de agradecimiento y nada más. Antes de entregar el pedido, confirma las mismas cuatro cosas en tu servidor: billetera, monto, estado y fecha de pago.',

  'integrate.platform.ariaLabel': 'Funciones y seguridad',
  'integrate.platform.eyebrow': 'Plataforma',
  'integrate.platform.title': 'Protección integrada en cada transacción.',
  'integrate.platform.buyer.label': 'Protección al comprador',
  'integrate.platform.buyer.1': 'Fondos retenidos en un smart contract de pago',
  'integrate.platform.buyer.2': 'Liberación diferida (7 días por defecto)',
  'integrate.platform.buyer.3': 'Mecanismo de disputas',
  'integrate.platform.buyer.4':
    'Tercer Votante independiente: un pago en disputa se mueve cuando dos de los tres, comprador, vendedor y Tercer Votante, están de acuerdo',
  'integrate.platform.gas.label': 'Sin costos de gas',
  'integrate.platform.gas.1': 'La plataforma cubre todos los costos de la blockchain',
  'integrate.platform.gas.2': 'Los usuarios pagan una comisión de plataforma del 1 %',
  'integrate.platform.gas.3': 'Pago mínimo: $1.001',
  'integrate.platform.gas.4': 'Comisión incluida en el monto del pago',
  'integrate.platform.security.label': 'Seguridad del lado del cliente',
  'integrate.platform.security.1': 'Los usuarios firman con su propia billetera',
  'integrate.platform.security.2': 'Sin custodia de los fondos de los usuarios',
  'integrate.platform.security.3': 'HTTPS obligatorio',
  'integrate.platform.security.4': 'Smart contracts de código abierto',
  'integrate.platform.tokens.label': 'Soporte para varios tokens',
  'integrate.platform.tokens.1': 'USDC (predeterminado)',
  'integrate.platform.tokens.2': 'USDT (opcional)',
  'integrate.platform.tokens.3': 'Red Base (L2 de Ethereum)',
  'integrate.platform.tokens.4': 'Bajos costos de transacción',

  'integrate.flow.ariaLabel': 'Experiencia del cliente',
  'integrate.flow.eyebrow': 'Flujo de principio a fin',
  'integrate.flow.1.title': 'El cliente hace clic en pagar',
  'integrate.flow.1.desc': 'Abre el checkout en ventana emergente o por redirección.',
  'integrate.flow.2.title': 'Conecta su billetera y paga',
  'integrate.flow.2.desc': 'El cliente firma la transacción.',
  'integrate.flow.3.title': 'El SDK verifica on-chain',
  'integrate.flow.3.desc': 'Verificación automática en la blockchain.',
  'integrate.flow.4.title':
    'Webhook enviado a tu backend',
  'integrate.flow.4.desc':
    'Nuestro servidor avisa al tuyo de que el pago recibió los fondos.',
  'integrate.flow.5.title': 'Pedido entregado',
  'integrate.flow.5.desc': 'Envía la mercancía, entrega el producto, manda el recibo.',

  'integrate.faq.eyebrow': 'Preguntas frecuentes',
  'integrate.faq.title': 'Preguntas frecuentes.',
  'integrate.faq.tokens.q': '¿Qué tokens se aceptan?',
  'integrate.faq.tokens.a': 'Actualmente {currencies} en la red Base (Layer 2 de Ethereum).',
  'integrate.faq.fees.q': '¿Cuáles son las comisiones?',
  'integrate.faq.fees.a':
    'Comisión de plataforma del 1 % por transacción. Sin costos de alta ni cuotas mensuales. El pago mínimo es de $1.001. La plataforma cubre los costos de gas.',
  'integrate.faq.payout.q': '¿Cuánto tarda en llegarme el dinero?',
  'integrate.faq.payout.a':
    'Los fondos se liberan automáticamente al terminar el periodo de vencimiento (7 días por defecto), salvo que el comprador abra una disputa. Puedes personalizar el periodo de vencimiento en cada pago.',
  'integrate.faq.refunds.q': '¿Los compradores pueden obtener reembolsos?',
  'integrate.faq.refunds.a':
    'Los compradores pueden abrir una disputa dentro del periodo de protección. Nuestro equipo de administración revisa las disputas y puede liberar los fondos a cualquiera de las partes según la evidencia.',
  'integrate.faq.wallet.q': '¿Necesito una billetera cripto?',
  'integrate.faq.wallet.a':
    'Sí, necesitas la dirección de una billetera para recibir pagos. Recomendamos MetaMask, Coinbase Wallet o cualquier billetera compatible con Web3. Los compradores pueden usar correo electrónico + inicio de sesión social (creamos billeteras integradas para ellos).',
  'integrate.faq.secure.q': '¿Es seguro?',
  'integrate.faq.secure.a':
    'Sí. Los pagos están protegidos por smart contracts inmutables en la blockchain de Base. Los usuarios firman las transacciones con sus propias billeteras. Todas las transacciones son auditables on-chain. Se requiere HTTPS en todas las integraciones.',
  'integrate.faq.chargebacks.q': '¿Y los contracargos?',
  'integrate.faq.chargebacks.a':
    'Las transacciones con criptomonedas son irreversibles: no hay contracargos como con las tarjetas de crédito. El sistema de pagos protegidos ampara al comprador mediante el mecanismo de disputas durante el periodo de protección.',

  'integrate.cta.ariaLabel': 'Comienza',
  'integrate.cta.title': '¿Listo para integrar?',
  'integrate.cta.body':
    'Prueba la demo interactiva o empieza a integrarlo directamente en tu sitio.',
  'integrate.cta.demo': 'Ver demo en vivo',
  'integrate.cta.merchant': 'Información para comercios',
  'integrate.footer.howItWorks': 'Cómo funciona',
  'integrate.footer.faq': 'Preguntas frecuentes',
  'integrate.footer.shopify': 'Integración con Shopify',
  'integrate.footer.whiteLabel': 'Socios white-label',
  'integrate.footer.source': 'Código fuente',

  // /api-keys
  'apiKeys.title': 'Claves de API',
  'apiKeys.intro':
    'Deja que tu propio servidor cree enlaces de pago, por ejemplo para enviarlos a tus clientes por WhatsApp. Mantén tus claves en secreto: cualquiera que tenga una puede crear solicitudes de pago a tu nombre.',
  'apiKeys.notAccessCode':
    'Una clave de API no es un código de acceso. Para conectar un asistente de IA al servidor MCP, o dejar que otra app actúe por ti, {link}.',
  'apiKeys.notAccessCode.link': 'obtén un código de acceso gratis',
  'apiKeys.signIn.eyebrow': 'Claves de API',
  'apiKeys.signIn.title': 'Inicia sesión para gestionar tus claves de API.',
  'apiKeys.signIn.body': 'Una clave de API permite que tu propio servidor cree enlaces de pago para tus clientes.',
  'apiKeys.wallet.title': 'Adónde van tus pagos',
  'apiKeys.wallet.body': 'Los pagos solicitados con estas claves se depositan en esta billetera cuando se liberan.',
  'apiKeys.wallet.copy': 'Copiar dirección',
  'apiKeys.wallet.link': 'Ve a tu billetera para ver tu saldo y retirar tus tokens',
  'apiKeys.wallet.none': 'Tu cuenta aún no tiene billetera. Termina de configurar tu cuenta antes de crear una clave.',
  'apiKeys.new.title': 'Nueva clave: {label}',
  'apiKeys.new.warning': 'Copia esta clave ahora. No podrás volver a verla.',
  'apiKeys.new.copy': 'Copiar clave',
  'apiKeys.new.dismiss': 'Ya la copié, ocultar la clave',
  'apiKeys.create.title': 'Crear una clave',
  'apiKeys.create.labelAria': 'Nombre de la clave',
  'apiKeys.create.placeholder': 'p. ej. Bot de WhatsApp',
  'apiKeys.create.help': 'Un nombre para distinguir tus claves. Hasta 60 caracteres.',
  'apiKeys.create.submit': 'Crear clave',
  'apiKeys.create.brand': 'Los enlaces de pago creados con esta clave llevarán la marca {brand}.',
  'apiKeys.create.submitting': 'Creando…',
  'apiKeys.list.title': 'Tus claves',
  'apiKeys.list.empty': 'Aún no tienes claves de API.',
  'apiKeys.list.retry': 'Reintentar',
  'apiKeys.list.meta': 'Creada {created} · Último uso {lastUsed}',
  'apiKeys.list.never': 'nunca',
  'apiKeys.list.brand': 'Los enlaces de pago creados con esta clave llevan la marca {brand}',
  'apiKeys.revoke.button': 'Revocar',
  'apiKeys.revoke.confirm': '¿Revocar esta clave?',
  'apiKeys.revoke.yes': 'Sí, revocar',
  'apiKeys.revoke.busy': 'Revocando…',
  'apiKeys.revoke.cancel': 'Cancelar',
  'apiKeys.using.title': 'Cómo usar tu clave',
  'apiKeys.using.body':
    'Envía a tu cliente el {payLink} de la respuesta. {amount} está en unidades base de USDC (20000000 = 20 USDC), y {expiry} es cuándo se cierra el periodo de disputa (0 = inmediato).',
  'apiKeys.using.exampleDescription': 'Pedido #123',
  'apiKeys.using.withNewKey':
    'Este ejemplo contiene tu nueva clave, así que puedes ejecutarlo tal cual. No lo compartas: deja de mostrarse cuando ocultes la clave.',
  'apiKeys.using.withEnvKey':
    'Define {variable} con tu clave en tu servidor y ejecuta esto tal cual. Si no tienes una clave, créala arriba.',
  'apiKeys.using.reference': 'Referencia completa de la API',
  'apiKeys.copy': 'Copiar',
  'apiKeys.copied': 'Copiado',
  'apiKeys.error.session': 'Tu sesión expiró. Vuelve a iniciar sesión para gestionar tus claves de API.',
  'apiKeys.error.limit': 'Ya tienes 10 claves. Revoca una primero.',
  'apiKeys.error.noWallet':
    'Primero termina de configurar tu cuenta: necesita una billetera antes de poder tener claves de API.',
  'apiKeys.error.gone': 'Esa clave ya no existe. Es posible que ya se haya revocado.',
  'apiKeys.error.create': 'No se pudo crear la clave',
  'apiKeys.error.load': 'No se pudieron cargar tus claves de API',
  'apiKeys.error.revoke': 'No se pudo revocar la clave',
  // /myAPIAccessCode — el código de acceso gratis para la API de pagos y el servidor MCP.
  'accessCode.title': 'Tu código de acceso gratis',
  'accessCode.intro':
    'Tu código de acceso permite que tus propias apps y asistentes de IA usen Stabledrop por ti. Es gratis, dura 90 días y muestra que aceptaste nuestros términos.',
  'accessCode.notApiKey':
    'Esto no es una clave de API. Para que tu propio servidor cree enlaces de pago que te paguen a ti, crea {link}.',
  'accessCode.notApiKey.link': 'una clave de API',
  'accessCode.signIn.eyebrow': 'Código de acceso gratis',
  'accessCode.signIn.title': 'Obtén tu código de acceso gratis',
  'accessCode.signIn.body': 'Inicia sesión y es tuyo. Es gratis y toma un minuto.',
  'accessCode.current.title': 'Tu código',
  'accessCode.current.meta': 'Empieza por {prefix}… · Funciona hasta el {expires}',
  'accessCode.current.none': 'Todavía no tienes un código.',
  'accessCode.get.first': 'Obtener mi código de acceso',
  'accessCode.get.again': 'Obtener un código nuevo',
  'accessCode.get.replaces': 'Obtener un código nuevo hace que el actual deje de funcionar.',
  'accessCode.get.busy': 'Obteniendo tu código…',
  'accessCode.new.title': 'Este es tu código de acceso',
  'accessCode.new.warning': 'Cópialo ahora: por tu seguridad, solo lo mostramos una vez.',
  'accessCode.new.copy': 'Copiar código',
  'accessCode.new.dismiss': 'Ya lo copié',
  'accessCode.use.title': 'Cómo usar tu código',
  'accessCode.use.assistant': 'En un asistente de IA',
  'accessCode.use.assistantBody': 'Agrega Stabledrop a tu asistente con tu código. En Claude Code, ejecuta esto:',
  'accessCode.use.assistantOther': 'En otros asistentes, agrega la dirección {url} con el encabezado {header}.',
  'accessCode.use.connector': 'En Claude.ai o ChatGPT, agrega un conector personalizado con esta dirección: {url}',
  'accessCode.use.app': 'En tu propia app',
  'accessCode.use.appBody': 'Envía tu código en cada llamada como el encabezado {header}.',
  'accessCode.use.guide': 'Guía paso a paso',
  'accessCode.stop.button': 'Hacer que este código deje de funcionar',
  'accessCode.stop.confirm': '¿Hacer que tu código deje de funcionar?',
  'accessCode.stop.yes': 'Sí, detenerlo',
  'accessCode.stop.busy': 'Deteniendo…',
  'accessCode.stop.cancel': 'Cancelar',
  'accessCode.error.terms': 'Actualizamos nuestros términos. Cierra sesión, vuelve a iniciarla para verlos y luego obtén tu código.',
  'accessCode.error.noWallet': 'Primero termina de configurar tu cuenta: necesita una billetera antes de poder tener un código.',
  'accessCode.error.get': 'No pudimos obtener tu código ahora. Inténtalo de nuevo.',
  'accessCode.error.load': 'No pudimos cargar tu código ahora.',
  'accessCode.error.stop': 'No pudimos detener tu código ahora. Inténtalo de nuevo.',
  'accessCode.retry': 'Intentar de nuevo',
  // reserves
  'reserves.actionFailed': 'Eso no se completó.',
  'reserves.loadError': 'No pudimos comprobar si se te debe alguna reserva por pagos que vendiste. Esto no afecta el dinero: inténtalo de nuevo en un momento.',
  'reserves.title': 'Reservas de pagos que vendiste',
  'reserves.readyOne': '1 reserva está lista para cobrar. Las reservas vuelven a ti automáticamente; abrir esta sección solo te permite tomarlas antes.',
  'reserves.readyMany': '{count} reservas están listas para cobrar. Vuelven a ti automáticamente; abrir esta sección solo te permite tomarlas antes.',
  'reserves.heldIntro': 'Cuando vendiste estos pagos antes de tiempo, una parte del precio quedó retenida hasta que el contrato del cliente se completara. Ese dinero vuelve a ti.',
  'reserves.headline.returned': 'Se te devolvieron {amount}',
  'reserves.headline.dueBack': 'Se te deben {amount}',
  'reserves.headline.held': '{amount} retenidos',
  'reserves.paymentYouSold': 'Pago que vendiste',
  'reserves.contractIdentifier': 'contrato {address}',
  'reserves.unknownContract': 'desconocido',
  'reserves.viewDetails': 'Ver detalles',
  'reserves.returnMyReserve': 'Devolver mi reserva',
  'reserves.collectResolved': 'Este contrato tuvo una disputa y ya se resolvió. Lo otorgado al cliente salió primero de la reserva, así que de los {held} vuelven a ti {due}. Nadie la devuelve automáticamente: presiona el botón. No te cuesta nada y no requiere firma.',
  'reserves.collectSettled': 'El contrato se completó sin disputa, así que toda la reserva vuelve a ti. Nadie la devuelve automáticamente: presiona el botón. No te cuesta nada y no requiere firma.',
  'reserves.state.liveWithDate': 'El contrato sigue en curso y se completa el {date}. Recibes de vuelta los {held} completos salvo que el cliente dispute antes de esa fecha.',
  'reserves.state.live': 'El contrato sigue en curso. Recibes de vuelta los {held} completos salvo que el cliente dispute antes de que se complete.',
  'reserves.state.disputed': 'Este contrato está en disputa. Todo lo que se otorgue al cliente sale primero de esta reserva, así que cuánto vuelve a ti no se sabe hasta que se resuelva: hasta {held}.',
  'reserves.state.settled': 'El contrato se completó sin disputa. Los {held} completos están listos para que los cobres.',
  'reserves.state.resolvedWithPct': 'Hubo disputa y se resolvió: el {pct}% del pago fue para el cliente. Eso salió primero de la reserva de {held}, dejándote {due}.',
  'reserves.state.resolved': 'Hubo disputa y se resolvió. Lo otorgado salió primero de la reserva de {held}, dejándote {due}.',
  'reserves.state.released': 'Liquidado y pagado. No hay nada más que hacer.',
  'reserves.state.unknown': 'Hay {held} retenidos en este contrato. No se pudo leer su estado actual, así que por ahora no se sabe cuánto vuelve a ti.',
  'reserves.details.title': 'Detalles de la reserva',
  'reserves.details.heading': 'Reserva de un pago que vendiste',
  'reserves.details.caption.returned': 'devueltos a ti',
  'reserves.details.caption.dueBack': 'pendientes de volver a ti',
  'reserves.details.caption.held': 'retenidos — resultado aún no conocido',
  'reserves.details.contract': 'Contrato {hash}',
  'reserves.details.nowHeldBy': 'Ahora en manos de {hash}',
  'reserves.details.theReserve': 'La reserva',
  'reserves.details.heldWhenSold': 'Retenido cuando vendiste',
  'reserves.details.heldWhenSoldNote': 'Parte del precio, retenida hasta que terminara el contrato del cliente.',
  'reserves.details.customerAward': 'Otorgado al cliente',
  'reserves.details.customerAwardWithPct': 'Otorgado al cliente ({pct}%)',
  'reserves.details.customerAwardNote': 'Una disputa se resolvió a favor del cliente. Lo que se le otorgó sale de esta reserva antes de que algo vuelva a ti.',
  'reserves.details.returnedToYou': 'Devuelto a ti',
  'reserves.details.comesBackToYou': 'Vuelve a ti',
  'reserves.details.noFigureDisputed': 'Cuánto vuelve depende de cómo se resuelva la disputa, así que todavía no hay una cifra.',
  'reserves.details.noFigureUnknown': 'No se pudo leer este contrato en este momento, así que no se sabe cuánto vuelve.',
  'reserves.details.theContract': 'El contrato',
  'reserves.details.completes': 'Se completa',
  'reserves.details.notKnown': 'No se sabe',
  'reserves.details.state.live': 'Sigue en curso. Recibes de vuelta el monto completo salvo que el cliente dispute antes de que se complete; lo que se le otorgue saldría primero de esta reserva, así que la cifra de al lado es lo que vuelve si no pasa nada más.',
  'reserves.details.state.disputed': 'En disputa. Todo lo que se otorgue al cliente sale primero de esta reserva, así que cuánto vuelve a ti no queda definido hasta que se resuelva.',
  'reserves.details.state.settled': 'Se completó sin disputa, así que toda la reserva está lista para que la cobres.',
  'reserves.details.state.resolved': 'Hubo disputa y se resolvió. Lo otorgado salió primero de la reserva, y lo que quedó está listo para que lo cobres.',
  'reserves.details.state.released': 'Liquidado y pagado. No hay nada más que hacer.',
  'reserves.details.state.unknown': 'No se pudo leer el estado del contrato. Eso no afecta el dinero; solo significa que esta página no puede decir ahora mismo en qué punto está.',
  'reserves.details.autoTitle': 'No tienes que estar pendiente de esto',
  'reserves.details.autoBody': 'Cuando el contrato se complete, la reserva se te devuelve automáticamente, en aproximadamente media hora. El botón de abajo solo te ahorra esa espera.',
  'reserves.details.close': 'Cerrar',
  'reserves.details.returnNow': 'Devolver mi reserva ahora',

  // create-chrome
  'nav.signedIn': 'Sesión iniciada',
  // The way to the same page in the other language (components/i18n/LanguageSwitch). Each
  // language is named in itself, and the offer of Spanish is made in Spanish on an English page,
  // so these four read the same in both catalogues ON PURPOSE.
  'language.spanish': 'Español',
  'language.english': 'English',
  'language.availableInSpanish': 'Esta página está disponible en español.',
  'language.viewInSpanish': 'Ver en español',
  'nav.connected': 'Conectado',
  'nav.darkMode': 'Modo oscuro',
  'nav.switchWallet': 'Cambiar de billetera',
  'nav.logout': 'Cerrar sesión',
  'nav.primaryAria': 'Principal',
  'nav.goBack': 'Volver',
  'nav.accountMenu': 'Menú de la cuenta',
  'nav.apiKeys': 'Claves de API',
  'nav.requestPayment': 'Solicitar pago',
  'nav.pay': 'Pagar',
  'nav.try': 'Prueba {brand}',
  'try.send': 'Enviar',
  'try.receive': 'Recibir',
  'try.checkout': 'Checkout',
  'try.dashboard': 'Panel',
  'try.liquidity': 'Liquidez',
  'try.b2b': 'B2B',
  'nav.openMenu': 'Abrir menú',
  'nav.closeMenu': 'Cerrar menú',
  'nav.versionAria': 'Versión',
  'nav.client': 'Cliente',
  'nav.unknownVersion': 'desconocida',
  // The app footer's words are site/footer.json in conduit-ucpi/site-content (lib/content/site.ts).
  'footer.copyright': site.footer.app.es.copyright,
  'footer.genericChain': site.footer.app.es.genericChain,
  'footer.terms': site.footer.app.es.terms,
  'footer.privacy': site.footer.app.es.privacy,
  'footer.cookieSettings': site.footer.app.es.cookieSettings,
  'footer.contact': site.footer.app.es.contact,

  'landing.breadcrumb': 'Ruta de navegación',
  'landing.questions': 'Preguntas que hace la gente',
  'landing.readNext': 'Sigue leyendo',
  'site.locale': 'es',
  // Las partes propias de la página de inicio y los enlaces de la cuenta en la cabecera.
  'home.announcement': 'Nuevo: deja que Claude o ChatGPT paguen por ti, con veto humano',
  'home.proof.flatFee': 'Comisión fija del 1%',
  'home.proof.noVetting': 'Sin verificación previa',
  'home.proof.checkout': 'Pon un checkout en tu sitio en 10 minutos',
  'home.whyAria': 'Por qué es distinto',
  'home.pricingAria': 'Precios y cómo empezar',
  'home.audiencesAria': 'Para quién es',
  'home.videoSubject': 'checkout',
  'video.badge': 'Video',
  'video.walkthrough': 'recorrido',
  'video.title': 'Video del {subject}',
  'video.play': 'Reproducir el video del {subject}',
  'timeline.title': 'Un pago protegido, en vivo',
  'timeline.playing': 'reproduciendo',
  'timeline.paused': 'en pausa',
  'timeline.stagesAria': 'Etapas de un pago protegido',
  'timeline.create': 'Crear',
  'timeline.fund': 'Pagar',
  'timeline.release': 'Liberar',
  'timeline.seller': 'Vendedor',
  'timeline.buyer': 'Comprador',
  'timeline.contract': 'Contrato',
  'timeline.createLine': 'Fija $1,200 y una fecha de cobro a 14 días.',
  'timeline.fundLine': 'Paga al contrato. Ninguna de las partes puede tocarlo.',
  'timeline.releaseLine': 'Llega la fecha de cobro. El vendedor recibe $1,188.',
  'timeline.balance': 'Saldo del contrato',
  'timeline.locked': '$1,200.00 retenidos',
  'timeline.sellerWallet': 'Billetera del vendedor',
  'timeline.note': 'El comprador puede disputar antes de la fecha de cobro y congelar los fondos. Después, nada puede.',
  'account.dashboard': 'Panel',
  'account.disputes': 'Disputas',
  'account.wallet': 'Billetera',
  'account.offers': 'Cobra antes',
  'account.apiKeys': 'Claves de API',
  'account.accessCode': 'Código de acceso',
  'account.verifyEmail': 'Verificar correo',
  'account.admin': 'Panel de administración',

  // El botón de comentarios en cada página.
  'feedback.button': 'Comentarios',
  'feedback.title': 'Envíanos tus comentarios',
  'feedback.intro': 'Preguntas, problemas o ideas: cuéntanoslo y te responderemos por correo.',
  'feedback.email': 'Tu correo electrónico',
  'feedback.emailError': 'Escribe tu correo electrónico para que podamos responderte.',
  'feedback.message': 'Mensaje',
  'feedback.messageError': 'Escribe un mensaje.',
  'feedback.messageTooLong': 'Escribe menos de {max} caracteres.',
  'feedback.record': 'Muéstranoslo con una grabación de pantalla',
  'feedback.bookDemo': 'Reserva una demostración o una llamada con nosotros',
  'feedback.context': 'Incluimos la página en la que estás y, si has iniciado sesión, la billetera y el correo de tu cuenta.',
  'feedback.send': 'Enviar',
  'feedback.sending': 'Enviando…',
  'feedback.cancel': 'Cancelar',
  'feedback.sent': 'Gracias: tu mensaje está en camino. Te responderemos a {email}.',
  'feedback.close': 'Cerrar',
  'feedback.failed': 'No se pudo enviar tu mensaje. Inténtalo de nuevo en un minuto.',

  // "Solicitar una llamada": solo en las pantallas de pago y creación.
  'callback.button': 'Llámame',
  'callback.title': 'Solicitar una llamada',
  'callback.intro': 'Déjanos tu número y te llamaremos lo antes posible.',
  'callback.phone': 'Tu número de teléfono',
  'callback.phoneError': 'Escribe tu número de teléfono, con el prefijo del país.',
  'callback.message': '¿En qué necesitas ayuda? (opcional)',
  'callback.send': 'Solicitar una llamada',
  'callback.sent': 'Gracias. Te llamaremos al {phone} lo antes posible. Si no logramos contactarte, te escribiremos a {email}.',

  // "Informar de un problema": una grabación de pantalla de lo que ve la persona, en cada página.
  'report.title': 'Informar de un problema',
  'report.desktopIntro': 'Muéstranos qué falla. Pulsa Empezar a grabar, elige Toda la pantalla cuando el navegador lo pida (para que también se graben otras pestañas y ventanas emergentes) y haz lo que estabas haciendo. Detén la grabación cuando se vea el problema. Se detiene sola a los {limit}.',
  'report.warning': 'La grabación muestra todo lo que haya en la pantalla que compartas. No muestres números de tarjeta ni contraseñas mientras graba.',
  'report.tabOnly': 'Solo se está grabando esta pestaña. Las demás pestañas y ventanas emergentes no aparecerán. Para incluirlas, detén la grabación y empieza de nuevo eligiendo Toda la pantalla.',
  'report.start': 'Empezar a grabar',
  'report.stop': 'Detener la grabación',
  'report.recordingFor': 'Grabando {elapsed} / {limit}',
  'report.hitLimit': 'La grabación se detuvo al llegar al límite de {limit}.',
  'report.recorderRefused': 'No pudimos grabar tu pantalla desde esta página. Puedes grabarla tú y subir el archivo.',
  'report.phoneIntro': 'Graba la pantalla con tu teléfono, vuelve aquí y sube la grabación.',
  'report.windowIntro': 'Muéstranos qué falla. Pulsa Empezar a grabar y se abrirá una ventana pequeña: pulsa allí Empezar a grabar y elige Toda la pantalla cuando el navegador lo pida. Después vuelve a esta página y haz lo que estabas haciendo. Detén la grabación cuando se vea el problema. Se detiene sola a los {limit}.',
  'report.windowWaiting': 'Pulsa Empezar a grabar en la ventana pequeña que se ha abierto.',
  'report.recorderTitle': 'Graba tu pantalla',
  'report.recorderIntro': 'Pulsa Empezar a grabar y elige Toda la pantalla cuando el navegador lo pida. Después vuelve a la página del problema y haz lo que estabas haciendo. Puedes detener la grabación desde esa página o desde esta ventana. Se detiene sola a los {limit}.',
  'report.recorderLive': 'Vuelve ahora a la página del problema. Deja esta ventana abierta.',
  'report.recorderRefusedHere': 'El navegador no nos ha dejado grabar. Pulsa Empezar a grabar para intentarlo de nuevo, o cierra esta ventana y sube una grabación.',
  'report.recorderDone': 'Listo. Puedes cerrar esta ventana.',
  'report.recorderOrphan': 'Abre esta ventana con el botón Comentarios de la página donde ocurre.',
  'report.computerIntro': 'Graba la pantalla con tu ordenador, vuelve aquí y sube la grabación.',
  'report.computerSteps': 'Windows: pulsa Windows + Mayús + R (Recortes). Mac: pulsa Mayús + Comando + 5 y elige Grabar toda la pantalla.',
  'report.computerReturn': 'Haz lo que estabas haciendo hasta que se vea el problema, detén la grabación, vuelve a esta página y elige Subir grabación.',
  'report.iosSteps': 'iPhone o iPad: abre el Centro de control y toca Grabación de pantalla. Si no aparece, añádela en Ajustes > Centro de control.',
  'report.androidSteps': 'Android: abre los Ajustes rápidos y toca Grabar pantalla.',
  'report.phoneReturn': 'Haz lo que estabas haciendo hasta que se vea el problema, detén la grabación, vuelve a esta página y toca Subir grabación.',
  'report.upload': 'Subir grabación',
  'report.notVideo': 'Ese archivo no es un vídeo. Elige la grabación de pantalla.',
  'report.tooLarge': 'Esa grabación supera los 500 MB. Graba una más corta.',
  'report.empty': 'Ese archivo está vacío. Elige la grabación de pantalla.',
  'report.description': '¿Qué intentabas hacer?',
  'report.email': 'Tu correo electrónico',
  'report.emailError': 'Escribe tu correo electrónico para que podamos responderte.',
  'report.context': 'Incluimos la página en la que estás, tu navegador y sus errores recientes y, si has iniciado sesión, tu cuenta. Guardamos las grabaciones 90 días.',
  'report.send': 'Enviar',
  'report.sending': 'Enviando…',
  'report.progress': '{percent}% subido. Mantén esta página abierta.',
  'report.discard': 'Descartar',
  'report.cancel': 'Cancelar',
  'report.back': 'Volver',
  'report.sent': 'Gracias: ya tenemos tu grabación. Te responderemos a {email}.',
  'report.close': 'Cerrar',
  'report.failed': 'No se pudo enviar tu grabación. Comprueba tu conexión e inténtalo de nuevo.',

  // Páginas legales (/terms-of-service, /privacy-policy y sus pestañas en /plugin).
  'legal.termsTitle': 'Términos de la Plataforma Stabledrop',
  'legal.privacyTitle': 'Política de Privacidad',
  'legal.lastUpdated': 'Última actualización:',
  'legal.version': 'Versión:',
  'legal.translationNotice': 'Esta es una traducción que se ofrece por comodidad. La versión en inglés es la que se aplica y prevalece sobre esta traducción.',
  'legal.readEnglish': 'Leer la versión en inglés',

  // /plugin — información para usuarios del plugin.
  'plugin.title': 'Información del plugin',
  'plugin.tabFaq': 'Preguntas frecuentes',
  'plugin.tabTerms': 'Términos y condiciones',
  'plugin.tabPrivacy': 'Política de privacidad',
  'plugin.tabDisputes': 'Política de disputas',
  'plugin.disputesEnglishOnly': 'Por ahora, la política de disputas solo está disponible en inglés.',
  'theme.switchToDark': 'Cambiar a modo oscuro',
  'theme.switchToLight': 'Cambiar a modo claro',
  'theme.dark': 'Oscuro',
  'theme.light': 'Claro',

};
