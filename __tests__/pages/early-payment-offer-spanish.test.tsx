/**
 * /early-payment-offer in Spanish (14 Dec 2026).
 *
 * The model's words were written straight into the page, so a Spanish reader got English. They now
 * come from config/locales/pages/earlyPaymentOffer.ts. The sums are untouched: the same figures
 * appear in both languages.
 */
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';

const sheetCalls: { rows?: unknown[][]; name?: string } = {};
jest.mock('xlsx', () => ({
  utils: {
    aoa_to_sheet: (rows: unknown[][]) => {
      sheetCalls.rows = rows;
      return {};
    },
    book_new: () => ({}),
    book_append_sheet: (_wb: unknown, _ws: unknown, name: string) => {
      sheetCalls.name = name;
    },
  },
  writeFile: jest.fn(),
}));
jest.mock('@/components/SEO', () => ({
  __esModule: true,
  default: ({ title, description }: { title: string; description: string }) => (
    <div data-testid="seo" data-title={title} data-description={description} />
  ),
}));

import EarlyPaymentOffer from '@/pages/early-payment-offer';
import { earlyPaymentOfferEn, earlyPaymentOfferEs } from '@/config/locales/pages/earlyPaymentOffer';

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  const inSpanish = () => {
    window.history.pushState({}, '', '/?lang=es');
    return render(<I18nProvider><EarlyPaymentOffer /></I18nProvider>);
  };

  it('shows the headings, labels and buttons in Spanish', async () => {
    inSpanish();
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('2.9× tus ingresoscon el mismo dinero')
    );
    expect(
      screen.getByRole('heading', { name: 'Tu cliente bloquea 98,466 en un pago protegido antes de que empieces' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'El mensaje que hace la propuesta' })).toBeInTheDocument();
    expect(screen.getByText('Importe de la factura')).toBeInTheDocument();
    expect(screen.getByLabelText('Valor de Importe de la factura')).toBeInTheDocument();
    expect(screen.getByLabelText('Plazo de pago (días)')).toBeInTheDocument();
    expect(screen.getByText('Efectivo hoy')).toBeInTheDocument();
    expect(screen.getByText('Quién absorbe una disputa')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tú asumes la primera pérdida/ })).toHaveTextContent('tope 90 · 15%/año');
    expect(screen.getByRole('columnheader', { name: 'Reembolso' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar mensaje' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar a Excel' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Más información' })).toHaveAttribute(
      'href',
      'https://stabledrop.me/merchant'
    );

    expect(screen.queryByText('Invoice amount')).toBeNull();
    expect(screen.queryByText('Cash today')).toBeNull();
    expect(screen.queryByText('Who absorbs a dispute')).toBeNull();
    expect(screen.queryByText('Refund')).toBeNull();
    expect(screen.queryByText('Copy message')).toBeNull();
    expect(screen.queryByText('Export to Excel')).toBeNull();
    expect(screen.queryByText('Find out more')).toBeNull();
  });

  it('shows the sentences built from figures in Spanish, with the same figures', async () => {
    const { container } = inSpanish();
    await waitFor(() => expect(screen.getByText('Paso 1: la garantía')).toBeInTheDocument());
    // 100,000 invoice, 60 days, first-loss preset: the figures the English page shows.
    expect(screen.getByText('85.6% del valor nominal, el primer día')).toBeInTheDocument();
    expect(screen.getByText('frente a pedir prestado al 30.0%')).toBeInTheDocument();
    expect(screen.getByText('≈ 2,000/factura')).toBeInTheDocument();
    expect(screen.getAllByText('60 días').length).toBeGreaterThan(0);
    expect(screen.getByText('ciclo de 90 días')).toBeInTheDocument();
    expect(screen.getByText('4.1 trabajos/año')).toBeInTheDocument();

    const text = container.textContent || '';
    expect(text).toContain('Un proveedor de liquidez compra un derecho preferente sobre tu pago protegido');
    expect(text).toContain('Tu resto absorbe el primer 10.0% de cualquier reembolso');
    expect(text).toContain('para lo que sirve exigir un Tercer Votante aprobado');
    expect(text).toContain('Hola, [nombre del cliente]:');
    expect(text).toContain('Una propuesta sobre nuestra factura de 100,000');
    expect(text).toContain('[tu nombre]');
    expect(text).toContain('un descuento comercial, no un interés');
    expect(text).not.toContain('A funder buys');
    expect(text).not.toContain('of any refund');
    expect(text).not.toContain('[customer name]');
    expect(text).not.toContain('Estimates, not financial advice');
    expect(text).not.toContain('days');
    expect(text).not.toContain('residual');
    expect(text).not.toContain('Your ');
  });

  it('asks for the name in Spanish, and exports a Spanish spreadsheet with the same formulas', async () => {
    inSpanish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copiar mensaje' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Copiar mensaje' }));
    expect(screen.getByText('Primero agrega su nombre.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Exportar a Excel' }));
    expect(sheetCalls.name).toBe('Oferta de cobro anticipado');
    expect(sheetCalls.rows![3]).toEqual(['Factura', 100000]);
    expect(sheetCalls.rows![24]).toEqual(['Efectivo hoy (anticipo)', { f: 'B23-B24' }]);
    expect(sheetCalls.rows).toHaveLength(37);
  });

  it('gives the page a Spanish title and description', async () => {
    inSpanish();
    await waitFor(() =>
      expect(screen.getByTestId('seo')).toHaveAttribute('data-title', earlyPaymentOfferEs['seo.title'])
    );
    expect(screen.getByTestId('seo')).toHaveAttribute('data-description', earlyPaymentOfferEs['seo.description']);
  });
});

describe('in English, as before', () => {
  it('is word for word what it was', () => {
    const { container } = render(<EarlyPaymentOffer />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('2.9× your revenueon the same money');
    expect(
      screen.getByRole('heading', { name: 'Your customer locks 98,466 into a protected payment before you start' })
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Invoice amount value')).toBeInTheDocument();
    expect(screen.getByText('85.6% of face, day one')).toBeInTheDocument();
    expect(screen.getByText('cap 90 · 15%/yr')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy message' })).toBeInTheDocument();
    expect(screen.getByTestId('seo')).toHaveAttribute(
      'data-title',
      'Triple Your Revenue by Changing Payment Terms — Stabledrop'
    );
    const text = container.textContent || '';
    expect(text).toContain(
      "It's out of their account and locked. On "
    );
    expect(text).toContain(
      "you'd pay to borrow. No personal guarantee — there's no loan, so there's nothing to secure against your house."
    );
    expect(text).toContain('Hi [customer name],\n\nA proposal on our 100,000 invoice, due ');
    expect(text).toContain('© 2026 Conduit UCPI. Payments on blockchain with built in protection. Company No. 880319.');

    fireEvent.click(screen.getByRole('button', { name: 'Export to Excel' }));
    expect(sheetCalls.name).toBe('Early payment offer');
    expect(sheetCalls.rows![0]).toEqual(['Stabledrop — early payment offer', '']);
    expect(sheetCalls.rows![20]).toEqual(['Stabledrop fee', { f: 'B20*B13/100' }]);
  });
});

describe('the catalogue', () => {
  it('has Spanish for every entry', () => {
    (Object.keys(earlyPaymentOfferEn) as Array<keyof typeof earlyPaymentOfferEn>).forEach((key) => {
      expect([key, earlyPaymentOfferEs[key]]).not.toEqual([key, earlyPaymentOfferEn[key]]);
    });
  });

  it('keeps every blank of a sentence built from figures', () => {
    (Object.keys(earlyPaymentOfferEn) as Array<keyof typeof earlyPaymentOfferEn>).forEach((key) => {
      const blanks = (s: string) => (s.match(/\{\w+\}/g) || []).sort();
      expect([key, blanks(earlyPaymentOfferEs[key])]).toEqual([key, blanks(earlyPaymentOfferEn[key])]);
    });
  });

  it('keeps the sheet name within what Excel allows', () => {
    expect(earlyPaymentOfferEs['sheet.name'].length).toBeLessThanOrEqual(31);
  });
});
