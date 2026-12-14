import { useState, useMemo } from 'react';
import SEO from '@/components/SEO';
import { useSavingsCalculatorT } from '@/config/locales/pages/savingsCalculator';

interface CostRow {
  label: string;
  traditional: number;
  stablecoin: number;
  traditionalNote: string;
  stablecoinNote: string;
  highlight: boolean;
}

interface Calculations {
  yearlyVolume: number;
  yearlyTransactions: number;
  yearlyChargebacks: number;
  rows: CostRow[];
  traditionalTotal: number;
  traditionalPercent: number;
  stablecoinTotal: number;
  stablecoinPercent: number;
  annualSavings: number;
  savingsPercent: number;
  currentProfit: number | null;
  profitIncrease: number | null;
  newProfit: number | null;
}

export default function MerchantSavingsCalculator() {
  const t = useSavingsCalculatorT();
  const [monthlyVolume, setMonthlyVolume] = useState(25000);
  const [avgTransaction, setAvgTransaction] = useState(75);
  const [chargebackRate, setChargebackRate] = useState(0.5);
  const [profitMargin, setProfitMargin] = useState<number | null>(10);

  const calculations: Calculations = useMemo(() => {
    const monthlyTransactions = monthlyVolume / avgTransaction;
    const yearlyVolume = monthlyVolume * 12;
    const yearlyTransactions = monthlyTransactions * 12;
    const yearlyChargebacks = Math.round(yearlyTransactions * (chargebackRate / 100));

    // Traditional card costs
    const interchange = yearlyVolume * 0.02;
    const networkFee = yearlyVolume * 0.0014;
    const processorMarkup = yearlyVolume * 0.004;
    const perTransactionFee = yearlyTransactions * 0.25;
    const pciCompliance = 300;
    const chargebackFees = yearlyChargebacks * 20;
    const fraudLosses = yearlyVolume * 0.005;
    const floatCost = (monthlyVolume * 0.08 * 3) / 365 * 12;

    const traditionalTotal = interchange + networkFee + processorMarkup +
      perTransactionFee + pciCompliance + chargebackFees + fraudLosses + floatCost;

    const traditionalPercent = (traditionalTotal / yearlyVolume) * 100;

    // Stablecoin escrow costs
    const escrowFee = yearlyVolume * 0.01;

    const stablecoinTotal = escrowFee;
    const stablecoinPercent = (stablecoinTotal / yearlyVolume) * 100;

    const annualSavings = traditionalTotal - stablecoinTotal;
    const savingsPercent = (annualSavings / traditionalTotal) * 100;

    // Profit calculations (only if margin provided)
    const currentProfit = profitMargin ? yearlyVolume * (profitMargin / 100) : null;
    const profitIncrease = currentProfit ? (annualSavings / currentProfit) * 100 : null;
    const newProfit = currentProfit ? currentProfit + annualSavings : null;

    return {
      yearlyVolume,
      yearlyTransactions: Math.round(yearlyTransactions),
      yearlyChargebacks,
      rows: [
        {
          label: t('row.processing'),
          traditional: 0,
          stablecoin: escrowFee,
          traditionalNote: t('row.processing.cardNote'),
          stablecoinNote: t('row.processing.stablecoinNote'),
          highlight: false
        },
        {
          label: t('row.interchange'),
          traditional: interchange,
          stablecoin: 0,
          traditionalNote: t('row.interchange.cardNote'),
          stablecoinNote: t('row.interchange.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.network'),
          traditional: networkFee,
          stablecoin: 0,
          traditionalNote: t('row.network.cardNote'),
          stablecoinNote: t('row.network.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.processorMarkup'),
          traditional: processorMarkup,
          stablecoin: 0,
          traditionalNote: t('row.processorMarkup.cardNote'),
          stablecoinNote: t('row.processorMarkup.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.perTransaction'),
          traditional: perTransactionFee,
          stablecoin: 0,
          traditionalNote: t('row.perTransaction.cardNote'),
          stablecoinNote: t('row.perTransaction.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.pci'),
          traditional: pciCompliance,
          stablecoin: 0,
          traditionalNote: t('row.pci.cardNote'),
          stablecoinNote: t('row.pci.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.chargeback'),
          traditional: chargebackFees,
          stablecoin: 0,
          traditionalNote: t('row.chargeback.cardNote', { count: yearlyChargebacks }),
          stablecoinNote: t('row.chargeback.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.fraud'),
          traditional: fraudLosses,
          stablecoin: 0,
          traditionalNote: t('row.fraud.cardNote'),
          stablecoinNote: t('row.fraud.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.settlement'),
          traditional: floatCost,
          stablecoin: 0,
          traditionalNote: t('row.settlement.cardNote'),
          stablecoinNote: t('row.settlement.stablecoinNote'),
          highlight: true
        },
        {
          label: t('row.gas'),
          traditional: 0,
          stablecoin: 0,
          traditionalNote: t('row.gas.cardNote'),
          stablecoinNote: t('row.gas.stablecoinNote'),
          highlight: false
        },
      ],
      traditionalTotal,
      traditionalPercent,
      stablecoinTotal,
      stablecoinPercent,
      annualSavings,
      savingsPercent,
      currentProfit,
      profitIncrease,
      newProfit
    };
  }, [monthlyVolume, avgTransaction, chargebackRate, profitMargin, t]);

  const exportSpreadsheet = async () => {
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Conduit Checkout Cost Calculator';
    const ws = wb.addWorksheet(t('sheet.name'));

    // Column widths
    ws.columns = [
      { width: 28 },  // A - labels
      { width: 18 },  // B - values / card
      { width: 18 },  // C - stablecoin
      { width: 6 },   // D - spacer
      { width: 22 },  // E - summary labels
      { width: 18 },  // F - summary values
    ];

    // Styles
    const green = '00FF88';
    const red = 'FF4444';
    const dark = '0A0A0A';
    const darkBg = '111111';
    const headerFont = { bold: true, size: 14, color: { argb: 'FFFFFF' } };
    const subFont = { bold: true, size: 11, color: { argb: '888888' } };
    const inputFont = { bold: true, size: 12, color: { argb: green } };
    const labelFont = { size: 10, color: { argb: 'AAAAAA' } };
    const cardFont = { bold: true, size: 11, color: { argb: red } };
    const stableFont = { bold: true, size: 11, color: { argb: green } };
    const currency = '#,##0';
    const currencyDec = '#,##0.00';
    const pct = '0.00%';

    const fillDark = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: dark } };
    const fillRow = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: darkBg } };
    const fillHeader = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: '1A1A1A' } };

    // Fill entire sheet background
    for (let r = 1; r <= 40; r++) {
      const row = ws.getRow(r);
      for (let c = 1; c <= 6; c++) {
        row.getCell(c).fill = fillDark;
        row.getCell(c).font = { color: { argb: 'E8E8E8' }, size: 10 };
      }
    }

    // ── Title ──
    const titleCell = ws.getCell('A1');
    titleCell.value = t('header.title');
    titleCell.font = headerFont;
    titleCell.fill = fillDark;

    // ── Inputs (rows 3-6) ──
    // Labels in A, editable values in B
    ws.getCell('A3').value = t('input.monthlyVolume');
    ws.getCell('A3').font = labelFont;
    ws.getCell('B3').value = monthlyVolume;
    ws.getCell('B3').numFmt = currency;
    ws.getCell('B3').font = inputFont;
    ws.getCell('B3').fill = fillRow;

    ws.getCell('A4').value = t('input.avgTransaction');
    ws.getCell('A4').font = labelFont;
    ws.getCell('B4').value = avgTransaction;
    ws.getCell('B4').numFmt = currency;
    ws.getCell('B4').font = inputFont;
    ws.getCell('B4').fill = fillRow;

    ws.getCell('A5').value = t('input.chargebackRate');
    ws.getCell('A5').font = labelFont;
    ws.getCell('B5').value = chargebackRate / 100;
    ws.getCell('B5').numFmt = pct;
    ws.getCell('B5').font = inputFont;
    ws.getCell('B5').fill = fillRow;

    ws.getCell('A6').value = t('sheet.profitMargin');
    ws.getCell('A6').font = labelFont;
    ws.getCell('B6').value = profitMargin ? profitMargin / 100 : 0;
    ws.getCell('B6').numFmt = pct;
    ws.getCell('B6').font = inputFont;
    ws.getCell('B6').fill = fillRow;

    ws.getCell('C3').value = t('sheet.changeValues');
    ws.getCell('C3').font = { italic: true, size: 9, color: { argb: '666666' } };

    // ── Derived values (row 8-10) ──
    // B3=monthlyVolume, B4=avgTransaction, B5=chargebackRate
    ws.getCell('A8').value = t('sheet.annualVolume');
    ws.getCell('A8').font = labelFont;
    ws.getCell('B8').value = { formula: 'B3*12' };
    ws.getCell('B8').numFmt = currency;
    ws.getCell('B8').font = { bold: true, size: 11, color: { argb: 'FFFFFF' } };

    ws.getCell('A9').value = t('sheet.annualTransactions');
    ws.getCell('A9').font = labelFont;
    ws.getCell('B9').value = { formula: 'ROUND((B3/B4)*12,0)' };
    ws.getCell('B9').numFmt = '#,##0';
    ws.getCell('B9').font = { size: 11, color: { argb: 'FFFFFF' } };

    ws.getCell('A10').value = t('sheet.annualChargebacks');
    ws.getCell('A10').font = labelFont;
    ws.getCell('B10').value = { formula: 'ROUND(B9*B5,0)' };
    ws.getCell('B10').numFmt = '#,##0';
    ws.getCell('B10').font = { size: 11, color: { argb: 'FFFFFF' } };

    // ── Cost Comparison Table (row 12+) ──
    const tableStart = 12;

    // Header row
    ws.getCell(`A${tableStart}`).value = t('table.costCategory');
    ws.getCell(`A${tableStart}`).font = subFont;
    ws.getCell(`A${tableStart}`).fill = fillHeader;
    ws.getCell(`B${tableStart}`).value = t('label.cardPayment');
    ws.getCell(`B${tableStart}`).font = { bold: true, size: 11, color: { argb: red } };
    ws.getCell(`B${tableStart}`).fill = fillHeader;
    ws.getCell(`C${tableStart}`).value = t('label.stablecoin');
    ws.getCell(`C${tableStart}`).font = { bold: true, size: 11, color: { argb: green } };
    ws.getCell(`C${tableStart}`).fill = fillHeader;

    // Cost rows with formulas referencing B8 (annual volume), B9 (annual txns), B10 (annual chargebacks)
    const costRows: Array<{ label: string; cardFormula: string; stableFormula: string }> = [
      { label: t('row.processing'), cardFormula: '0',              stableFormula: 'B8*0.01' },
      { label: t('sheet.row.interchange'), cardFormula: 'B8*0.02',       stableFormula: '0' },
      { label: t('sheet.row.network'), cardFormula: 'B8*0.0014',     stableFormula: '0' },
      { label: t('sheet.row.processorMarkup'), cardFormula: 'B8*0.004',      stableFormula: '0' },
      { label: t('sheet.row.perTransaction'), cardFormula: 'B9*0.25',       stableFormula: '0' },
      { label: t('row.pci'), cardFormula: '300',           stableFormula: '0' },
      { label: t('sheet.row.chargeback'), cardFormula: 'B10*20',        stableFormula: '0' },
      { label: t('sheet.row.fraud'), cardFormula: 'B8*0.005',      stableFormula: '0' },
      { label: t('row.settlement'), cardFormula: '(B3*0.08*3)/365*12', stableFormula: '0' },
      { label: t('row.gas'), cardFormula: '0',             stableFormula: '0' },
    ];

    costRows.forEach((row, i) => {
      const r = tableStart + 1 + i;
      const rowFill = i % 2 === 0 ? fillRow : fillDark;

      ws.getCell(`A${r}`).value = row.label;
      ws.getCell(`A${r}`).font = { size: 10, color: { argb: 'E8E8E8' } };
      ws.getCell(`A${r}`).fill = rowFill;

      ws.getCell(`B${r}`).value = { formula: row.cardFormula };
      ws.getCell(`B${r}`).numFmt = currencyDec;
      ws.getCell(`B${r}`).font = row.cardFormula === '0' ? { size: 10, color: { argb: '444444' } } : cardFont;
      ws.getCell(`B${r}`).fill = rowFill;

      ws.getCell(`C${r}`).value = { formula: row.stableFormula };
      ws.getCell(`C${r}`).numFmt = currencyDec;
      ws.getCell(`C${r}`).font = row.stableFormula === '0' ? { size: 10, color: { argb: green } } : { size: 10, color: { argb: 'E8E8E8' } };
      ws.getCell(`C${r}`).fill = rowFill;
    });

    // Totals row
    const firstDataRow = tableStart + 1;
    const lastDataRow = tableStart + costRows.length;
    const totalRow = lastDataRow + 1;

    ws.getCell(`A${totalRow}`).value = t('sheet.annualTotal');
    ws.getCell(`A${totalRow}`).font = { bold: true, size: 12, color: { argb: 'FFFFFF' } };
    ws.getCell(`A${totalRow}`).fill = fillHeader;

    ws.getCell(`B${totalRow}`).value = { formula: `SUM(B${firstDataRow}:B${lastDataRow})` };
    ws.getCell(`B${totalRow}`).numFmt = currency;
    ws.getCell(`B${totalRow}`).font = { bold: true, size: 14, color: { argb: red } };
    ws.getCell(`B${totalRow}`).fill = fillHeader;

    ws.getCell(`C${totalRow}`).value = { formula: `SUM(C${firstDataRow}:C${lastDataRow})` };
    ws.getCell(`C${totalRow}`).numFmt = currency;
    ws.getCell(`C${totalRow}`).font = { bold: true, size: 14, color: { argb: green } };
    ws.getCell(`C${totalRow}`).fill = fillHeader;

    // % of volume row
    const pctRow = totalRow + 1;
    ws.getCell(`A${pctRow}`).value = t('sheet.percentOfVolume');
    ws.getCell(`A${pctRow}`).font = labelFont;
    ws.getCell(`B${pctRow}`).value = { formula: `IF(B8=0,0,B${totalRow}/B8)` };
    ws.getCell(`B${pctRow}`).numFmt = pct;
    ws.getCell(`B${pctRow}`).font = cardFont;
    ws.getCell(`C${pctRow}`).value = { formula: `IF(B8=0,0,C${totalRow}/B8)` };
    ws.getCell(`C${pctRow}`).numFmt = pct;
    ws.getCell(`C${pctRow}`).font = stableFont;

    // ── Summary section (right side, rows 3-10) ──
    ws.getCell('E3').value = t('result.annualSavings');
    ws.getCell('E3').font = { bold: true, size: 10, color: { argb: green } };
    ws.getCell('F3').value = { formula: `B${totalRow}-C${totalRow}` };
    ws.getCell('F3').numFmt = currency;
    ws.getCell('F3').font = { bold: true, size: 16, color: { argb: green } };
    ws.getCell('F3').fill = fillRow;

    ws.getCell('E4').value = t('sheet.savingsVsCards');
    ws.getCell('E4').font = labelFont;
    ws.getCell('F4').value = { formula: `IF(B${totalRow}=0,0,(B${totalRow}-C${totalRow})/B${totalRow})` };
    ws.getCell('F4').numFmt = pct;
    ws.getCell('F4').font = { bold: true, size: 11, color: { argb: green } };

    ws.getCell('E6').value = t('result.currentProfit');
    ws.getCell('E6').font = labelFont;
    ws.getCell('F6').value = { formula: 'B8*B6' };
    ws.getCell('F6').numFmt = currency;
    ws.getCell('F6').font = { size: 11, color: { argb: '888888' } };

    ws.getCell('E7').value = t('result.newProfit');
    ws.getCell('E7').font = labelFont;
    ws.getCell('F7').value = { formula: `F6+F3` };
    ws.getCell('F7').numFmt = currency;
    ws.getCell('F7').font = { bold: true, size: 11, color: { argb: green } };

    ws.getCell('E8').value = t('result.profitIncrease');
    ws.getCell('E8').font = labelFont;
    ws.getCell('F8').value = { formula: 'IF(F6=0,0,F3/F6)' };
    ws.getCell('F8').numFmt = pct;
    ws.getCell('F8').font = { bold: true, size: 11, color: { argb: green } };

    ws.getCell('E10').value = t('sheet.partialAdoption');
    ws.getCell('E10').font = { italic: true, size: 9, color: { argb: '888888' } };
    ws.getCell('F10').value = { formula: 'F3*0.05' };
    ws.getCell('F10').numFmt = currency;
    ws.getCell('F10').font = { size: 11, color: { argb: green } };

    // ── Disclaimer ──
    const disclaimerRow = pctRow + 2;
    ws.getCell(`A${disclaimerRow}`).value = t('sheet.disclaimer');
    ws.getCell(`A${disclaimerRow}`).font = { italic: true, size: 8, color: { argb: '555555' } };

    // Download
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'checkout-cost-comparison.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (num: number): string => {
    if (num === 0) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  const formatPercent = (num: number): string => num.toFixed(2) + '%';

  return (
    <>
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": t('seo.appName'),
          "description": t('seo.appDescription'),
          "applicationCategory": "FinanceApplication",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        }}
      />

      <div className="sd-msc" style={{
        minHeight: '100vh',
        background: 'var(--msc-bg)',
        color: 'var(--msc-text)',
        fontFamily: "'IBM Plex Mono', monospace",
        padding: '20px 20px',
        margin: '0 auto'
      }}>
        <style>{`
          /* The page's colours, once for each mode: it obeys the site's light/dark control like
             every other page, and light is the default. Everything below reads these. */
          .sd-msc{--msc-bg:#ffffff;--msc-text:#151515;--msc-panel:#f5f6f5;--msc-panel2:#eceeec;--msc-line:#e1e4e1;--msc-line-b:#c9cdc9;--msc-muted:#666666;--msc-dim:#777777;--msc-dim2:#888888;--msc-dimmer:#9a9a9a;--msc-green:#00834a;--msc-green-2:#006e3e;--msc-green-ink:#d9f7e8;--msc-green-deep:#eafaf2;--msc-red:#d92d2d;--msc-green-a5:rgba(0,131,74,.5);--msc-green-a3:rgba(0,131,74,.3);--msc-green-a1:rgba(0,131,74,.1);--msc-red-a05:rgba(217,45,45,.05);--msc-red-a03:rgba(217,45,45,.03)}
          .dark .sd-msc{--msc-bg:#0a0a0a;--msc-text:#e8e8e8;--msc-panel:#111111;--msc-panel2:#1a1a1a;--msc-line:#222222;--msc-line-b:#333333;--msc-muted:#888888;--msc-dim:#666666;--msc-dim2:#555555;--msc-dimmer:#444444;--msc-green:#00ff88;--msc-green-2:#00cc6a;--msc-green-ink:#1a3d2a;--msc-green-deep:#001a0d;--msc-red:#ff4444;--msc-green-a5:rgba(0,255,136,.5);--msc-green-a3:rgba(0,255,136,.3);--msc-green-a1:rgba(0,255,136,.1);--msc-red-a05:rgba(255,68,68,.05);--msc-red-a03:rgba(255,68,68,.03)}
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;700&display=swap');

          input[type="range"] {
            -webkit-appearance: none;
            width: 100%;
            height: 4px;
            background: var(--msc-line-b);
            border-radius: 2px;
            outline: none;
          }

          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 20px;
            height: 20px;
            background: var(--msc-green);
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 0 20px var(--msc-green-a5);
          }

          input[type="range"]::-moz-range-thumb {
            width: 20px;
            height: 20px;
            background: var(--msc-green);
            border-radius: 50%;
            cursor: pointer;
            border: none;
            box-shadow: 0 0 20px var(--msc-green-a5);
          }

          .calculator-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
          }

          @media (max-width: 968px) {
            .calculator-grid {
              grid-template-columns: 1fr;
            }

            .mobile-scroll {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }

            .mobile-text-sm {
              font-size: 0.9rem !important;
            }

            .mobile-padding-sm {
              padding: 10px 15px !important;
            }
          }

          @media (max-width: 640px) {
            .comparison-table {
              font-size: 0.85rem;
            }

            .comparison-table-value {
              font-size: 1.1rem !important;
            }

            .savings-title {
              font-size: 1.75rem !important;
            }

            .page-header h1 {
              font-size: 1.5rem !important;
            }

            .input-field {
              font-size: 1rem !important;
              padding: 8px 12px !important;
            }

            .result-box {
              padding: 16px !important;
            }

            .table-cell-padding {
              padding: 8px 10px !important;
            }

            .table-header-padding {
              padding: 10px 12px !important;
            }

            .table-total-padding {
              padding: 15px 12px !important;
            }

            .mobile-footer {
              font-size: 0.75rem !important;
              line-height: 1.5 !important;
            }

            .comparison-table {
              min-width: 500px !important;
            }

            .scroll-hint {
              display: block !important;
              text-align: center;
              padding: 8px;
              background: var(--msc-panel2);
              color: var(--msc-dim);
              font-size: 0.7rem;
              border-bottom: 1px solid var(--msc-line);
            }

            /* Hide desktop table on mobile */
            .desktop-comparison {
              display: none !important;
            }

            /* Show mobile cards on mobile */
            .mobile-comparison {
              display: block !important;
            }
          }

          /* Hide mobile cards on desktop */
          .mobile-comparison {
            display: none;
          }
        `}</style>

        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <header className="page-header" style={{ marginBottom: '20px' }}>
            <h1 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '1.75rem',
              fontWeight: 700,
              margin: 0,
              letterSpacing: '-1px'
            }}>
              {t('header.title')}
            </h1>
            <p style={{
              color: 'var(--msc-dim)',
              fontSize: '0.8rem',
              marginTop: '6px'
            }}>
              {t('header.subtitle')}
            </p>
          </header>

          {/* Inputs and Results Side-by-Side */}
          <div className="calculator-grid" style={{
            marginBottom: '30px'
          }}>
            {/* Left: Inputs */}
            <div style={{
              padding: '20px',
              background: 'var(--msc-panel)',
              borderRadius: '12px',
              border: '1px solid var(--msc-line)',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}>
              <div>
                <label style={{ display: 'block', marginBottom: '10px' }}>
                  <span style={{ color: 'var(--msc-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('input.monthlyVolume')}
                  </span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={monthlyVolume === 0 ? '' : formatCurrency(monthlyVolume)}
                  placeholder="$0"
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setMonthlyVolume(val ? Number(val) : 0);
                  }}
                  style={{
                    width: '100%',
                    maxWidth: '250px',
                    padding: '8px 12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--msc-green)',
                    background: 'var(--msc-bg)',
                    border: '1px solid var(--msc-line-b)',
                    borderRadius: '8px',
                    outline: 'none',
                    fontFamily: "'IBM Plex Mono', monospace",
                    marginBottom: '6px'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--msc-green)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--msc-line-b)'}
                />
                <input
                  type="range"
                  min="1000"
                  max="50000000"
                  step="10000"
                  value={Math.min(monthlyVolume, 50000000)}
                  onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                />
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '5px' }}>
                  {t('input.monthlyVolume.hint')}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '10px' }}>
                  <span style={{ color: 'var(--msc-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('input.avgTransaction')}
                  </span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={avgTransaction === 0 ? '' : formatCurrency(avgTransaction)}
                  placeholder="$0"
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setAvgTransaction(val ? Number(val) : 0);
                  }}
                  style={{
                    width: '100%',
                    maxWidth: '140px',
                    padding: '8px 12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--msc-green)',
                    background: 'var(--msc-bg)',
                    border: '1px solid var(--msc-line-b)',
                    borderRadius: '8px',
                    outline: 'none',
                    fontFamily: "'IBM Plex Mono', monospace",
                    marginBottom: '6px'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--msc-green)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--msc-line-b)'}
                />
                <input
                  type="range"
                  min="10"
                  max="5000"
                  step="10"
                  value={Math.min(avgTransaction, 5000)}
                  onChange={(e) => setAvgTransaction(Number(e.target.value))}
                />
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '5px' }}>
                  {t('input.avgTransaction.hint')}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '10px' }}>
                  <span style={{ color: 'var(--msc-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('input.chargebackRate')}
                  </span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={chargebackRate === 0 ? '' : `${chargebackRate}%`}
                  placeholder="0%"
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setChargebackRate(val ? Number(val) : 0);
                  }}
                  style={{
                    width: '100%',
                    maxWidth: '100px',
                    padding: '8px 12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--msc-green)',
                    background: 'var(--msc-bg)',
                    border: '1px solid var(--msc-line-b)',
                    borderRadius: '8px',
                    outline: 'none',
                    fontFamily: "'IBM Plex Mono', monospace",
                    marginBottom: '6px'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--msc-green)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--msc-line-b)'}
                />
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.1"
                  value={Math.min(chargebackRate, 5)}
                  onChange={(e) => setChargebackRate(Number(e.target.value))}
                />
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '5px' }}>
                  {t('input.chargebackRate.hint')}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '10px' }}>
                  <span style={{ color: 'var(--msc-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('input.profitMargin')}
                  </span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={profitMargin ? `${profitMargin}%` : ''}
                  placeholder="0%"
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setProfitMargin(val ? Number(val) : null);
                  }}
                  style={{
                    width: '100%',
                    maxWidth: '120px',
                    padding: '8px 12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: profitMargin ? 'var(--msc-green)' : 'var(--msc-dim)',
                    background: 'var(--msc-bg)',
                    border: '1px solid var(--msc-line-b)',
                    borderRadius: '8px',
                    outline: 'none',
                    fontFamily: "'IBM Plex Mono', monospace",
                    marginBottom: '6px'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--msc-green)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--msc-line-b)'}
                />
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="0.5"
                  value={profitMargin || 0}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setProfitMargin(val === 0 ? null : val);
                  }}
                />
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '5px' }}>
                  {t('input.profitMargin.hint')}
                </div>
              </div>
            </div>

            {/* Right: Key Results */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {/* Annual Savings */}
              <div className="result-box" style={{
                background: 'linear-gradient(135deg, var(--msc-green-deep) 0%, var(--msc-bg) 100%)',
                borderRadius: '12px',
                border: '2px solid var(--msc-green)',
                padding: '20px',
                textAlign: 'center',
                boxShadow: '0 0 60px var(--msc-green-a1)',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center'
              }}>
                <div style={{
                  color: 'var(--msc-green)',
                  fontSize: '0.65rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  marginBottom: '8px'
                }}>
                  {t('result.annualSavings')}
                </div>
                <div className="savings-title" style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '2.25rem',
                  fontWeight: 700,
                  color: 'var(--msc-green)',
                  textShadow: '0 0 40px var(--msc-green-a5)',
                  marginBottom: '4px'
                }}>
                  {formatCurrency(calculations.annualSavings)}
                </div>
                <div style={{
                  color: 'var(--msc-muted)',
                  fontSize: '0.8rem'
                }}>
                  {t('result.lessThanCards', { percent: formatPercent(calculations.savingsPercent) })}
                </div>

                {calculations.currentProfit && (
                  <div style={{
                    marginTop: '15px',
                    paddingTop: '15px',
                    borderTop: '1px solid var(--msc-green-ink)'
                  }}>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px',
                      textAlign: 'center'
                    }}>
                      <div>
                        <div style={{ color: 'var(--msc-dim)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                          {t('result.currentProfit')}
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--msc-muted)' }}>
                          {formatCurrency(calculations.currentProfit)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--msc-dim)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                          {t('result.newProfit')}
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--msc-green)' }}>
                          {formatCurrency(calculations.newProfit!)}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ color: 'var(--msc-dim)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                        {t('result.profitIncrease')}
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--msc-green)' }}>
                        +{formatPercent(calculations.profitIncrease!)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Stats */}
              <div style={{
                background: 'var(--msc-panel)',
                borderRadius: '12px',
                border: '1px solid var(--msc-line)',
                padding: '15px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px'
              }}>
                <div>
                  <div style={{ color: 'var(--msc-dim)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                    {t('result.cardProcessing')}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--msc-red)' }}>
                    {formatCurrency(calculations.traditionalTotal)}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--msc-muted)', marginTop: '2px' }}>
                    {t('result.ofVolume', { percent: formatPercent(calculations.traditionalPercent) })}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--msc-dim)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                    {t('label.stablecoin')}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--msc-green)' }}>
                    {formatCurrency(calculations.stablecoinTotal)}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--msc-muted)', marginTop: '2px' }}>
                    {t('result.ofVolume', { percent: formatPercent(calculations.stablecoinPercent) })}
                  </div>
                </div>
              </div>

              {/* Partial Adoption */}
              <div style={{
                background: 'var(--msc-panel)',
                borderRadius: '12px',
                border: '1px solid var(--msc-line)',
                padding: '12px 15px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-muted)', marginBottom: '4px' }}>
                  {t('result.partialAdoption')}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--msc-green)' }}>
                  {t('result.savedPerYear', { amount: formatCurrency(calculations.annualSavings * 0.05) })}
                </div>
              </div>

              {/* CTA Buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href="/merchant"
                  style={{
                    flex: 1,
                    display: 'block',
                    background: 'linear-gradient(135deg, var(--msc-green) 0%, var(--msc-green-2) 100%)',
                    color: 'var(--msc-bg)',
                    textDecoration: 'none',
                    padding: '14px 24px',
                    borderRadius: '12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    fontFamily: "'Space Grotesk', sans-serif",
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    boxShadow: '0 0 30px var(--msc-green-a3)',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 5px 40px var(--msc-green-a5)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 0 30px var(--msc-green-a3)';
                  }}
                >
                  {t('cta.findOutMore')}
                </a>
                <button
                  onClick={exportSpreadsheet}
                  style={{
                    background: 'var(--msc-panel2)',
                    color: 'var(--msc-text)',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--msc-line-b)',
                    cursor: 'pointer',
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    transition: 'all 0.3s ease',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--msc-green)';
                    e.currentTarget.style.color = 'var(--msc-green)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--msc-line-b)';
                    e.currentTarget.style.color = 'var(--msc-text)';
                  }}
                  title={t('cta.export.title')}
                >
                  {t('cta.export')}
                </button>
              </div>
            </div>
          </div>

          {/* Desktop comparison table */}
          <div className="desktop-comparison" style={{
            background: 'var(--msc-panel)',
            borderRadius: '12px',
            border: '1px solid var(--msc-line)',
            overflow: 'hidden',
            marginBottom: '40px'
          }}>
            <div className="comparison-table" style={{ minWidth: '600px' }}>
            {/* Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              background: 'var(--msc-panel2)',
              borderBottom: '1px solid var(--msc-line-b)'
            }}>
              <div className="table-header-padding" style={{ padding: '15px 20px' }}>
                <span style={{
                  color: 'var(--msc-dim)',
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  {t('table.costCategory')}
                </span>
              </div>
              <div className="table-header-padding" style={{
                padding: '15px 20px',
                textAlign: 'right',
                borderLeft: '1px solid var(--msc-line-b)'
              }}>
                <span style={{
                  color: 'var(--msc-red)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: 600
                }}>
                  {t('label.cardPayment')}
                </span>
              </div>
              <div className="table-header-padding" style={{
                padding: '15px 20px',
                textAlign: 'right',
                borderLeft: '1px solid var(--msc-line-b)'
              }}>
                <span style={{
                  color: 'var(--msc-green)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: 600
                }}>
                  {t('label.stablecoin')}
                </span>
              </div>
            </div>

            {/* Rows */}
            {calculations.rows.map((row, i) => (
              <div
                key={row.label}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr',
                  borderBottom: i < calculations.rows.length - 1 ? '1px solid var(--msc-line)' : 'none',
                  background: row.highlight && row.traditional > 0 ? 'var(--msc-red-a03)' : 'transparent'
                }}
              >
                <div className="table-cell-padding" style={{ padding: '12px 20px' }}>
                  <div style={{ fontWeight: 500, marginBottom: '2px' }}>{row.label}</div>
                </div>
                <div className="table-cell-padding" style={{
                  padding: '12px 20px',
                  textAlign: 'right',
                  borderLeft: '1px solid var(--msc-line)'
                }}>
                  <div style={{
                    fontWeight: 600,
                    color: row.traditional > 0 ? 'var(--msc-red)' : 'var(--msc-dimmer)'
                  }}>
                    {formatCurrency(row.traditional)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '2px' }}>
                    {row.traditionalNote}
                  </div>
                </div>
                <div className="table-cell-padding" style={{
                  padding: '12px 20px',
                  textAlign: 'right',
                  borderLeft: '1px solid var(--msc-line)'
                }}>
                  <div style={{
                    fontWeight: 600,
                    color: row.stablecoin > 0 ? 'var(--msc-text)' : 'var(--msc-green)'
                  }}>
                    {formatCurrency(row.stablecoin)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--msc-dim)', marginTop: '2px' }}>
                    {row.stablecoinNote}
                  </div>
                </div>
              </div>
            ))}

            {/* Totals */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              background: 'var(--msc-panel2)',
              borderTop: '2px solid var(--msc-line-b)'
            }}>
              <div className="table-total-padding" style={{ padding: '20px' }}>
                <span style={{
                  fontWeight: 600,
                  fontSize: '1rem'
                }}>
                  {t('table.annualTotal')}
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--msc-dim)', marginTop: '2px' }}>
                  {t('table.onVolume', { amount: formatCurrency(calculations.yearlyVolume) })}
                </div>
              </div>
              <div className="table-total-padding" style={{
                padding: '20px',
                textAlign: 'right',
                borderLeft: '1px solid var(--msc-line-b)'
              }}>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: 'var(--msc-red)'
                }}>
                  {formatCurrency(calculations.traditionalTotal)}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--msc-muted)' }}>
                  {t('result.ofVolume', { percent: formatPercent(calculations.traditionalPercent) })}
                </div>
              </div>
              <div className="table-total-padding" style={{
                padding: '20px',
                textAlign: 'right',
                borderLeft: '1px solid var(--msc-line-b)'
              }}>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: 'var(--msc-green)'
                }}>
                  {formatCurrency(calculations.stablecoinTotal)}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--msc-muted)' }}>
                  {t('result.ofVolume', { percent: formatPercent(calculations.stablecoinPercent) })}
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* Mobile card-based comparison */}
          <div className="mobile-comparison" style={{ marginBottom: '40px' }}>
            {/* Header Summary */}
            <div style={{
              background: 'var(--msc-panel2)',
              borderRadius: '12px 12px 0 0',
              border: '1px solid var(--msc-line)',
              padding: '15px 20px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px',
              marginBottom: '2px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  color: 'var(--msc-red)',
                  fontSize: '0.65rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: 600,
                  marginBottom: '5px'
                }}>
                  {t('label.cardPayment')}
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--msc-red)' }}>
                  {formatCurrency(calculations.traditionalTotal)}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-muted)', marginTop: '2px' }}>
                  {t('result.ofVolume', { percent: formatPercent(calculations.traditionalPercent) })}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  color: 'var(--msc-green)',
                  fontSize: '0.65rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: 600,
                  marginBottom: '5px'
                }}>
                  {t('label.stablecoin')}
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--msc-green)' }}>
                  {formatCurrency(calculations.stablecoinTotal)}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--msc-muted)', marginTop: '2px' }}>
                  {t('result.ofVolume', { percent: formatPercent(calculations.stablecoinPercent) })}
                </div>
              </div>
            </div>

            {/* Cost breakdown cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {calculations.rows.map((row, i) => (
                <div
                  key={row.label}
                  style={{
                    background: row.highlight && row.traditional > 0 ? 'var(--msc-red-a05)' : 'var(--msc-panel)',
                    border: '1px solid var(--msc-line)',
                    borderRadius: i === 0 ? '0' : i === calculations.rows.length - 1 ? '0 0 12px 12px' : '0',
                    padding: '15px 20px'
                  }}
                >
                  {/* Category name */}
                  <div style={{
                    fontWeight: 600,
                    marginBottom: '12px',
                    fontSize: '0.9rem',
                    color: 'var(--msc-text)'
                  }}>
                    {row.label}
                  </div>

                  {/* Card vs Stablecoin comparison */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '15px'
                  }}>
                    {/* Card payment */}
                    <div>
                      <div style={{
                        fontSize: '0.65rem',
                        color: 'var(--msc-red)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '5px'
                      }}>
                        {t('label.card')}
                      </div>
                      <div style={{
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        color: row.traditional > 0 ? 'var(--msc-red)' : 'var(--msc-dimmer)',
                        marginBottom: '4px'
                      }}>
                        {formatCurrency(row.traditional)}
                      </div>
                      <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--msc-dim)',
                        lineHeight: 1.4
                      }}>
                        {row.traditionalNote}
                      </div>
                    </div>

                    {/* Stablecoin */}
                    <div>
                      <div style={{
                        fontSize: '0.65rem',
                        color: 'var(--msc-green)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '5px'
                      }}>
                        {t('label.stablecoin')}
                      </div>
                      <div style={{
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        color: row.stablecoin > 0 ? 'var(--msc-text)' : 'var(--msc-green)',
                        marginBottom: '4px'
                      }}>
                        {formatCurrency(row.stablecoin)}
                      </div>
                      <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--msc-dim)',
                        lineHeight: 1.4
                      }}>
                        {row.stablecoinNote}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals footer */}
            <div style={{
              background: 'var(--msc-panel2)',
              borderRadius: '0 0 12px 12px',
              border: '1px solid var(--msc-line)',
              borderTop: '2px solid var(--msc-line-b)',
              padding: '20px',
              marginTop: '2px'
            }}>
              <div style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                marginBottom: '15px',
                textAlign: 'center',
                color: 'var(--msc-muted)'
              }}>
                {t('table.annualTotalOnVolume', { amount: formatCurrency(calculations.yearlyVolume) })}
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--msc-dim)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('label.cardTotal')}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--msc-red)' }}>
                    {formatCurrency(calculations.traditionalTotal)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--msc-muted)', marginTop: '4px' }}>
                    {formatPercent(calculations.traditionalPercent)}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--msc-dim)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {t('label.stablecoinTotal')}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--msc-green)' }}>
                    {formatCurrency(calculations.stablecoinTotal)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--msc-muted)', marginTop: '4px' }}>
                    {formatPercent(calculations.stablecoinPercent)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer className="mobile-footer" style={{
            marginTop: '50px',
            padding: '20px',
            borderTop: '1px solid var(--msc-line)',
            color: 'var(--msc-dim2)',
            fontSize: '0.7rem',
            lineHeight: 1.6
          }}>
            <p style={{ margin: 0 }}>
              {t('footer.disclaimer')}
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}
