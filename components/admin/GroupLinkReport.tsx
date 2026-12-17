import { useState } from 'react';
import { apiFetch } from '@/lib/apiFetch';
import { useConfig } from '@/components/auth/ConfigProvider';
import { fromBaseUnits } from '@/utils/projectMath';

/** One group, as communitiesservice's /api/communities/report answers. */
interface CommunityReportRow {
  slug: string;
  groupName: string;
  platform: string;
  groupLink: string;
  signedUpAt: number;
  payments: number;
  volume: Record<string, number>;
  latestPaymentAt: number | null;
}

const day = (seconds: number | null) => (seconds ? new Date(seconds * 1000).toISOString().slice(0, 10) : '—');

/**
 * Admin: every group signed up on /communities/join, with the payments made through its link
 * (`/create/?ref=<slug>`). communitiesservice decides what the caller may see (an admin: every
 * group) and contractservice counts the payments; this only lays them out.
 */
export default function GroupLinkReport() {
  const { config } = useConfig();
  const [rows, setRows] = useState<CommunityReportRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  // On request, not on mount: the admin page is busy enough, and most visits are not for this.
  const load = () => {
    setLoading(true);
    setFailed(false);
    apiFetch('/api/communities/report')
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
        Groups signed up on /communities/join, and the payments made through each group&apos;s link.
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
        <p className="text-sm text-secondary-500">No groups have signed up yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-secondary-600 dark:text-secondary-300">
                <th className="py-2 pr-4">Group</th>
                <th className="py-2 pr-4">Ref</th>
                <th className="py-2 pr-4">Platform</th>
                <th className="py-2 pr-4">Signed up</th>
                <th className="py-2 pr-4">Payments</th>
                <th className="py-2 pr-4">Paid volume</th>
                <th className="py-2">Latest payment</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug} className="border-t border-secondary-200 dark:border-secondary-700">
                  <td className="py-2 pr-4">
                    <a href={row.groupLink} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                      {row.groupName}
                    </a>
                  </td>
                  <td className="py-2 pr-4 font-mono">{row.slug}</td>
                  <td className="py-2 pr-4">{row.platform}</td>
                  <td className="py-2 pr-4">{day(row.signedUpAt)}</td>
                  <td className="py-2 pr-4">{row.payments}</td>
                  <td className="py-2 pr-4">
                    {Object.entries(row.volume).map(([symbol, amount]) => (
                      <div key={symbol}>{volume(symbol, amount)}</div>
                    ))}
                  </td>
                  <td className="py-2">{day(row.latestPaymentAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
