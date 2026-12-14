/**
 * /merchant-savings-calculator in Spanish (14 Dec 2026).
 *
 * The calculator's words were written straight into the page, so a Spanish reader got English.
 * They now come from config/locales/pages/savingsCalculator.ts. The sums are untouched: the same
 * figures appear in both languages.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { I18nProvider } from '@conduit-ucpi/whitelabel-sdk';

jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/merchant-savings-calculator', query: {}, asPath: '/merchant-savings-calculator' }),
}));
jest.mock('@/components/SEO', () => ({
  __esModule: true,
  default: ({ title, description }: { title: string; description: string }) => (
    <div data-testid="seo" data-title={title} data-description={description} />
  ),
}));

import MerchantSavingsCalculator from '@/pages/merchant-savings-calculator';
import { savingsCalculatorEn, savingsCalculatorEs } from '@/config/locales/pages/savingsCalculator';

afterEach(() => window.history.pushState({}, '', '/'));

describe('in Spanish', () => {
  const inSpanish = () => {
    window.history.pushState({}, '', '/?lang=es');
    return render(<I18nProvider><MerchantSavingsCalculator /></I18nProvider>);
  };

  it('shows the headings, labels and buttons in Spanish', async () => {
    inSpanish();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Calculadora de costos de checkout' })).toBeInTheDocument()
    );
    expect(screen.getByText('Volumen mensual con tarjeta')).toBeInTheDocument();
    expect(screen.getByText('Tasa de contracargos')).toBeInTheDocument();
    expect(screen.getByText('Ahorro anual')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Más información' })).toHaveAttribute('href', '/merchant');
    expect(screen.getByRole('button', { name: 'Exportar' })).toHaveAttribute('title', 'Descargar como hoja de cálculo');

    expect(screen.queryByText('Checkout Cost Calculator')).toBeNull();
    expect(screen.queryByText('Monthly Card Volume')).toBeNull();
    expect(screen.queryByText('Chargeback Rate')).toBeNull();
    expect(screen.queryByText('Annual Savings')).toBeNull();
    expect(screen.queryByText('Find out more')).toBeNull();
    expect(screen.queryByText('Export')).toBeNull();
  });

  it('shows the comparison table and the sentences built from figures in Spanish, with the same figures', async () => {
    const { container } = inSpanish();
    await waitFor(() => expect(screen.getAllByText('Comisiones de intercambio').length).toBe(2));
    expect(screen.getAllByText('Comisiones por contracargo').length).toBe(2);
    expect(screen.getAllByText('Pagos protegidos, no contracargos').length).toBe(2);
    // 25,000 / 75 × 12 = 4,000 payments a year, 0.5% of them disputed.
    expect(screen.getAllByText('$20 × 20 disputas').length).toBe(2);
    expect(screen.getByText('sobre un volumen de $300,000')).toBeInTheDocument();
    expect(screen.getByText('Total anual sobre un volumen de $300,000')).toBeInTheDocument();
    expect(screen.getAllByText('1.00% del volumen').length).toBeGreaterThan(0);

    const text = container.textContent || '';
    expect(text).toContain('menos que con tarjetas');
    expect(text).toContain('Estimaciones basadas en tarifas típicas');
    expect(text).not.toContain('Interchange fees');
    expect(text).not.toContain('disputes');
    expect(text).not.toContain('of volume');
    expect(text).not.toContain('less than cards');
    expect(text).not.toContain('Estimates based on');
  });

  it('gives the page a Spanish title and description', async () => {
    inSpanish();
    await waitFor(() =>
      expect(screen.getByTestId('seo')).toHaveAttribute('data-title', savingsCalculatorEs['seo.title'])
    );
    expect(screen.getByTestId('seo')).toHaveAttribute('data-description', savingsCalculatorEs['seo.description']);
  });
});

describe('in English, as before', () => {
  it('is word for word what it was', () => {
    const { container } = render(<MerchantSavingsCalculator />);
    expect(screen.getByRole('heading', { name: 'Checkout Cost Calculator' })).toBeInTheDocument();
    expect(screen.getByText("See what you're really paying for")).toBeInTheDocument();
    expect(screen.getByText('Slider: $1k - $50M (type for higher amounts)')).toBeInTheDocument();
    expect(screen.getAllByText('$20 × 20 disputes').length).toBe(2);
    expect(screen.getByText('on $300,000 volume')).toBeInTheDocument();
    expect(screen.getByText('Annual Total on $300,000 volume')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export' })).toHaveAttribute('title', 'Download as spreadsheet');
    expect(screen.getByTestId('seo')).toHaveAttribute(
      'data-title',
      'Merchant Savings Calculator - Compare Card vs Stablecoin Payment Costs'
    );
    expect(container.querySelector('footer')!.textContent!.trim()).toBe(
      'Estimates based on typical e-commerce card-not-present rates. Actual costs vary by merchant category, processor, and card mix. Traditional costs assume: interchange (~2%), network fees (0.14%), processor markup (0.4%), per-transaction fees ($0.25), PCI compliance ($300/yr), chargeback fees ($20 each), estimated fraud losses (0.5% of volume), and opportunity cost of 3-day settlement float at 8% annual rate.'
    );
  });
});

describe('the catalogue', () => {
  // The same in both languages: a word the Spanish voice keeps as it is, or a bare figure.
  const SAME_IN_BOTH = ['label.stablecoin', 'row.processorMarkup.cardNote'];

  it('has Spanish for every entry', () => {
    (Object.keys(savingsCalculatorEn) as Array<keyof typeof savingsCalculatorEn>).forEach((key) => {
      if (SAME_IN_BOTH.includes(key)) return;
      expect([key, savingsCalculatorEs[key]]).not.toEqual([key, savingsCalculatorEn[key]]);
    });
  });

  it('keeps every blank of a sentence built from figures', () => {
    (Object.keys(savingsCalculatorEn) as Array<keyof typeof savingsCalculatorEn>).forEach((key) => {
      const blanks = (s: string) => (s.match(/\{\w+\}/g) || []).sort();
      expect([key, blanks(savingsCalculatorEs[key])]).toEqual([key, blanks(savingsCalculatorEn[key])]);
    });
  });
});
