import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /early-payment-offer: the model, the message it writes for the customer and the
 * spreadsheet it exports.
 *
 * Only words live here. The rates, the sums and the figures a sentence is built from stay in the
 * page; a sentence with a figure in it has a {blank} the page fills.
 */
const en = {
  'seo.title': 'Triple Your Revenue by Changing Payment Terms — Stabledrop',
  'seo.description':
    "Get paid on day one instead of waiting 60 days, and the same working capital turns three times as often. Your customer pays up front into a protected payment, you sell a senior claim on it for cash today — no borrowing, no personal guarantee. Model the discount, the funder's cap and rate, and the revenue impact.",

  // Funder presets
  'regime.none.label': 'No track record',
  'regime.none.blurb':
    "Day one. The funder is pricing dispute risk it can't measure, on a contract with no production history. Wide on both parameters.",
  'regime.junior.label': 'You take first loss',
  'regime.junior.blurb':
    'You hold a junior strip beneath the funder. Costs you the tail, buys a much tighter senior rate. This is how the first deal gets done.',
  'regime.season.label': 'Seasoned book',
  'regime.season.blurb':
    'Two to three years of dispute data, approved Third Voters only, audited contract. Prices like forfaiting paper — risk-free plus 250–500bp.',
  'regime.terms': 'cap {cap} · {rate}%/yr',

  // The marked ranges under a slider
  'band.noHistory': 'no history',
  'band.firstLoss': 'first loss',
  'band.seasoned': 'seasoned',
  'band.iwocaFloor': 'iwoca floor',
  'band.representative': 'representative',
  'band.riskFree': 'risk-free',
  'band.depositAcct': 'deposit acct',
  'band.typicalSme': 'typical SME',
  'band.usualAsk': 'usual ask',

  'slider.valueAria': '{label} value',
  'format.days': '{n} days',

  // Hero
  'hero.title.line1': '{multiple}× your revenue',
  'hero.title.line2': 'on the same money',
  'hero.body':
    'Your customer makes a protected payment on day one. You sell most of it and get the cash the same day, keeping the tail. A small discount makes it worth their while. Nothing borrowed, no personal guarantee, nobody waiting.',
  'hero.invoice.label': 'Invoice amount',
  'hero.invoice.help':
    'Type for higher amounts. Below ~250k no manual funding desk will bid — the underwriting cost exceeds the spread, so this has to be programmatic.',
  'hero.terms.label': 'Payment terms (days)',
  'hero.terms.help': 'Due {due} — how long your customer takes to pay',
  'hero.cashToday': 'Cash today',
  'hero.cashToday.sub': '{percent} of face, day one',
  'hero.residual': 'Residual on {due}',
  'hero.residual.sub': 'if undisputed',
  'hero.extraRevenue': 'Extra revenue / yr',
  'hero.extraRevenue.sub': 'vs borrowing at {rate}',

  // Step 1
  'step1.eyebrow': 'Step 1 — the guarantee',
  'step1.title': 'Your customer locks {amount} into a protected payment before you start',
  'step1.body':
    "It's out of their account and locked. On {due} it's released to you — automatically, no chasing. If you don't deliver, they get it back. Stabledrop's fee is a flat {fee} of the payment, taken when it's funded. That's the whole cost, whatever you do next.",
  'step1.badDebt.label': 'What bad payers cost you now (%)',
  'step1.badDebt.help': 'What you write off or chase, out of everything you invoice',
  'step1.row.locked': 'Locked in today',
  'step1.row.fee': "Stabledrop's fee — flat {fee}",
  'step1.row.yours': 'Yours on {due} — guaranteed',
  'step1.row.badDebt': 'Bad debt you stop carrying',
  'step1.row.badDebt.value': '≈ {amount}/invoice',

  // Step 2
  'step2.eyebrow': 'Step 2 — cash on day one',
  'step2.title': "Don't wait {days} days — sell the payment for {amount} today",
  'step2.body':
    "A funder buys a senior claim on your protected payment — repaid first, up to a cap. What's left is your {residual}, paid when the payment releases. The money's already locked in, so they take no risk on your customer, and charge like it: {rate} against the {borrowRate} you'd pay to borrow. {noGuarantee} — there's no loan, so there's nothing to secure against your house.",
  'step2.body.residual': 'residual',
  'step2.body.noGuarantee': 'No personal guarantee',
  'step2.cap.label': 'Senior cap (% of payment)',
  'step2.cap.help':
    'How much the funder is repaid before you see anything. The rest is your residual — and your first loss on a dispute.',
  'step2.rate.label': 'Discount rate (% / yr)',
  'step2.rate.help':
    "The funder's charge for paying you today. Floor is the risk-free rate, {riskFree}% (SOFR, 28 Jul 2026) — nothing prices below it.",
  'step2.borrow.label': 'What borrowing costs you now (%)',
  'step2.borrow.help':
    'Source: iwoca — unsecured loans from 1.5%/month (~18%/yr), representative 40% APR',
  'step2.noSubordination':
    "No subordination left. With nothing of yours underneath, a funder is exposed to a full refund and can't price it. Expect no bids at any rate.",
  'step2.row.afterFee': 'Your payment, after the fee',
  'step2.row.senior': "Funder's senior claim — cap {cap}",
  'step2.row.funderCut': "Funder's cut — {rate}/yr over {days}d",
  'row.inAccountToday': 'In your account today',
  'row.residualOn': 'Your residual on {due}',
  'step2.row.residual.sub': 'paid after the funder, if undisputed',
  'step2.row.borrowInstead': 'Borrowing it instead at {rate}',
  'step2.row.borrowInstead.sub': '+ personal guarantee',
  'step2.row.ahead': "You're ahead by",

  // Who absorbs a dispute
  'dispute.heading': 'Who absorbs a dispute',
  'dispute.bar.residual': 'your residual',
  'dispute.bar.carry': 'carry',
  'dispute.bar.funderLoses': 'funder loses',
  'dispute.scale.zero': '0% refund',
  'dispute.scale.breakeven': 'breakeven {percent}',
  'dispute.body':
    "Your residual takes the first {first} of any refund, and the funder's discount buys another {extra} because it advanced less than its cap. Past {breakeven} the funder is out of pocket. A full refund costs it {advance} — which no cap fixes, and is what an approved-Third Voter requirement is for.",
  'dispute.table.refund': 'Refund',
  'dispute.table.funderPnl': 'Funder P&L',
  'dispute.table.residual': 'Your residual',
  'dispute.table.keep': 'You keep',
  'dispute.noRecourse': "No recourse — the advance already paid to you isn't clawed back.",

  // Step 3
  'step3.eyebrow': 'Step 3 — why your customer says yes',
  'step3.title': 'Pay them {amount} to fund the payment up front',
  'step3.body':
    "Holding {invoice} for {days} days earns them {earn}. That's why they pay late. Offer a discount worth more and paying today becomes the better deal — plus, if you don't deliver, they get their money back. That protection is free.",
  'step3.yield.label': 'What their cash earns them (%)',
  'step3.yield.help':
    'Interest they make holding your money. Risk-free is {riskFree}% (SOFR, 28 Jul 2026).',
  'step3.share.label': "Buyer's share of the spread (%)",
  'step3.share.help':
    '{spread} on the table. At {share} they keep {buyerCut}, you keep {yourCut}.',
  'step3.row.discount': 'Discount off their bill',
  'step3.row.waiting': "They'd earn by waiting",
  'step3.row.betterOff': "They're better off by",
  'step3.row.betterOff.sub': 'equivalent to {apr} APR on the cash',

  // The message to the customer
  'message.eyebrow': 'Send it to them',
  'message.title': 'The message that makes the ask',
  'message.intro':
    'Built from your numbers above — it updates as you move the sliders. Copy it into an email or WhatsApp and edit as you like.',
  'message.customerName': "Your customer's name",
  'message.nudge': 'Add their name first.',
  'message.signOff': 'Sign off as',
  'message.copy': 'Copy message',
  'message.copied': 'Copied',
  'message.placeholder.customer': '[customer name]',
  'message.placeholder.you': '[your name]',
  'message.text':
    "Hi {customer},\n\nA proposal on our {invoice} invoice, due {due}.\n\nPaying at the end of the terms makes sense for you today: holding the cash for {days} days earns you roughly {earn} at {yield}.\n\nWe'd like to beat that. Fund the invoice as a protected payment today and we'll take {discount} off — you pay {face} instead of {invoice}. That's equivalent to earning {apr} APR on the cash over the same period, better than holding it.\n\nThe money doesn't come to us. It sits locked in a Stabledrop protected payment until {due} — the day you'd have paid anyway — and is released to us then only if we've delivered. If we haven't, you get it back. Buyer protection and dispute management are built in.\n\nPaying this way genuinely helps us: it guarantees payment on time, and lets us sell the protected payment to access the capital early and keep working on your next orders.\n\nHappy to walk through the numbers.\n\n{signOff}",

  // All of it together
  'all.eyebrow': 'All of it together',
  'all.row.invoice': 'Your invoice',
  'all.row.discount': "Customer's discount",
  'all.row.fee': "Stabledrop's fee ({fee})",
  'all.row.funderCut': "Funder's cut",
  'all.row.total': 'You end up with',
  'all.row.oldWay': 'The old way: borrow at {rate}',
  'all.row.keep': 'You keep',
  'all.body':
    "You're up, your customer's up, and the bad debt is gone. Nobody paid for that — it's what taking the credit risk {out} of the deal is worth.",
  'all.body.out': 'out',

  // The year
  'year.eyebrow': 'The real prize — your year',
  'year.body':
    'Each job ties up your money for {cycle} days — {job} working, {terms} waiting to be paid. Get paid on day one and the waiting disappears: the same money starts the next job straight away.',
  'year.jobDays.label': 'How long a job takes (days)',
  'year.jobDays.help': 'Order to delivery. The rest of the cycle is just waiting.',
  'year.now': 'As you are now',
  'year.dayOne': 'Paid on day one',
  'year.cycle': '{days}-day cycle',
  'year.jobsPerYear': '{jobs} jobs/yr',
  'year.row.capacity': 'Extra revenue capacity',
  'year.row.capacity.sub': 'Same money. Nothing borrowed.',
  'year.row.extraJobs': 'Extra jobs / yr',
  'year.closing.bold': '{multiple}× the revenue off the same pot.',
  'year.closing.rest':
    "You still have to win the work — but the money is no longer what's stopping you.",

  'cta.findOutMore': 'Find out more',
  'cta.export': 'Export to Excel',

  'footnote.body':
    "The discount is {discount} of your invoice — a trade discount, not interest. Nothing is invested; the payment can always pay out in full. Stabledrop's fee is a flat {fee} of the protected amount. The funder sets the senior cap and the discount rate, not Stabledrop; the residual is whatever the cap leaves and is paid after the funder. Slider bands are indicative of comparable short-dated collateralised trade paper, not quotes. Risk-free floor {riskFree}% (SOFR, 28 Jul 2026; use SONIA for sterling). Borrowing comparison based on iwoca published rates (from 1.5%/month; representative 40% APR). Simple interest, actual/365. Estimates, not financial advice.",
  'footnote.company':
    '© 2026 Conduit UCPI. Payments on blockchain with built in protection. Company No. 880319.',

  // The exported spreadsheet
  'sheet.name': 'Early payment offer',
  'sheet.title': 'Stabledrop — early payment offer',
  'sheet.inputs': 'INPUTS',
  'sheet.invoice': 'Invoice',
  'sheet.terms': 'Payment terms (days)',
  'sheet.badDebt': 'Bad debt now (%)',
  'sheet.cap': 'Senior cap (%)',
  'sheet.discountRate': 'Discount rate (%/yr)',
  'sheet.borrowRate': 'Borrowing cost (%/yr)',
  'sheet.buyerYield': "Buyer's yield (%/yr)",
  'sheet.buyerShare': "Buyer's share of spread (%)",
  'sheet.jobDays': 'Job length (days)',
  'sheet.fee': 'Stabledrop fee (%)',
  'sheet.deal': 'THE DEAL',
  'sheet.forgoneYield': "Buyer's forgone yield",
  'sheet.borrowingAvoided': 'Borrowing avoided',
  'sheet.badDebtAvoided': 'Bad debt avoided',
  'sheet.locked': 'Locked in the protected payment',
  'sheet.feeAmount': 'Stabledrop fee',
  'sheet.toSell': 'Protected payment, yours to sell',
  'sheet.senior': "Funder's senior claim",
  'sheet.advance': 'Cash today (advance)',
  'sheet.residual': 'Your residual on release',
  'sheet.breakeven': 'Funder breakeven refund %',
  'sheet.year': 'YOUR YEAR',
  'sheet.cycleNow': 'Cycle now (days)',
  'sheet.jobsNow': 'Jobs/yr now',
  'sheet.revenueNow': 'Revenue now',
  'sheet.cycleDayOne': 'Cycle paid day one',
  'sheet.jobsDayOne': 'Jobs/yr paid day one',
  'sheet.revenueDayOne': 'Revenue paid day one',
  'sheet.multiple': 'Multiple',
} as const;

const es: PageCatalogue<typeof en> = {
  'seo.title': 'Triplica tus ingresos cambiando las condiciones de pago — Stabledrop',
  'seo.description':
    'Cobra el primer día en lugar de esperar 60 días, y el mismo capital de trabajo rota tres veces más seguido. Tu cliente paga por adelantado en un pago protegido y tú vendes un derecho preferente sobre ese pago para tener efectivo hoy: sin pedir prestado, sin garantía personal. Modela el descuento, el tope y la tasa del proveedor de liquidez, y el efecto en tus ingresos.',

  'regime.none.label': 'Sin historial',
  'regime.none.blurb':
    'Primer día. El proveedor de liquidez le pone precio a un riesgo de disputa que no puede medir, sobre un contrato sin historial en producción. Amplio en ambos parámetros.',
  'regime.junior.label': 'Tú asumes la primera pérdida',
  'regime.junior.blurb':
    'Mantienes un tramo subordinado por debajo del proveedor de liquidez. Te cuesta el resto y consigue una tasa preferente mucho más ajustada. Así se cierra la primera operación.',
  'regime.season.label': 'Cartera con historial',
  'regime.season.blurb':
    'Dos a tres años de datos de disputas, solo Terceros Votantes aprobados, contrato auditado. Se valora como papel de forfaiting: tasa libre de riesgo más 250–500 pb.',
  'regime.terms': 'tope {cap} · {rate}%/año',

  'band.noHistory': 'sin historial',
  'band.firstLoss': 'primera pérdida',
  'band.seasoned': 'con historial',
  'band.iwocaFloor': 'mínimo iwoca',
  'band.representative': 'representativa',
  'band.riskFree': 'libre de riesgo',
  'band.depositAcct': 'cta. de depósito',
  'band.typicalSme': 'pyme típica',
  'band.usualAsk': 'pedido habitual',

  'slider.valueAria': 'Valor de {label}',
  'format.days': '{n} días',

  'hero.title.line1': '{multiple}× tus ingresos',
  'hero.title.line2': 'con el mismo dinero',
  'hero.body':
    'Tu cliente hace un pago protegido el primer día. Tú vendes la mayor parte y recibes el efectivo ese mismo día, y te quedas con el resto. Un pequeño descuento hace que a tu cliente le convenga. Nada prestado, sin garantía personal, nadie esperando.',
  'hero.invoice.label': 'Importe de la factura',
  'hero.invoice.help':
    'Escribe para importes mayores. Por debajo de ~250k ninguna mesa de financiamiento manual hará una oferta: el costo de evaluación supera el margen, así que esto tiene que ser programático.',
  'hero.terms.label': 'Plazo de pago (días)',
  'hero.terms.help': 'Vence el {due}: lo que tarda tu cliente en pagar',
  'hero.cashToday': 'Efectivo hoy',
  'hero.cashToday.sub': '{percent} del valor nominal, el primer día',
  'hero.residual': 'El resto el {due}',
  'hero.residual.sub': 'si no hay disputa',
  'hero.extraRevenue': 'Ingresos extra / año',
  'hero.extraRevenue.sub': 'frente a pedir prestado al {rate}',

  'step1.eyebrow': 'Paso 1: la garantía',
  'step1.title': 'Tu cliente bloquea {amount} en un pago protegido antes de que empieces',
  'step1.body':
    'Sale de su cuenta y queda bloqueado. El {due} se libera a tu favor: automáticamente, sin perseguir a nadie. Si no entregas, lo recupera. La comisión de Stabledrop es un {fee} fijo del pago, que se cobra cuando se fondea. Ese es todo el costo, hagas lo que hagas después.',
  'step1.badDebt.label': 'Lo que te cuestan hoy los malos pagadores (%)',
  'step1.badDebt.help': 'Lo que das por perdido o tienes que perseguir, de todo lo que facturas',
  'step1.row.locked': 'Bloqueado hoy',
  'step1.row.fee': 'Comisión de Stabledrop: {fee} fijo',
  'step1.row.yours': 'Tuyo el {due}: garantizado',
  'step1.row.badDebt': 'Incobrables que dejas de cargar',
  'step1.row.badDebt.value': '≈ {amount}/factura',

  'step2.eyebrow': 'Paso 2: efectivo el primer día',
  'step2.title': 'No esperes {days} días: vende el pago por {amount} hoy',
  'step2.body':
    'Un proveedor de liquidez compra un derecho preferente sobre tu pago protegido: cobra primero, hasta un tope. Lo que queda es tu {residual}, que se paga cuando el pago se libera. El dinero ya está bloqueado, así que no asume ningún riesgo sobre tu cliente, y cobra en consecuencia: {rate} frente al {borrowRate} que pagarías por pedir prestado. {noGuarantee}: no hay préstamo, así que no hay nada que garantizar con tu casa.',
  'step2.body.residual': 'resto',
  'step2.body.noGuarantee': 'Sin garantía personal',
  'step2.cap.label': 'Tope preferente (% del pago)',
  'step2.cap.help':
    'Cuánto cobra el proveedor de liquidez antes de que tú veas algo. Lo demás es tu resto, y tu primera pérdida en una disputa.',
  'step2.rate.label': 'Tasa de descuento (% / año)',
  'step2.rate.help':
    'Lo que cobra el proveedor de liquidez por pagarte hoy. El mínimo es la tasa libre de riesgo, {riskFree}% (SOFR, 28 jul 2026): nada se valora por debajo.',
  'step2.borrow.label': 'Lo que te cuesta hoy pedir prestado (%)',
  'step2.borrow.help':
    'Fuente: iwoca. Préstamos sin garantía desde 1.5%/mes (~18%/año), TAE representativa del 40%',
  'step2.noSubordination':
    'No queda subordinación. Sin nada tuyo por debajo, un proveedor de liquidez queda expuesto a un reembolso total y no puede ponerle precio. No esperes ofertas a ninguna tasa.',
  'step2.row.afterFee': 'Tu pago, después de la comisión',
  'step2.row.senior': 'Derecho preferente del proveedor de liquidez: tope {cap}',
  'step2.row.funderCut': 'Parte del proveedor de liquidez: {rate}/año durante {days} d',
  'row.inAccountToday': 'En tu cuenta hoy',
  'row.residualOn': 'Tu resto el {due}',
  'step2.row.residual.sub': 'se paga después del proveedor de liquidez, si no hay disputa',
  'step2.row.borrowInstead': 'Pedirlo prestado al {rate}',
  'step2.row.borrowInstead.sub': '+ garantía personal',
  'step2.row.ahead': 'Sales ganando',

  'dispute.heading': 'Quién absorbe una disputa',
  'dispute.bar.residual': 'tu resto',
  'dispute.bar.carry': 'costo financiero',
  'dispute.bar.funderLoses': 'pierde el proveedor de liquidez',
  'dispute.scale.zero': '0% de reembolso',
  'dispute.scale.breakeven': 'punto de equilibrio {percent}',
  'dispute.body':
    'Tu resto absorbe el primer {first} de cualquier reembolso, y el descuento del proveedor de liquidez cubre otro {extra} porque anticipó menos que su tope. Por encima del {breakeven}, el proveedor de liquidez pierde dinero. Un reembolso total le cuesta {advance}, algo que ningún tope resuelve y para lo que sirve exigir un Tercer Votante aprobado.',
  'dispute.table.refund': 'Reembolso',
  'dispute.table.funderPnl': 'Resultado del proveedor de liquidez',
  'dispute.table.residual': 'Tu resto',
  'dispute.table.keep': 'Te quedas con',
  'dispute.noRecourse': 'Sin recurso: el anticipo que ya recibiste no se te reclama.',

  'step3.eyebrow': 'Paso 3: por qué tu cliente dice que sí',
  'step3.title': 'Págale {amount} por fondear el pago por adelantado',
  'step3.body':
    'Conservar {invoice} durante {days} días le rinde {earn}. Por eso paga tarde. Ofrécele un descuento que valga más y pagar hoy pasa a ser el mejor trato; además, si no entregas, recupera su dinero. Esa protección es gratis.',
  'step3.yield.label': 'Lo que le rinde su efectivo (%)',
  'step3.yield.help':
    'El interés que gana mientras conserva tu dinero. La tasa libre de riesgo es {riskFree}% (SOFR, 28 jul 2026).',
  'step3.share.label': 'Parte del margen para el comprador (%)',
  'step3.share.help':
    '{spread} sobre la mesa. Con el {share}, tu cliente se queda con {buyerCut} y tú con {yourCut}.',
  'step3.row.discount': 'Descuento en su factura',
  'step3.row.waiting': 'Lo que ganaría esperando',
  'step3.row.betterOff': 'Sale ganando',
  'step3.row.betterOff.sub': 'equivale a una TAE del {apr} sobre el efectivo',

  'message.eyebrow': 'Envíaselo',
  'message.title': 'El mensaje que hace la propuesta',
  'message.intro':
    'Armado con tus números de arriba: se actualiza cuando mueves los controles. Cópialo en un correo o en WhatsApp y edítalo como quieras.',
  'message.customerName': 'Nombre de tu cliente',
  'message.nudge': 'Primero agrega su nombre.',
  'message.signOff': 'Firma como',
  'message.copy': 'Copiar mensaje',
  'message.copied': 'Copiado',
  'message.placeholder.customer': '[nombre del cliente]',
  'message.placeholder.you': '[tu nombre]',
  'message.text':
    'Hola, {customer}:\n\nUna propuesta sobre nuestra factura de {invoice}, que vence el {due}.\n\nHoy te conviene pagar al final del plazo: conservar el efectivo durante {days} días te rinde aproximadamente {earn} al {yield}.\n\nQueremos mejorar eso. Fondea la factura hoy como un pago protegido y te descontamos {discount}: pagas {face} en lugar de {invoice}. Eso equivale a ganar una TAE del {apr} sobre el efectivo en el mismo período, mejor que conservarlo.\n\nEl dinero no nos llega a nosotros. Queda bloqueado en un pago protegido de Stabledrop hasta el {due}, el día en que habrías pagado de todos modos, y solo entonces se libera a nuestro favor si hemos entregado. Si no, lo recuperas. La protección al comprador y la gestión de disputas vienen incluidas.\n\nPagar así nos ayuda de verdad: garantiza el cobro a tiempo y nos permite vender el pago protegido para acceder antes al capital y seguir trabajando en tus próximos pedidos.\n\nCon gusto repasamos los números.\n\n{signOff}',

  'all.eyebrow': 'Todo junto',
  'all.row.invoice': 'Tu factura',
  'all.row.discount': 'Descuento del cliente',
  'all.row.fee': 'Comisión de Stabledrop ({fee})',
  'all.row.funderCut': 'Parte del proveedor de liquidez',
  'all.row.total': 'Terminas con',
  'all.row.oldWay': 'A la antigua: pedir prestado al {rate}',
  'all.row.keep': 'Te quedas con',
  'all.body':
    'Tú ganas, tu cliente gana y los incobrables desaparecen. Nadie pagó por eso: es lo que vale {out} el riesgo de crédito de la operación.',
  'all.body.out': 'sacar',

  'year.eyebrow': 'El verdadero premio: tu año',
  'year.body':
    'Cada trabajo inmoviliza tu dinero durante {cycle} días: {job} trabajando y {terms} esperando el cobro. Cobra el primer día y la espera desaparece: el mismo dinero arranca el siguiente trabajo de inmediato.',
  'year.jobDays.label': 'Cuánto dura un trabajo (días)',
  'year.jobDays.help': 'Del pedido a la entrega. Lo demás del ciclo es solo espera.',
  'year.now': 'Como estás ahora',
  'year.dayOne': 'Cobrando el primer día',
  'year.cycle': 'ciclo de {days} días',
  'year.jobsPerYear': '{jobs} trabajos/año',
  'year.row.capacity': 'Capacidad de ingresos extra',
  'year.row.capacity.sub': 'El mismo dinero. Nada prestado.',
  'year.row.extraJobs': 'Trabajos extra / año',
  'year.closing.bold': '{multiple}× los ingresos con el mismo fondo.',
  'year.closing.rest':
    'Igual tienes que conseguir el trabajo, pero el dinero ya no es lo que te frena.',

  'cta.findOutMore': 'Más información',
  'cta.export': 'Exportar a Excel',

  'footnote.body':
    'El descuento es el {discount} de tu factura: un descuento comercial, no un interés. No se invierte nada; el pago siempre puede pagarse completo. La comisión de Stabledrop es un {fee} fijo del importe protegido. El tope preferente y la tasa de descuento los fija el proveedor de liquidez, no Stabledrop; el resto es lo que deja el tope y se paga después del proveedor de liquidez. Las bandas de los controles son indicativas de papel comercial comparable, de corto plazo y con garantía, no cotizaciones. Mínimo libre de riesgo {riskFree}% (SOFR, 28 jul 2026; usa SONIA para libras esterlinas). La comparación con pedir prestado se basa en las tarifas publicadas por iwoca (desde 1.5%/mes; TAE representativa del 40%). Interés simple, real/365. Son estimaciones, no asesoría financiera.',
  'footnote.company':
    '© 2026 Conduit UCPI. Pagos en blockchain con protección integrada. Empresa n.º 880319.',

  'sheet.name': 'Oferta de cobro anticipado',
  'sheet.title': 'Stabledrop — oferta de cobro anticipado',
  'sheet.inputs': 'DATOS',
  'sheet.invoice': 'Factura',
  'sheet.terms': 'Plazo de pago (días)',
  'sheet.badDebt': 'Incobrables hoy (%)',
  'sheet.cap': 'Tope preferente (%)',
  'sheet.discountRate': 'Tasa de descuento (%/año)',
  'sheet.borrowRate': 'Costo de pedir prestado (%/año)',
  'sheet.buyerYield': 'Rendimiento del comprador (%/año)',
  'sheet.buyerShare': 'Parte del margen para el comprador (%)',
  'sheet.jobDays': 'Duración del trabajo (días)',
  'sheet.fee': 'Comisión de Stabledrop (%)',
  'sheet.deal': 'LA OPERACIÓN',
  'sheet.forgoneYield': 'Rendimiento al que renuncia el comprador',
  'sheet.borrowingAvoided': 'Préstamo evitado',
  'sheet.badDebtAvoided': 'Incobrables evitados',
  'sheet.locked': 'Bloqueado en el pago protegido',
  'sheet.feeAmount': 'Comisión de Stabledrop',
  'sheet.toSell': 'Pago protegido, tuyo para vender',
  'sheet.senior': 'Derecho preferente del proveedor de liquidez',
  'sheet.advance': 'Efectivo hoy (anticipo)',
  'sheet.residual': 'Tu resto al liberarse',
  'sheet.breakeven': '% de reembolso de equilibrio del proveedor de liquidez',
  'sheet.year': 'TU AÑO',
  'sheet.cycleNow': 'Ciclo actual (días)',
  'sheet.jobsNow': 'Trabajos/año hoy',
  'sheet.revenueNow': 'Ingresos hoy',
  'sheet.cycleDayOne': 'Ciclo cobrando el primer día',
  'sheet.jobsDayOne': 'Trabajos/año cobrando el primer día',
  'sheet.revenueDayOne': 'Ingresos cobrando el primer día',
  'sheet.multiple': 'Múltiplo',
};

export const useEarlyPaymentOfferT = createTranslator({ en, es });
export const earlyPaymentOfferEn = en;
export const earlyPaymentOfferEs = es;
