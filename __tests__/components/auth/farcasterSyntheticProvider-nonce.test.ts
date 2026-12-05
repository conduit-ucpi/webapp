/**
 * The Farcaster read provider passes the block on when it is asked for a nonce. lib/web3.ts asks
 * at "pending" so a transfer still in flight is counted; a wrapper that dropped the block would
 * read "latest" and hand that nonce out again ("replacement transaction underpriced").
 */
const mockCount = jest.fn().mockResolvedValue(4);
jest.mock('@/lib/rpc/RpcClient', () => ({
  sharedRpcClient: () => ({ getTransactionCount: mockCount, getProvider: () => ({}) }),
}));

// The wallet libraries the module imports are ESM that Jest does not load, and nothing here uses them.
jest.mock('@farcaster/miniapp-wagmi-connector', () => ({ farcasterMiniApp: jest.fn() }));
jest.mock('wagmi', () => ({}));
jest.mock('wagmi/chains', () => ({ base: {}, baseSepolia: {} }));

import { FarcasterSyntheticProvider } from '@/components/auth/farcasterAuth';

it('passes the block it was asked at on to the RPC', async () => {
  const provider = new FarcasterSyntheticProvider('https://mainnet.base.org');

  await expect(provider.getTransactionCount('0xabc', 'pending')).resolves.toBe(4);

  expect(mockCount).toHaveBeenCalledWith('0xabc', 'pending');
});
