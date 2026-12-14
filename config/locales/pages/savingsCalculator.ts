import { createTranslator, PageCatalogue } from '@conduit-ucpi/whitelabel-sdk';

/**
 * The words of /merchant-savings-calculator, and of the spreadsheet it exports.
 *
 * Only words live here. The rates, the sums and the figures a sentence is built from stay in the
 * page; a sentence with a figure in it has a {blank} the page fills.
 */
const en = {
  'seo.title': 'Merchant Savings Calculator - Compare Card vs Stablecoin Payment Costs',
  'seo.description':
    'Calculate how much you can save by accepting stablecoin payments instead of traditional card payments. Compare interchange fees, network fees, chargeback costs, and more.',
  'seo.appName': 'Merchant Savings Calculator',
  'seo.appDescription':
    'Interactive calculator comparing traditional card payment costs vs protected stablecoin payment costs for online merchants',

  'header.title': 'Checkout Cost Calculator',
  'header.subtitle': "See what you're really paying for",

  'input.monthlyVolume': 'Monthly Card Volume',
  'input.monthlyVolume.hint': 'Slider: $1k - $50M (type for higher amounts)',
  'input.avgTransaction': 'Average Transaction',
  'input.avgTransaction.hint': 'Slider: $10 - $5k (type for higher amounts)',
  'input.chargebackRate': 'Chargeback Rate',
  'input.chargebackRate.hint': 'Slider: 0% - 5% (type for higher rates)',
  'input.profitMargin': 'Current Profit Margin',
  'input.profitMargin.hint': 'Slider: 0% - 50% (type for higher margins)',

  'result.annualSavings': 'Annual Savings',
  'result.lessThanCards': '{percent} less than cards',
  'result.currentProfit': 'Current Profit',
  'result.newProfit': 'New Profit',
  'result.profitIncrease': 'Profit Increase',
  'result.cardProcessing': 'Card Processing',
  'result.ofVolume': '{percent} of volume',
  'result.partialAdoption': 'Even with just 5% adoption',
  'result.savedPerYear': '{amount}/year saved',

  'cta.findOutMore': 'Find out more',
  'cta.export': 'Export',
  'cta.export.title': 'Download as spreadsheet',

  'label.stablecoin': 'Stablecoin',
  'label.cardPayment': 'Card Payment',
  'label.card': 'Card',
  'label.cardTotal': 'Card Total',
  'label.stablecoinTotal': 'Stablecoin Total',

  'table.costCategory': 'Cost Category',
  'table.annualTotal': 'Annual Total',
  'table.onVolume': 'on {amount} volume',
  'table.annualTotalOnVolume': 'Annual Total on {amount} volume',

  'row.processing': 'Payment processing fee',
  'row.processing.cardNote': 'Broken out below',
  'row.processing.stablecoinNote': "1% — that's it",
  'row.interchange': 'Interchange fees',
  'row.interchange.cardNote': '~2% to issuing bank',
  'row.interchange.stablecoinNote': 'No intermediaries',
  'row.network': 'Network fees',
  'row.network.cardNote': '0.14% to Visa/MC',
  'row.network.stablecoinNote': 'No card network',
  'row.processorMarkup': 'Processor markup',
  'row.processorMarkup.cardNote': '~0.4%',
  'row.processorMarkup.stablecoinNote': 'No processor',
  'row.perTransaction': 'Per-transaction fees',
  'row.perTransaction.cardNote': '$0.25 each',
  'row.perTransaction.stablecoinNote': 'None',
  'row.pci': 'PCI compliance',
  'row.pci.cardNote': 'Annual audit',
  'row.pci.stablecoinNote': 'No card data',
  'row.chargeback': 'Chargeback fees',
  'row.chargeback.cardNote': '$20 × {count} disputes',
  'row.chargeback.stablecoinNote': 'Protected payments, not chargebacks',
  'row.fraud': 'Fraud losses',
  'row.fraud.cardNote': '~0.5% CNP fraud',
  'row.fraud.stablecoinNote': 'No stolen card numbers',
  'row.settlement': 'Settlement delay cost',
  'row.settlement.cardNote': '2-3 day float',
  'row.settlement.stablecoinNote': 'Instant settlement',
  'row.gas': 'Gas fees',
  'row.gas.cardNote': 'N/A',
  'row.gas.stablecoinNote': 'Covered',

  'footer.disclaimer':
    'Estimates based on typical e-commerce card-not-present rates. Actual costs vary by merchant category, processor, and card mix. Traditional costs assume: interchange (~2%), network fees (0.14%), processor markup (0.4%), per-transaction fees ($0.25), PCI compliance ($300/yr), chargeback fees ($20 each), estimated fraud losses (0.5% of volume), and opportunity cost of 3-day settlement float at 8% annual rate.',

  // The exported spreadsheet. Labels it shares with the page use the page's entries above.
  'sheet.name': 'Cost Comparison',
  'sheet.profitMargin': 'Profit Margin',
  'sheet.changeValues': '← Change these values',
  'sheet.annualVolume': 'Annual Volume',
  'sheet.annualTransactions': 'Annual Transactions',
  'sheet.annualChargebacks': 'Annual Chargebacks',
  'sheet.row.interchange': 'Interchange fees (~2%)',
  'sheet.row.network': 'Network fees (0.14%)',
  'sheet.row.processorMarkup': 'Processor markup (0.4%)',
  'sheet.row.perTransaction': 'Per-transaction ($0.25)',
  'sheet.row.chargeback': 'Chargeback fees ($20)',
  'sheet.row.fraud': 'Fraud losses (0.5%)',
  'sheet.annualTotal': 'ANNUAL TOTAL',
  'sheet.percentOfVolume': '% of volume',
  'sheet.savingsVsCards': 'Savings vs Cards',
  'sheet.partialAdoption': 'Even with 5% adoption',
  'sheet.disclaimer':
    'Estimates based on typical e-commerce card-not-present rates. Actual costs vary by merchant category, processor, and card mix.',
} as const;

const es: PageCatalogue<typeof en> = {
  'seo.title': 'Calculadora de ahorro para comercios - Compara los costos de pagos con tarjeta y con stablecoin',
  'seo.description':
    'Calcula cuánto puedes ahorrar si aceptas pagos con stablecoin en lugar de pagos tradicionales con tarjeta. Compara comisiones de intercambio, comisiones de red, costos de contracargos y más.',
  'seo.appName': 'Calculadora de ahorro para comercios',
  'seo.appDescription':
    'Calculadora interactiva que compara los costos de los pagos tradicionales con tarjeta con los costos de los pagos protegidos con stablecoin para comercios en línea',

  'header.title': 'Calculadora de costos de checkout',
  'header.subtitle': 'Mira por qué estás pagando en realidad',

  'input.monthlyVolume': 'Volumen mensual con tarjeta',
  'input.monthlyVolume.hint': 'Control deslizante: $1k - $50M (escribe para montos mayores)',
  'input.avgTransaction': 'Transacción promedio',
  'input.avgTransaction.hint': 'Control deslizante: $10 - $5k (escribe para montos mayores)',
  'input.chargebackRate': 'Tasa de contracargos',
  'input.chargebackRate.hint': 'Control deslizante: 0% - 5% (escribe para tasas mayores)',
  'input.profitMargin': 'Margen de ganancia actual',
  'input.profitMargin.hint': 'Control deslizante: 0% - 50% (escribe para márgenes mayores)',

  'result.annualSavings': 'Ahorro anual',
  'result.lessThanCards': '{percent} menos que con tarjetas',
  'result.currentProfit': 'Ganancia actual',
  'result.newProfit': 'Nueva ganancia',
  'result.profitIncrease': 'Aumento de la ganancia',
  'result.cardProcessing': 'Procesamiento con tarjeta',
  'result.ofVolume': '{percent} del volumen',
  'result.partialAdoption': 'Incluso con solo un 5% de adopción',
  'result.savedPerYear': '{amount}/año de ahorro',

  'cta.findOutMore': 'Más información',
  'cta.export': 'Exportar',
  'cta.export.title': 'Descargar como hoja de cálculo',

  'label.stablecoin': 'Stablecoin',
  'label.cardPayment': 'Pago con tarjeta',
  'label.card': 'Tarjeta',
  'label.cardTotal': 'Total con tarjeta',
  'label.stablecoinTotal': 'Total con stablecoin',

  'table.costCategory': 'Categoría de costo',
  'table.annualTotal': 'Total anual',
  'table.onVolume': 'sobre un volumen de {amount}',
  'table.annualTotalOnVolume': 'Total anual sobre un volumen de {amount}',

  'row.processing': 'Comisión por procesamiento de pagos',
  'row.processing.cardNote': 'Desglosado abajo',
  'row.processing.stablecoinNote': '1% — eso es todo',
  'row.interchange': 'Comisiones de intercambio',
  'row.interchange.cardNote': '~2% para el banco emisor',
  'row.interchange.stablecoinNote': 'Sin intermediarios',
  'row.network': 'Comisiones de red',
  'row.network.cardNote': '0.14% para Visa/MC',
  'row.network.stablecoinNote': 'Sin red de tarjetas',
  'row.processorMarkup': 'Margen del procesador',
  'row.processorMarkup.cardNote': '~0.4%',
  'row.processorMarkup.stablecoinNote': 'Sin procesador',
  'row.perTransaction': 'Comisiones por transacción',
  'row.perTransaction.cardNote': '$0.25 cada una',
  'row.perTransaction.stablecoinNote': 'Ninguna',
  'row.pci': 'Cumplimiento de PCI',
  'row.pci.cardNote': 'Auditoría anual',
  'row.pci.stablecoinNote': 'Sin datos de tarjetas',
  'row.chargeback': 'Comisiones por contracargo',
  'row.chargeback.cardNote': '$20 × {count} disputas',
  'row.chargeback.stablecoinNote': 'Pagos protegidos, no contracargos',
  'row.fraud': 'Pérdidas por fraude',
  'row.fraud.cardNote': '~0.5% de fraude sin tarjeta presente',
  'row.fraud.stablecoinNote': 'Sin números de tarjeta robados',
  'row.settlement': 'Costo por demora en la liquidación',
  'row.settlement.cardNote': 'Dinero en tránsito 2-3 días',
  'row.settlement.stablecoinNote': 'Liquidación instantánea',
  'row.gas': 'Comisiones de gas',
  'row.gas.cardNote': 'N/D',
  'row.gas.stablecoinNote': 'Cubiertas',

  'footer.disclaimer':
    'Estimaciones basadas en tarifas típicas de comercio electrónico sin tarjeta presente. Los costos reales varían según la categoría del comercio, el procesador y la combinación de tarjetas. Los costos tradicionales suponen: intercambio (~2%), comisiones de red (0.14%), margen del procesador (0.4%), comisiones por transacción ($0.25), cumplimiento de PCI ($300/año), comisiones por contracargo ($20 cada una), pérdidas estimadas por fraude (0.5% del volumen) y el costo de oportunidad de 3 días de dinero en tránsito hasta la liquidación, a una tasa anual del 8%.',

  'sheet.name': 'Comparación de costos',
  'sheet.profitMargin': 'Margen de ganancia',
  'sheet.changeValues': '← Cambia estos valores',
  'sheet.annualVolume': 'Volumen anual',
  'sheet.annualTransactions': 'Transacciones anuales',
  'sheet.annualChargebacks': 'Contracargos anuales',
  'sheet.row.interchange': 'Comisiones de intercambio (~2%)',
  'sheet.row.network': 'Comisiones de red (0.14%)',
  'sheet.row.processorMarkup': 'Margen del procesador (0.4%)',
  'sheet.row.perTransaction': 'Por transacción ($0.25)',
  'sheet.row.chargeback': 'Comisiones por contracargo ($20)',
  'sheet.row.fraud': 'Pérdidas por fraude (0.5%)',
  'sheet.annualTotal': 'TOTAL ANUAL',
  'sheet.percentOfVolume': '% del volumen',
  'sheet.savingsVsCards': 'Ahorro frente a tarjetas',
  'sheet.partialAdoption': 'Incluso con un 5% de adopción',
  'sheet.disclaimer':
    'Estimaciones basadas en tarifas típicas de comercio electrónico sin tarjeta presente. Los costos reales varían según la categoría del comercio, el procesador y la combinación de tarjetas.',
};

export const useSavingsCalculatorT = createTranslator({ en, es });
export const savingsCalculatorEn = en;
export const savingsCalculatorEs = es;
