import { useState } from 'react';
import { apiFetch } from '@/lib/apiFetch';
import { useConfig } from '@/components/auth/ConfigProvider';
import { fromBaseUnits } from '@/utils/projectMath';

/** One group link's payments in one month, as contractservice's /reporting/refs answers. */
interface RefReportRow {
  ref: string;
  month: string;
  payments: number;
  funded: number;
  fundedVolume: Record<string, number>;
}

const YEAR_SECONDS = 365 * 24 * 60 * 60;

/**
 * Admin: payments made through group links (`/create/?ref=<slug>`), per group per month, over the
 * last twelve months. The totals are contractservice's; this only lays them out.
 */
export default function GroupLinkReport() {
  const { config } = useConfig();
  const [rows, setRows] = useState<RefReportRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  // On request, not on mount: the admin page is busy enough, and most visits are not for this.
  const load = () => {
    setLoading(true);
    setFailed(false);
    const now = Math.floor(Date.now() / 1000);
    apiFetch('/api/contracts/reporting/refs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ createdTimestampFrom: now - YEAR_SECONDS, createdTimestampTo: now }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        setRows(await response.json());
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  const volume = (symbol: string, amount: number) => {
    const decimals = config?.supportedTokens?.find((token: { symbol: string }) => token.symbol === symbol)?.decimals;
    return typeof decimals === 'number'
      ? `${fromBaseUnits(BigInt(amount), decimals)} ${symbol}`
      : `${amount} ${symbol} (base units)`;
  };

  return (
    <div className="bg-white dark:bg-secondary-900 rounded-lg shadow-sm dark:shadow-none border border-secondary-200 dark:border-secondary-700 p-6">
      <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">Group links</h2>
      <p className="text-sm text-secondary-600 dark:text-secondary-300 mb-4">
        Payment requests made through a group link in the last twelve months, by when they were created.
      </p>
      {failed ? (
        <p role="alert" className="text-sm text-error-600">Could not load the group link report.</p>
      ) : rows === null ? (
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="text-sm font-medium text-primary-600 hover:underline disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Show group links'}
        </button>
      ) : rows.length === 0 ? (
        <p className="text-sm text-secondary-500">No payments through group links yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-secondary-600 dark:text-secondary-300">
                <th className="py-2 pr-4">Month</th>
                <th className="py-2 pr-4">Group link</th>
                <th className="py-2 pr-4">Requests</th>
                <th className="py-2 pr-4">Paid</th>
                <th className="py-2">Paid volume</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.month}-${row.ref}`} className="border-t border-secondary-200 dark:border-secondary-700">
                  <td className="py-2 pr-4">{row.month}</td>
                  <td className="py-2 pr-4 font-mono">{row.ref}</td>
                  <td className="py-2 pr-4">{row.payments}</td>
                  <td className="py-2 pr-4">{row.funded}</td>
                  <td className="py-2">
                    {Object.entries(row.fundedVolume).map(([symbol, amount]) => (
                      <div key={symbol}>{volume(symbol, amount)}</div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
