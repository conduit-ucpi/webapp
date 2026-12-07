/**
 * Whether an error is the person declining in their wallet, rather than something going wrong.
 * ethers marks it ACTION_REJECTED; EIP-1193 wallets use code 4001, sometimes on the wrapped error.
 */
export function isWalletRejection(error: unknown): boolean {
  const e = error as { code?: unknown; info?: { error?: { code?: unknown } }; error?: { code?: unknown } } | null;
  if (!e || typeof e !== 'object') return false;
  return e.code === 'ACTION_REJECTED' || e.code === 4001 || e.info?.error?.code === 4001 || e.error?.code === 4001;
}
