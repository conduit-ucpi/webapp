import { useState, useMemo, useRef, type ReactNode } from "react";
import * as XLSX from "xlsx";
import { useLocale, withNodes } from "@conduit-ucpi/whitelabel-sdk";
import SEO from "@/components/SEO";
import {
  useEarlyPaymentOfferT,
  type earlyPaymentOfferEn,
} from "@/config/locales/pages/earlyPaymentOffer";

/** An entry of the page's catalogue. The words below are held as keys and translated at render. */
type TextKey = keyof typeof earlyPaymentOfferEn;

/* ==================================================================
   Stabledrop — /early-payment-offer

   The funder buys a senior claim capped below the escrow, so the
   seller keeps a residual and takes the first loss on a dispute.

   1. Step 2 has TWO funder parameters (senior cap, discount rate)
      rather than one factoring rate. The residual falls out.
   2. Sliders with a real market range show it as a marked band.
   3. Factoring floor is the risk-free rate — nothing prices below it.
   4. "Cash today" is the advance only. The residual is a second,
      later line. Capital recycling still uses total proceeds because
      in steady state you collect one residual per job.
   ================================================================== */

/*
 * The page's colours, as CSS variables, so it obeys the site's light/dark control like every other
 * page (light is the default). The values are set, once for each mode, in the <style> at the top of
 * the page (PALETTE_CSS); everything else on the page reads them through C and never names a colour.
 */
const C = {
  bg: "var(--epo-bg)",
  panel: "var(--epo-panel)",
  panel2: "var(--epo-panel2)",
  line: "var(--epo-line)",
  lineB: "var(--epo-line-b)",
  text: "var(--epo-text)",
  dim: "var(--epo-dim)",
  dimmer: "var(--epo-dimmer)",
  green: "var(--epo-green)",
  greenInk: "var(--epo-green-ink)",
  /** The green as a glow around a slider's thumb, and as a faint halo around a highlighted panel. */
  greenGlow: "var(--epo-green-glow)",
  greenHalo: "var(--epo-green-halo)",
  red: "var(--epo-red)",
  redInk: "var(--epo-red-ink)",
  amber: "var(--epo-amber)",
  amberInk: "var(--epo-amber-ink)",
};

const PALETTE_CSS = `
  .sd-epo{--epo-bg:#ffffff;--epo-panel:#f5f7f5;--epo-panel2:#eef2ee;--epo-line:#dfe5df;--epo-line-b:#c4cdc4;--epo-text:#101510;--epo-dim:#5b6657;--epo-dimmer:#8a9486;--epo-green:#00834a;--epo-green-ink:#d9f7e8;--epo-green-glow:rgba(0,131,74,.33);--epo-green-halo:rgba(0,131,74,.08);--epo-red:#d92d2d;--epo-red-ink:#fde4e4;--epo-amber:#a86a12;--epo-amber-ink:#fcefd2}
  .dark .sd-epo{--epo-bg:#000000;--epo-panel:#0a0c0a;--epo-panel2:#0e120e;--epo-line:#1b211b;--epo-line-b:#2c352c;--epo-text:#e6efe6;--epo-dim:#75836f;--epo-dimmer:#4a544a;--epo-green:#00ff88;--epo-green-ink:#08301e;--epo-green-glow:rgba(0,255,136,.33);--epo-green-halo:rgba(0,255,136,.07);--epo-red:#ff4d4d;--epo-red-ink:#330e0e;--epo-amber:#ffc043;--epo-amber-ink:#332608}
`;

const RISK_FREE = 3.65; // SOFR, 28 Jul 2026. Use SONIA for sterling.
const FEE_RATE = 1.0; // Stabledrop, flat, taken at funding

/* ---- funder regimes ---- */
const REGIMES = {
  none: {
    label: "regime.none.label",
    cap: 86,
    rate: 22,
    blurb: "regime.none.blurb",
  },
  junior: {
    label: "regime.junior.label",
    cap: 90,
    rate: 15,
    blurb: "regime.junior.blurb",
  },
  season: {
    label: "regime.season.label",
    cap: 93,
    rate: 7,
    blurb: "regime.season.blurb",
  },
} as const;

type RegimeKey = keyof typeof REGIMES;

interface Band {
  label: TextKey;
  from: number;
  to: number;
  colour: string;
}

const CAP_BANDS: Band[] = [
  { label: "band.noHistory", from: 85, to: 87, colour: C.red },
  { label: "band.firstLoss", from: 89, to: 91, colour: C.amber },
  { label: "band.seasoned", from: 92, to: 94, colour: C.green },
];
const RATE_BANDS: Band[] = [
  { label: "band.seasoned", from: 6, to: 9, colour: C.green },
  { label: "band.firstLoss", from: 12, to: 18, colour: C.amber },
  { label: "band.noHistory", from: 18, to: 30, colour: C.red },
];
const BORROW_BANDS: Band[] = [
  { label: "band.iwocaFloor", from: 18, to: 22, colour: C.amber },
  { label: "band.representative", from: 36, to: 44, colour: C.red },
];
const YIELD_BANDS: Band[] = [
  { label: "band.riskFree", from: 3.4, to: 4.0, colour: C.green },
  { label: "band.depositAcct", from: 1.5, to: 3.0, colour: C.amber },
];
const BAD_DEBT_BANDS: Band[] = [
  { label: "band.typicalSme", from: 0.8, to: 2.5, colour: C.amber },
];
const SHARE_BANDS: Band[] = [
  { label: "band.usualAsk", from: 20, to: 50, colour: C.amber },
];

/* ---- helpers ---- */
const money = (n: number) => Math.round(n).toLocaleString("en-GB");
const pct = (n: number, d = 1) => `${n.toFixed(d)}%`;
const addDays = (d: number, dateLocale: string) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x.toLocaleDateString(dateLocale, { day: "numeric", month: "short" });
};

/* ---- slider with optional marked bands ---- */
interface SliderProps {
  label: string;
  help?: ReactNode;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  bands?: Band[];
  big?: boolean;
  allowType?: boolean;
}

function Slider({
  label,
  help,
  value,
  onChange,
  min,
  max,
  step,
  format,
  bands,
  big,
  allowType,
}: SliderProps) {
  const t = useEarlyPaymentOfferT();
  const [typing, setTyping] = useState<string | null>(null);
  const posOf = (v: number) =>
    ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 100;

  return (
    <div style={{ marginBottom: bands ? 30 : 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontSize: 10.5,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: C.dim,
          }}
        >
          {label}
        </span>
        {allowType ? (
          <input
            value={typing === null ? format(value) : typing}
            onChange={(e) => setTyping(e.target.value)}
            onBlur={() => {
              const n = parseFloat(String(typing).replace(/[^0-9.]/g, ""));
              if (!isNaN(n)) onChange(n);
              setTyping(null);
            }}
            style={{
              background: "transparent",
              border: `1px solid ${C.line}`,
              borderRadius: 3,
              color: C.green,
              fontFamily: "inherit",
              fontSize: big ? 20 : 15,
              fontWeight: 700,
              textAlign: "right",
              width: 130,
              padding: "3px 7px",
            }}
            aria-label={t("slider.valueAria", { label })}
          />
        ) : (
          <span
            style={{
              fontSize: big ? 20 : 15,
              fontWeight: big ? 700 : 500,
              color: big ? C.green : C.text,
            }}
          >
            {format(value)}
          </span>
        )}
      </div>

      <div style={{ position: "relative", height: 24 }}>
        {bands ? (
          <div
            style={{
              position: "absolute",
              top: 9,
              left: 0,
              right: 0,
              height: 6,
              background: C.panel2,
              border: `1px solid ${C.line}`,
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            {bands.map((b) => {
              const on = value >= b.from && value <= b.to;
              return (
                <div
                  key={b.label}
                  style={{
                    position: "absolute",
                    left: `${posOf(b.from)}%`,
                    width: `${posOf(b.to) - posOf(b.from)}%`,
                    top: 0,
                    bottom: 0,
                    background: b.colour,
                    opacity: on ? 0.6 : 0.15,
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div
            style={{
              position: "absolute",
              top: 9,
              left: 0,
              right: 0,
              height: 6,
              background: C.panel2,
              border: `1px solid ${C.line}`,
              borderRadius: 3,
            }}
          />
        )}
        <input
          className="sd-range"
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, value))}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label={label}
        />
      </div>

      {bands ? (
        <div style={{ position: "relative", height: 26, marginTop: 1 }}>
          {bands.map((b) => {
            const on = value >= b.from && value <= b.to;
            const mid = (posOf(b.from) + posOf(b.to)) / 2;
            return (
              <div
                key={b.label}
                style={{
                  position: "absolute",
                  left: `${mid}%`,
                  transform: "translateX(-50%)",
                  width: 86,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    height: 4,
                    width: 1,
                    background: b.colour,
                    opacity: on ? 0.9 : 0.4,
                    margin: "0 auto 3px",
                  }}
                />
                <div
                  style={{
                    fontSize: 9,
                    lineHeight: 1.3,
                    letterSpacing: "0.03em",
                    color: on ? b.colour : C.dimmer,
                  }}
                >
                  {t(b.label)}
                  <br />
                  <span style={{ opacity: 0.7 }}>
                    {b.from}–{b.to}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {help ? (
        <div style={{ fontSize: 11, color: C.dimmer, marginTop: 6, lineHeight: 1.5 }}>
          {help}
        </div>
      ) : null}
    </div>
  );
}

interface RowProps {
  label: string;
  sub?: string;
  value: string;
  tone?: "cost" | "good";
  strong?: boolean;
}

function Row({ label, sub, value, tone, strong }: RowProps) {
  const colour = tone === "cost" ? C.red : tone === "good" ? C.green : C.text;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        padding: "9px 0",
        borderBottom: `1px solid ${C.line}`,
        gap: 14,
      }}
    >
      <div>
        <div style={{ fontSize: 12.5, color: strong ? C.text : C.dim }}>{label}</div>
        {sub ? (
          <div style={{ fontSize: 10, color: C.dimmer, marginTop: 2 }}>{sub}</div>
        ) : null}
      </div>
      <div
        style={{
          fontSize: strong ? 18 : 13.5,
          fontWeight: strong ? 700 : 500,
          color: colour,
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section style={{ marginTop: 46 }}>
      {eyebrow ? (
        <div
          style={{
            fontSize: 10,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.dim,
            marginBottom: 9,
          }}
        >
          {eyebrow}
        </div>
      ) : null}
      {title ? (
        <h2
          style={{
            fontSize: 20,
            lineHeight: 1.35,
            fontWeight: 700,
            margin: "0 0 12px",
          }}
        >
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}

function Panel({ children, glow }: { children: ReactNode; glow?: boolean }) {
  return (
    <div
      style={{
        background: C.panel,
        border: `1px solid ${glow ? C.lineB : C.line}`,
        borderRadius: 4,
        padding: "18px 18px 6px",
        boxShadow: glow ? `0 0 40px ${C.greenHalo}` : "none",
      }}
    >
      {children}
    </div>
  );
}

/* ================= main ================= */

export default function EarlyPaymentOffer() {
  const t = useEarlyPaymentOfferT();
  const locale = useLocale();
  const [invoice, setInvoice] = useState(100000);
  const [terms, setTerms] = useState(60);
  const [badDebt, setBadDebt] = useState(2.0);
  const [regime, setRegime] = useState<RegimeKey>("junior");
  const [cap, setCap] = useState<number>(REGIMES.junior.cap);
  const [discRate, setDiscRate] = useState<number>(REGIMES.junior.rate);
  const [borrowRate, setBorrowRate] = useState(30);
  const [buyerYield, setBuyerYield] = useState(3.65);
  const [buyerShare, setBuyerShare] = useState(25);
  const [jobDays, setJobDays] = useState(30);

  const [custName, setCustName] = useState("");
  const [signOff, setSignOff] = useState("");
  const [nudge, setNudge] = useState(false);
  const [copied, setCopied] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const applyRegime = (k: RegimeKey) => {
    setRegime(k);
    setCap(REGIMES[k].cap);
    setDiscRate(REGIMES[k].rate);
  };

  const m = useMemo(() => {
    const t = terms / 365;
    const carry = (discRate / 100) * t;

    // Buyer's opportunity cost of paying now
    const buyerEarn = invoice * (buyerYield / 100) * t;

    // Value the escrow creates, measured on the invoice, before it's shared.
    // Borrowing avoided + bad debt avoided, less the two costs of doing it.
    const borrowCost = invoice * (borrowRate / 100) * t;
    const badDebtAvoided = invoice * (badDebt / 100);
    const fee0 = invoice * (FEE_RATE / 100);
    const senior0 = (invoice - fee0) * (cap / 100);
    const funderCut0 = senior0 * carry;
    const grossSpread = Math.max(
      0,
      borrowCost + badDebtAvoided - fee0 - funderCut0
    );

    // Split it. Buyer needs at least their forgone yield to say yes.
    const buyerCut = grossSpread * (buyerShare / 100);
    const discount = buyerEarn + buyerCut;

    const face = invoice - discount; // locked into escrow
    const fee = face * (FEE_RATE / 100);
    const escrow = face - fee; // yours to sell
    const senior = escrow * (cap / 100); // funder repaid first, up to here
    const advance = senior * (1 - carry); // cash today
    const funderCut = senior - advance;
    const residual = escrow - senior; // yours, paid last
    const total = advance + residual;

    const breakeven = 1 - advance / escrow; // refund % the funder survives
    const borrowAlt = invoice - borrowCost; // the old way

    // capital recycling
    const cycleNow = jobDays + terms;
    const jobsNow = 365 / cycleNow;
    const revNow = jobsNow * invoice * (1 - badDebt / 100);
    const jobsNew = 365 / jobDays;
    const revNew = jobsNew * total;
    const multiple = revNow > 0 ? revNew / revNow : 0;

    const waterfall = [0, 5, 10, 15, 20, 30, 50, 100].map((d) => {
      const left = escrow * (1 - d / 100);
      const funderGets = Math.min(senior, left);
      const sellerLate = Math.max(0, left - senior);
      return {
        d,
        funderPnL: funderGets - advance,
        sellerLate,
        sellerTotal: advance + sellerLate,
      };
    });

    return {
      buyerEarn, borrowCost, badDebtAvoided, grossSpread, buyerCut, discount,
      face, fee, escrow, senior, advance, funderCut, residual, total,
      breakeven, borrowAlt, cycleNow, jobsNow, revNow, jobsNew, revNew,
      multiple, waterfall,
    };
  }, [invoice, terms, badDebt, cap, discRate, borrowRate, buyerYield, buyerShare, jobDays]);

  const due = addDays(terms, locale === "es" ? "es" : "en-GB");
  const noSub = cap >= 99;
  const buyerBetter = m.discount - m.buyerEarn;
  const aheadOfBorrowing = m.total - m.borrowAlt;
  const buyerApr = m.discount > 0 && terms > 0
    ? (m.discount / m.face) * (365 / terms) * 100
    : 0;

  const message = t("message.text", {
    customer: custName || t("message.placeholder.customer"),
    invoice: money(invoice),
    due,
    days: terms,
    earn: money(m.buyerEarn),
    yield: pct(buyerYield, 2),
    discount: money(m.discount),
    face: money(m.face),
    apr: pct(buyerApr, 2),
    signOff: signOff || t("message.placeholder.you"),
  });

  const copy = () => {
    if (!custName.trim()) {
      setNudge(true);
      if (nameRef.current) nameRef.current.focus();
      return;
    }
    setNudge(false);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(message).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      });
    }
  };

  const exportXlsx = () => {
    const rows: (string | number | { f: string })[][] = [
      [t("sheet.title"), ""],
      ["", ""],
      [t("sheet.inputs"), ""],
      [t("sheet.invoice"), invoice],
      [t("sheet.terms"), terms],
      [t("sheet.badDebt"), badDebt],
      [t("sheet.cap"), cap],
      [t("sheet.discountRate"), discRate],
      [t("sheet.borrowRate"), borrowRate],
      [t("sheet.buyerYield"), buyerYield],
      [t("sheet.buyerShare"), buyerShare],
      [t("sheet.jobDays"), jobDays],
      [t("sheet.fee"), FEE_RATE],
      ["", ""],
      [t("sheet.deal"), ""],
      [t("sheet.forgoneYield"), { f: "B4*B10/100*B5/365" }],
      [t("sheet.borrowingAvoided"), { f: "B4*B9/100*B5/365" }],
      [t("sheet.badDebtAvoided"), { f: "B4*B6/100" }],
      [t("step3.row.discount"), m.discount],
      [t("sheet.locked"), { f: "B4-B19" }],
      [t("sheet.feeAmount"), { f: "B20*B13/100" }],
      [t("sheet.toSell"), { f: "B20-B21" }],
      [t("sheet.senior"), { f: "B22*B7/100" }],
      [t("all.row.funderCut"), { f: "B23*B8/100*B5/365" }],
      [t("sheet.advance"), { f: "B23-B24" }],
      [t("sheet.residual"), { f: "B22-B23" }],
      [t("all.row.total"), { f: "B25+B26" }],
      [t("sheet.breakeven"), { f: "(1-B25/B22)*100" }],
      ["", ""],
      [t("sheet.year"), ""],
      [t("sheet.cycleNow"), { f: "B12+B5" }],
      [t("sheet.jobsNow"), { f: "365/B31" }],
      [t("sheet.revenueNow"), { f: "B32*B4*(1-B6/100)" }],
      [t("sheet.cycleDayOne"), { f: "B12" }],
      [t("sheet.jobsDayOne"), { f: "365/B34" }],
      [t("sheet.revenueDayOne"), { f: "B35*B27" }],
      [t("sheet.multiple"), { f: "B36/B33" }],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 30 }, { wch: 18 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, t("sheet.name"));
    XLSX.writeFile(wb, "stabledrop-early-payment-offer.xlsx");
  };

  const inputStyle = (bad: boolean) => ({
    background: C.panel2,
    border: `1px solid ${bad ? C.red : C.line}`,
    borderRadius: 3,
    color: C.text,
    fontFamily: "inherit",
    fontSize: 13,
    padding: "9px 11px",
    width: "100%",
  });

  return (
    <>
      <SEO
        title={t("seo.title")}
        description={t("seo.description")}
      />
      <div
        className="sd-epo"
        style={{
          background: C.bg,
          color: C.text,
          fontFamily: "'JetBrains Mono', ui-monospace, Menlo, monospace",
          padding: "26px 16px 70px",
          minHeight: "100%",
        }}
      >
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');
        ${PALETTE_CSS}
        .sd-range{-webkit-appearance:none;appearance:none;width:100%;background:transparent;height:24px;margin:0;cursor:pointer;position:relative;z-index:2}
        .sd-range:focus{outline:none}
        .sd-range:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px ${C.greenInk},0 0 0 4px ${C.green}}
        .sd-range::-webkit-slider-runnable-track{height:6px;background:transparent}
        .sd-range::-webkit-slider-thumb{-webkit-appearance:none;height:17px;width:17px;border-radius:50%;background:${C.green};border:3px solid ${C.bg};margin-top:-6px;box-shadow:0 0 9px ${C.greenGlow}}
        .sd-range::-moz-range-track{height:6px;background:transparent}
        .sd-range::-moz-range-thumb{height:13px;width:13px;border-radius:50%;background:${C.green};border:3px solid ${C.bg};box-shadow:0 0 9px ${C.greenGlow}}
        .sd-wrap{max-width:780px;margin:0 auto}
        .sd-2{display:grid;gap:16px}
        @media(min-width:700px){.sd-2{grid-template-columns:1fr 1fr}}
        .sd-3{display:grid;gap:14px}
        @media(min-width:700px){.sd-3{grid-template-columns:repeat(3,1fr)}}
        @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
        .sd-btn{font-family:inherit;cursor:pointer;border-radius:3px}
      `}</style>

        <div className="sd-wrap">
          <div style={{ fontSize: 11, color: C.dim, letterSpacing: "0.1em", marginBottom: 26 }}>
            Stabledrop · Conduit UCPI
          </div>

          {/* hero */}
          <h1 style={{ fontSize: 30, lineHeight: 1.2, fontWeight: 700, margin: "0 0 14px" }}>
            {t("hero.title.line1", { multiple: m.multiple.toFixed(1) })}
            <br />
            <span style={{ color: C.green }}>{t("hero.title.line2")}</span>
          </h1>
          <p style={{ color: C.dim, fontSize: 13.5, lineHeight: 1.7, maxWidth: 620, margin: 0 }}>
            {t("hero.body")}
          </p>

          <div style={{ marginTop: 26 }}>
            <Panel glow>
              <Slider
                label={t("hero.invoice.label")}
                value={invoice}
                onChange={setInvoice}
                min={1000}
                max={500000}
                step={1000}
                format={money}
                big
                allowType
                help={t("hero.invoice.help")}
              />
              <Slider
                label={t("hero.terms.label")}
                value={terms}
                onChange={setTerms}
                min={7}
                max={120}
                step={1}
                format={(v) => t("format.days", { n: v })}
                help={t("hero.terms.help", { due })}
              />
              <div className="sd-3" style={{ padding: "12px 0 14px" }}>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", color: C.dim, textTransform: "uppercase" }}>
                    {t("hero.cashToday")}
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 700, color: C.green }}>
                    {money(m.advance)}
                  </div>
                  <div style={{ fontSize: 10.5, color: C.dimmer }}>
                    {t("hero.cashToday.sub", { percent: pct((m.advance / invoice) * 100) })}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", color: C.dim, textTransform: "uppercase" }}>
                    {t("hero.residual", { due })}
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 700, color: C.text }}>
                    {money(m.residual)}
                  </div>
                  <div style={{ fontSize: 10.5, color: C.dimmer }}>{t("hero.residual.sub")}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", color: C.dim, textTransform: "uppercase" }}>
                    {t("hero.extraRevenue")}
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 700, color: C.green }}>
                    +{money(m.revNew - m.revNow)}
                  </div>
                  <div style={{ fontSize: 10.5, color: C.dimmer }}>
                    {t("hero.extraRevenue.sub", { rate: pct(borrowRate) })}
                  </div>
                </div>
              </div>
            </Panel>
          </div>

          {/* STEP 1 */}
          <Section
            eyebrow={t("step1.eyebrow")}
            title={t("step1.title", { amount: money(m.face) })}
          >
            <p style={{ color: C.dim, fontSize: 13, lineHeight: 1.7, marginTop: 0 }}>
              {withNodes(t("step1.body", { fee: pct(FEE_RATE, 0) }), {
                due: <strong style={{ color: C.text }}>{due}</strong>,
              })}
            </p>
            <Panel>
              <Slider
                label={t("step1.badDebt.label")}
                value={badDebt}
                onChange={setBadDebt}
                min={0}
                max={8}
                step={0.1}
                format={(v) => pct(v, 1)}
                bands={BAD_DEBT_BANDS}
                help={t("step1.badDebt.help")}
              />
              <Row label={t("step1.row.locked")} value={money(m.face)} />
              <Row label={t("step1.row.fee", { fee: pct(FEE_RATE, 0) })} value={`− ${money(m.fee)}`} tone="cost" />
              <Row label={t("step1.row.yours", { due })} value={money(m.escrow)} strong />
              <Row label={t("step1.row.badDebt")} value={t("step1.row.badDebt.value", { amount: money(m.badDebtAvoided) })} tone="good" />
            </Panel>
          </Section>

          {/* STEP 2 */}
          <Section
            eyebrow={t("step2.eyebrow")}
            title={t("step2.title", { days: terms, amount: money(m.advance) })}
          >
            <p style={{ color: C.dim, fontSize: 13, lineHeight: 1.7, marginTop: 0 }}>
              {withNodes(t("step2.body"), {
                residual: <strong style={{ color: C.text }}>{t("step2.body.residual")}</strong>,
                rate: <strong style={{ color: C.green }}>{pct(discRate, 2)}</strong>,
                borrowRate: <strong style={{ color: C.red }}>{pct(borrowRate, 1)}</strong>,
                noGuarantee: <strong style={{ color: C.text }}>{t("step2.body.noGuarantee")}</strong>,
              })}
            </p>

            {/* regime presets */}
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
              {(Object.keys(REGIMES) as RegimeKey[]).map((k) => {
                const r = REGIMES[k];
                const on = cap === r.cap && discRate === r.rate;
                return (
                  <button
                    key={k}
                    className="sd-btn"
                    onClick={() => applyRegime(k)}
                    style={{
                      flex: "1 1 170px",
                      padding: "10px 11px",
                      textAlign: "left",
                      background: on ? C.greenInk : C.panel,
                      border: `1px solid ${on ? C.green : C.line}`,
                      color: on ? C.green : C.dim,
                      fontSize: 11.5,
                    }}
                  >
                    {t(r.label)}
                    <div style={{ fontSize: 9.5, opacity: 0.75, marginTop: 3 }}>
                      {t("regime.terms", { cap: r.cap, rate: r.rate })}
                    </div>
                  </button>
                );
              })}
            </div>
            <div
              style={{
                padding: "10px 12px",
                background: C.panel2,
                borderLeft: `2px solid ${C.dimmer}`,
                fontSize: 11.5,
                lineHeight: 1.6,
                color: C.dim,
                marginBottom: 16,
              }}
            >
              {t(REGIMES[regime].blurb)}
            </div>

            <Panel>
              <Slider
                label={t("step2.cap.label")}
                value={cap}
                onChange={setCap}
                min={80}
                max={100}
                step={0.5}
                format={(v) => pct(v, 1)}
                bands={CAP_BANDS}
                help={t("step2.cap.help")}
              />
              <Slider
                label={t("step2.rate.label")}
                value={discRate}
                onChange={setDiscRate}
                min={RISK_FREE}
                max={40}
                step={0.25}
                format={(v) => pct(v, 2)}
                bands={RATE_BANDS}
                help={t("step2.rate.help", { riskFree: RISK_FREE })}
              />
              <Slider
                label={t("step2.borrow.label")}
                value={borrowRate}
                onChange={setBorrowRate}
                min={6}
                max={50}
                step={0.5}
                format={(v) => pct(v, 1)}
                bands={BORROW_BANDS}
                help={t("step2.borrow.help")}
              />

              {noSub ? (
                <div
                  style={{
                    margin: "2px 0 16px",
                    padding: "10px 12px",
                    background: C.redInk,
                    border: `1px solid ${C.red}`,
                    borderRadius: 3,
                    fontSize: 11.5,
                    lineHeight: 1.6,
                    color: C.red,
                  }}
                >
                  {t("step2.noSubordination")}
                </div>
              ) : null}

              <Row label={t("step2.row.afterFee")} value={money(m.escrow)} />
              <Row label={t("step2.row.senior", { cap: pct(cap, 1) })} value={money(m.senior)} />
              <Row label={t("step2.row.funderCut", { rate: pct(discRate, 2), days: terms })} value={`− ${money(m.funderCut)}`} tone="cost" />
              <Row label={t("row.inAccountToday")} value={money(m.advance)} tone="good" strong />
              <Row label={t("row.residualOn", { due })} value={money(m.residual)} sub={t("step2.row.residual.sub")} />
              <Row label={t("step2.row.borrowInstead", { rate: pct(borrowRate, 1) })} value={money(m.borrowAlt)} sub={t("step2.row.borrowInstead.sub")} />
              <Row
                label={t("step2.row.ahead")}
                value={`${aheadOfBorrowing >= 0 ? "+" : "−"}${money(Math.abs(aheadOfBorrowing))}`}
                tone={aheadOfBorrowing >= 0 ? "good" : "cost"}
                strong
              />
            </Panel>

            {/* dispute absorption */}
            <div style={{ marginTop: 22 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: C.dim, marginBottom: 10 }}>
                {t("dispute.heading")}
              </div>
              <div style={{ display: "flex", height: 40, borderRadius: 3, overflow: "hidden", border: `1px solid ${C.line}` }}>
                <div style={{ width: `${100 - cap}%`, background: C.greenInk, borderRight: `1px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9.5, color: C.green, minWidth: 0 }}>
                  {t("dispute.bar.residual")}
                </div>
                <div style={{ width: `${Math.max(0, m.breakeven * 100 - (100 - cap))}%`, background: C.amberInk, borderRight: `1px solid ${C.amber}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9.5, color: C.amber, minWidth: 0 }}>
                  {t("dispute.bar.carry")}
                </div>
                <div style={{ flex: 1, background: C.redInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9.5, color: C.red }}>
                  {t("dispute.bar.funderLoses")}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.dimmer, marginTop: 5 }}>
                <span>{t("dispute.scale.zero")}</span>
                <span style={{ color: C.amber }}>{t("dispute.scale.breakeven", { percent: pct(m.breakeven * 100, 1) })}</span>
                <span>100%</span>
              </div>
              <p style={{ fontSize: 11.5, lineHeight: 1.65, color: C.dim, marginTop: 10 }}>
                {t("dispute.body", {
                  first: pct(100 - cap, 1),
                  extra: pct(Math.max(0, m.breakeven * 100 - (100 - cap)), 1),
                  breakeven: pct(m.breakeven * 100, 1),
                  advance: money(m.advance),
                })}
              </p>
              <div style={{ overflowX: "auto", marginTop: 10 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5, minWidth: 430 }}>
                  <thead>
                    <tr>
                      {(
                        [
                          "dispute.table.refund",
                          "dispute.table.funderPnl",
                          "dispute.table.residual",
                          "dispute.table.keep",
                        ] as const
                      ).map((h, i) => (
                        <th key={h} style={{ textAlign: i === 0 ? "left" : "right", padding: "8px 9px", borderBottom: `1px solid ${C.lineB}`, color: C.dim, fontWeight: 500, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                          {t(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {m.waterfall.map((r) => (
                      <tr key={r.d}>
                        <td style={{ padding: "7px 9px", borderBottom: `1px solid ${C.line}` }}>{r.d}%</td>
                        <td style={{ padding: "7px 9px", textAlign: "right", borderBottom: `1px solid ${C.line}`, color: r.funderPnL >= 0 ? C.green : C.red }}>
                          {r.funderPnL >= 0 ? "+" : "−"}{money(Math.abs(r.funderPnL))}
                        </td>
                        <td style={{ padding: "7px 9px", textAlign: "right", borderBottom: `1px solid ${C.line}`, color: r.sellerLate > 0 ? C.text : C.dimmer }}>
                          {money(r.sellerLate)}
                        </td>
                        <td style={{ padding: "7px 9px", textAlign: "right", borderBottom: `1px solid ${C.line}` }}>
                          {money(r.sellerTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ fontSize: 10, color: C.dimmer, marginTop: 6 }}>
                {t("dispute.noRecourse")}
              </div>
            </div>
          </Section>

          {/* STEP 3 */}
          <Section
            eyebrow={t("step3.eyebrow")}
            title={t("step3.title", { amount: money(m.discount) })}
          >
            <p style={{ color: C.dim, fontSize: 13, lineHeight: 1.7, marginTop: 0 }}>
              {withNodes(t("step3.body", { invoice: money(invoice), days: terms }), {
                earn: <strong style={{ color: C.text }}>{money(m.buyerEarn)}</strong>,
              })}
            </p>
            <Panel>
              <Slider
                label={t("step3.yield.label")}
                value={buyerYield}
                onChange={setBuyerYield}
                min={0}
                max={10}
                step={0.05}
                format={(v) => pct(v, 2)}
                bands={YIELD_BANDS}
                help={t("step3.yield.help", { riskFree: RISK_FREE })}
              />
              <Slider
                label={t("step3.share.label")}
                value={buyerShare}
                onChange={setBuyerShare}
                min={0}
                max={100}
                step={1}
                format={(v) => pct(v, 0)}
                bands={SHARE_BANDS}
                help={t("step3.share.help", {
                  spread: money(m.grossSpread),
                  share: pct(buyerShare, 0),
                  buyerCut: money(m.buyerCut),
                  yourCut: money(m.grossSpread - m.buyerCut),
                })}
              />
              <Row label={t("step3.row.discount")} value={`− ${money(m.discount)}`} tone="cost" />
              <Row label={t("step3.row.waiting")} value={money(m.buyerEarn)} />
              <Row
                label={t("step3.row.betterOff")}
                value={`+${money(buyerBetter)}`}
                tone="good"
                strong
                sub={t("step3.row.betterOff.sub", { apr: pct(buyerApr, 2) })}
              />
            </Panel>
          </Section>

          {/* MESSAGE */}
          <Section eyebrow={t("message.eyebrow")} title={t("message.title")}>
            <p style={{ color: C.dim, fontSize: 12.5, lineHeight: 1.7, marginTop: 0 }}>
              {t("message.intro")}
            </p>
            <div className="sd-2" style={{ marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.dim, marginBottom: 6 }}>
                  {t("message.customerName")}
                </div>
                <input
                  ref={nameRef}
                  value={custName}
                  onChange={(e) => { setCustName(e.target.value); if (e.target.value.trim()) setNudge(false); }}
                  style={inputStyle(nudge)}
                  placeholder="Jane"
                  aria-label={t("message.customerName")}
                />
                {nudge ? (
                  <div style={{ fontSize: 10.5, color: C.red, marginTop: 5 }}>
                    {t("message.nudge")}
                  </div>
                ) : null}
              </div>
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.dim, marginBottom: 6 }}>
                  {t("message.signOff")}
                </div>
                <input
                  value={signOff}
                  onChange={(e) => setSignOff(e.target.value)}
                  style={inputStyle(false)}
                  placeholder="Charlie"
                  aria-label={t("message.signOff")}
                />
              </div>
            </div>
            <pre
              style={{
                background: C.panel2,
                border: `1px solid ${C.line}`,
                borderRadius: 4,
                padding: 16,
                fontSize: 12,
                lineHeight: 1.7,
                color: C.text,
                whiteSpace: "pre-wrap",
                fontFamily: "inherit",
                margin: 0,
              }}
            >
              {message}
            </pre>
            <button
              className="sd-btn"
              onClick={copy}
              style={{
                marginTop: 12,
                padding: "11px 20px",
                background: copied ? C.greenInk : C.green,
                border: `1px solid ${C.green}`,
                color: copied ? C.green : C.bg,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.06em",
              }}
            >
              {copied ? t("message.copied") : t("message.copy")}
            </button>
          </Section>

          {/* ALL TOGETHER */}
          <Section eyebrow={t("all.eyebrow")}>
            <Panel>
              <Row label={t("all.row.invoice")} value={money(invoice)} />
              <Row label={t("all.row.discount")} value={`− ${money(m.discount)}`} tone="cost" />
              <Row label={t("all.row.fee", { fee: pct(FEE_RATE, 0) })} value={`− ${money(m.fee)}`} tone="cost" />
              <Row label={t("all.row.funderCut")} value={`− ${money(m.funderCut)}`} tone="cost" />
              <Row label={t("row.inAccountToday")} value={money(m.advance)} tone="good" strong />
              <Row label={t("row.residualOn", { due })} value={`+ ${money(m.residual)}`} />
              <Row label={t("all.row.total")} value={money(m.total)} strong />
              <Row label={t("all.row.oldWay", { rate: pct(borrowRate, 1) })} value={money(m.borrowAlt)} />
              <Row
                label={t("all.row.keep")}
                value={`${aheadOfBorrowing >= 0 ? "+" : "−"}${money(Math.abs(aheadOfBorrowing))}`}
                tone={aheadOfBorrowing >= 0 ? "good" : "cost"}
                strong
              />
            </Panel>
            <p style={{ color: C.dim, fontSize: 12.5, lineHeight: 1.7 }}>
              {withNodes(t("all.body"), {
                out: <strong style={{ color: C.text }}>{t("all.body.out")}</strong>,
              })}
            </p>
          </Section>

          {/* THE YEAR */}
          <Section eyebrow={t("year.eyebrow")}>
            <p style={{ color: C.dim, fontSize: 13, lineHeight: 1.7, marginTop: 0 }}>
              {t("year.body", { cycle: m.cycleNow, job: jobDays, terms })}
            </p>
            <Panel>
              <Slider
                label={t("year.jobDays.label")}
                value={jobDays}
                onChange={setJobDays}
                min={3}
                max={120}
                step={1}
                format={(v) => t("format.days", { n: v })}
                help={t("year.jobDays.help")}
              />
              <div className="sd-2" style={{ padding: "8px 0 16px" }}>
                <div style={{ padding: 14, background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 3 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.dim }}>
                    {t("year.now")}
                  </div>
                  <div style={{ fontSize: 11.5, color: C.dimmer, margin: "3px 0 8px" }}>
                    {t("year.cycle", { days: m.cycleNow })}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: C.text }}>
                    {t("year.jobsPerYear", { jobs: m.jobsNow.toFixed(1) })}
                  </div>
                  <div style={{ fontSize: 15, color: C.dim, marginTop: 4 }}>
                    {money(m.revNow)}
                  </div>
                </div>
                <div style={{ padding: 14, background: C.greenInk, border: `1px solid ${C.green}`, borderRadius: 3 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.green }}>
                    {t("year.dayOne")}
                  </div>
                  <div style={{ fontSize: 11.5, color: C.green, opacity: 0.7, margin: "3px 0 8px" }}>
                    {t("year.cycle", { days: jobDays })}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: C.green }}>
                    {t("year.jobsPerYear", { jobs: m.jobsNew.toFixed(1) })}
                  </div>
                  <div style={{ fontSize: 15, color: C.green, marginTop: 4 }}>
                    {money(m.revNew)}
                  </div>
                </div>
              </div>
              <Row
                label={t("year.row.capacity")}
                sub={t("year.row.capacity.sub")}
                value={`+${money(m.revNew - m.revNow)}`}
                tone="good"
                strong
              />
              <Row label={t("year.row.extraJobs")} value={`+${(m.jobsNew - m.jobsNow).toFixed(1)}`} />
            </Panel>
            <p style={{ color: C.dim, fontSize: 13, lineHeight: 1.7 }}>
              <strong style={{ color: C.green }}>
                {t("year.closing.bold", { multiple: m.multiple.toFixed(1) })}
              </strong>{" "}
              {t("year.closing.rest")}
            </p>
          </Section>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 30 }}>
            <a
              href="https://stabledrop.me/merchant"
              className="sd-btn"
              style={{
                padding: "11px 20px",
                background: C.green,
                border: `1px solid ${C.green}`,
                color: C.bg,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textDecoration: "none",
              }}
            >
              {t("cta.findOutMore")}
            </a>
            <button
              className="sd-btn"
              onClick={exportXlsx}
              style={{
                padding: "11px 20px",
                background: "transparent",
                border: `1px solid ${C.lineB}`,
                color: C.text,
                fontSize: 12.5,
                letterSpacing: "0.06em",
              }}
            >
              {t("cta.export")}
            </button>
          </div>

          <p style={{ fontSize: 10, lineHeight: 1.8, color: C.dimmer, marginTop: 28 }}>
            {t("footnote.body", {
              discount: pct((m.discount / invoice) * 100, 2),
              fee: pct(FEE_RATE, 0),
              riskFree: RISK_FREE,
            })}
            <br />
            <br />
            {t("footnote.company")}
          </p>
        </div>
      </div>
    </>
  );
}
