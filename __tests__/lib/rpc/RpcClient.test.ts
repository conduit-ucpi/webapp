/**
 * Unit tests for lib/rpc/RpcClient — the single owner of read RPC.
 *
 * RpcClient centralizes every read against our own rpcUrl. These tests pin its
 * behavior at the wire level (intercepting JsonRpcProvider._send) so it stays
 * byte-identical to the inline logic it replaces. They mirror the Phase 0
 * regression net (token-balance-reads, token-metadata-reads, etc.), but assert
 * against the RpcClient API rather than reproduced statements.
 */

import {
  installRpcWireMock,
  RpcWireMock,
  SELECTORS,
  word,
  encodeString,
} from '@/test-utils/rpcWireMock';
import { RpcClient, readProviderFor, clearDecimalsCache } from '@/lib/rpc/RpcClient';

const RPC_URL = 'https://mainnet.base.org';
const USER = '0x1234567890123456789012345678901234567890';
const SPENDER = '0x000000000000000000000000000000000000dEaD';
const TOKEN = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd';
const CONTRACT = '0x1111111111111111111111111111111111111111';

describe('RpcClient', () => {
  let mock: RpcWireMock;

  afterEach(() => {
    mock?.restore();
    jest.clearAllMocks();
    clearDecimalsCache();
  });

  describe('getTokenBalance', () => {
    it('reads balanceOf + decimals and returns the formatUnits string', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.balanceOf)) return word(1_500_000);
          if (data.startsWith(SELECTORS.decimals)) return word(6);
        }
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const balance = await client.getTokenBalance(USER, TOKEN);

      expect(balance).toBe('1.5');
      const balCall = mock.ethCalls.find((r) => r.params[0].data.startsWith(SELECTORS.balanceOf));
      expect(balCall!.params[0].to.toLowerCase()).toBe(TOKEN);
      expect(balCall!.params[0].data).toBe(
        SELECTORS.balanceOf + USER.slice(2).toLowerCase().padStart(64, '0')
      );
    });

    it('honors on-chain decimals (18-decimal token)', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.balanceOf)) return word('2000000000000000000');
          if (data.startsWith(SELECTORS.decimals)) return word(18);
        }
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      expect(await client.getTokenBalance(USER, TOKEN)).toBe('2.0');
    });
  });

  describe('getNativeBalance', () => {
    it('reads eth_getBalance and formats as ether', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_getBalance') return word('1500000000000000000'); // 1.5 ETH
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const balance = await client.getNativeBalance(USER);

      expect(balance).toBe('1.5');
      const balCall = mock.requests.find((r) => r.method === 'eth_getBalance');
      expect(balCall!.params[0].toLowerCase()).toBe(USER.toLowerCase());
    });
  });

  describe('getTokenMetadata', () => {
    it('reads symbol/decimals/name and coerces decimals to number', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.symbol)) return encodeString('USDC');
          if (data.startsWith(SELECTORS.decimals)) return word(6);
          if (data.startsWith(SELECTORS.name)) return encodeString('USD Coin');
        }
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const meta = await client.getTokenMetadata(TOKEN);

      expect(meta).toEqual({ address: TOKEN, symbol: 'USDC', decimals: 6, name: 'USD Coin' });
      expect(typeof meta.decimals).toBe('number');
    });
  });

  describe('getTokenAllowance', () => {
    it('reads allowance + decimals and returns the formatUnits string', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.allowance)) return word(5_000_000);
          if (data.startsWith(SELECTORS.decimals)) return word(6);
        }
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const allowance = await client.getTokenAllowance(USER, SPENDER, TOKEN);

      expect(allowance).toBe('5.0');
      const allowCall = mock.ethCalls.find((r) => r.params[0].data.startsWith(SELECTORS.allowance));
      expect(allowCall!.params[0].to.toLowerCase()).toBe(TOKEN);
    });
  });

  describe('getContractInfo', () => {
    it('decodes the escrow getContractInfo tuple with USDC 6-decimal amount and numeric fields', async () => {
      // Encode the twelve values EscrowContract.getContractInfo() returns, in its order.
      const { ethers } = require('ethers');
      const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
        ['address', 'address', 'uint256', 'uint256', 'uint8', 'uint256', 'uint256', 'uint256', 'address', 'uint64', 'uint64', 'uint256'],
        [
          USER,
          SPENDER,
          BigInt(1_500_000), // 1.5 USDC at 6 decimals
          BigInt(1_900_000_000), // expiry
          2, // currentState
          BigInt(1_800_000_000), // currentTimestamp
          BigInt(300_000), // creatorFee
          BigInt(1_799_000_000), // createdAt
          TOKEN,
          0, // deliveryDisputeWindow: not in delivery mode
          0, // deliveredAt
          BigInt(1_900_000_000), // payoutTime: the payout date
        ]
      );

      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') return encoded;
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const info = await client.getContractInfo(CONTRACT);

      expect(info.buyer.toLowerCase()).toBe(USER.toLowerCase());
      expect(info.seller.toLowerCase()).toBe(SPENDER.toLowerCase());
      expect(info.amount).toBe('1.5');
      expect(info.expiryTimestamp).toBe(1_900_000_000);
      expect(info).not.toHaveProperty('descriptionHash'); // the contract holds none
      expect(info.currentState).toBe(2);
      expect(info.currentTimestamp).toBe(1_800_000_000);
    });
  });

  describe('getContractState', () => {
    it('reads the seven boolean state flags in parallel', async () => {
      // Each bool getter returns its own value; map by selector.
      const { ethers } = require('ethers');
      const iface = new ethers.Interface([
        'function isExpired() view returns (bool)',
        'function canClaim() view returns (bool)',
        'function canDispute() view returns (bool)',
        'function isFunded() view returns (bool)',
        'function canDeposit() view returns (bool)',
        'function isDisputed() view returns (bool)',
        'function isClaimed() view returns (bool)',
      ]);
      const sel = (name: string) => iface.getFunction(name)!.selector;
      const boolWord = (b: boolean) => word(b ? 1 : 0);
      const bySelector: Record<string, string> = {
        [sel('isExpired')]: boolWord(true),
        [sel('canClaim')]: boolWord(false),
        [sel('canDispute')]: boolWord(true),
        [sel('isFunded')]: boolWord(true),
        [sel('canDeposit')]: boolWord(false),
        [sel('isDisputed')]: boolWord(false),
        [sel('isClaimed')]: boolWord(false),
      };

      mock = installRpcWireMock((req) => {
        // Asked first: reading state off an address with no code returns 0x, which ethers
        // cannot decode. Some bytecode here means "an escrow is deployed".
        if (req.method === 'eth_getCode') return '0x60006000';
        if (req.method === 'eth_call') {
          const selector = (req.params[0].data as string).slice(0, 10);
          return bySelector[selector];
        }
        return undefined;
      });

      const client = new RpcClient(RPC_URL);
      const state = await client.getContractState(CONTRACT);

      expect(state).toEqual({
        isExpired: true,
        canClaim: false,
        canDispute: true,
        isFunded: true,
        canDeposit: false,
        isDisputed: false,
        isClaimed: false,
      });
      expect(mock.ethCalls).toHaveLength(7);
    });
  });

  describe('network / chain reads', () => {
    it('getChainId returns chainId as a JS number', async () => {
      mock = installRpcWireMock(() => undefined, '0x2105');
      const client = new RpcClient(RPC_URL);
      const chainId = await client.getChainId();
      expect(chainId).toBe(8453);
      expect(typeof chainId).toBe('number');
    });

    it('getBlockNumber returns the latest block as a number', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_blockNumber') return '0x10c8e0';
        return undefined;
      });
      const client = new RpcClient(RPC_URL);
      expect(await client.getBlockNumber()).toBe(1_100_000);
    });

    it('getTransactionCount returns the nonce as a number', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_getTransactionCount') return '0x5';
        return undefined;
      });
      const client = new RpcClient(RPC_URL);
      expect(await client.getTransactionCount(USER)).toBe(5);
    });
  });

  describe('getFeeData', () => {
    it('returns provider fee data with gasPrice', async () => {
      mock = installRpcWireMock((req) => {
        switch (req.method) {
          case 'eth_gasPrice':
            return '0x186a0'; // 100_000 wei
          case 'eth_maxPriorityFeePerGas':
            return '0x3d090';
          case 'eth_getBlockByNumber':
            return {
              number: '0x10c8e0',
              baseFeePerGas: '0x186a0',
              gasLimit: '0x1',
              gasUsed: '0x1',
              hash: '0x' + '00'.repeat(32),
              parentHash: '0x' + '00'.repeat(32),
              timestamp: '0x1',
              transactions: [],
              miner: '0x' + '00'.repeat(20),
              extraData: '0x',
              nonce: '0x0000000000000000',
              difficulty: '0x0',
            };
          default:
            return undefined;
        }
      });
      const client = new RpcClient(RPC_URL);
      const fee = await client.getFeeData();
      expect(fee.gasPrice).toBe(BigInt(100000));
    });
  });

  describe('getRawGasPriceWithFallback (Farcaster gas quirk)', () => {
    let originalFetch: typeof global.fetch;
    const mockFetch = jest.fn();

    beforeEach(() => {
      originalFetch = global.fetch;
      global.fetch = mockFetch as unknown as typeof global.fetch;
    });
    afterEach(() => {
      global.fetch = originalFetch;
      mockFetch.mockReset();
    });

    it('sends a raw eth_gasPrice POST and returns the gas price as a BigInt', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ result: '0x186a0' }),
      });
      const client = new RpcClient(RPC_URL);
      const price = await client.getRawGasPriceWithFallback();
      expect(price).toBe(BigInt(100000));
      expect(mockFetch).toHaveBeenCalledWith(RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_gasPrice', params: [], id: 1 }),
      });
    });

    it('falls back to exactly 1 gwei when the RPC throws', async () => {
      mockFetch.mockRejectedValueOnce(new Error('down'));
      const client = new RpcClient(RPC_URL);
      expect(await client.getRawGasPriceWithFallback()).toBe(BigInt('1000000000'));
    });

    it('falls back to 1 gwei when there is no result field', async () => {
      mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ id: 1 }) });
      const client = new RpcClient(RPC_URL);
      expect(await client.getRawGasPriceWithFallback()).toBe(BigInt('1000000000'));
    });

    it('falls back to 1 gwei when the HTTP response is not ok', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ result: '0x186a0' }) });
      const client = new RpcClient(RPC_URL);
      expect(await client.getRawGasPriceWithFallback()).toBe(BigInt('1000000000'));
    });
  });

  /**
   * The pay page's load used to put ~20 reads on the wire, a batch of ten among them — enough for
   * the public Base RPC to answer "over rate limit" to most of the batch, which ethers reports as
   * CALL_EXCEPTION "missing revert data" and which left the Pay button disabled. These pin the
   * three cuts.
   */
  describe('keeping reads off the wire', () => {
    it('asks a token for its decimals once, however many balances are read', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.balanceOf)) return word(1_000);
          if (data.startsWith(SELECTORS.decimals)) return word(6);
        }
        return undefined;
      });
      // Separate clients, as a page builds them: the cache belongs to the token, not the client.
      await new RpcClient(RPC_URL).getTokenBalance(USER, TOKEN);
      await new RpcClient(RPC_URL).getTokenBalance(SPENDER, TOKEN);
      await new RpcClient(RPC_URL).getTokenBalance(USER, TOKEN.toUpperCase().replace('0X', '0x'));

      const decimalsCalls = mock.ethCalls.filter((r) => r.params[0].data.startsWith(SELECTORS.decimals));
      expect(decimalsCalls).toHaveLength(1);
      expect(mock.ethCalls.filter((r) => r.params[0].data.startsWith(SELECTORS.balanceOf))).toHaveLength(3);
    });

    it('asks again after a failed decimals read - a failure is not a fact about the token', async () => {
      let failNext = true;
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') {
          const data: string = req.params[0].data;
          if (data.startsWith(SELECTORS.balanceOf)) return word(1_000);
          if (data.startsWith(SELECTORS.decimals)) {
            if (failNext) { failNext = false; throw new Error('over rate limit'); }
            return word(6);
          }
        }
        return undefined;
      });
      const client = new RpcClient(RPC_URL);

      await expect(client.getTokenBalance(USER, TOKEN)).rejects.toThrow();
      await expect(client.getTokenBalance(USER, TOKEN)).resolves.toBe('0.001');
    });

    it('isEscrowFunded makes one call, not the seven getContractState makes', async () => {
      const { ethers } = require('ethers');
      const isFunded = new ethers.Interface(['function isFunded() view returns (bool)']).getFunction('isFunded')!.selector;
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_getCode') return '0x60006000';
        if (req.method === 'eth_call' && req.params[0].data.startsWith(isFunded)) return word(1);
        return undefined;
      });

      await expect(new RpcClient(RPC_URL).isEscrowFunded(CONTRACT)).resolves.toBe(true);
      expect(mock.ethCalls).toHaveLength(1);
    });

    it('isEscrowFunded is null, not an error, where nothing is deployed yet', async () => {
      mock = installRpcWireMock((req) => (req.method === 'eth_getCode' ? '0x' : undefined));
      await expect(new RpcClient(RPC_URL).isEscrowFunded(CONTRACT)).resolves.toBeNull();
      expect(mock.ethCalls).toHaveLength(0);
    });

    it('with a known chain the provider never asks eth_chainId', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_call') return word(6);
        return undefined;
      });

      const client = new RpcClient(RPC_URL, 8453);
      await client.getTokenBalance(USER, TOKEN);
      expect(await client.getChainId()).toBe(8453);

      expect(mock.requests.filter((r) => r.method === 'eth_chainId')).toHaveLength(0);
    });

    it('a chain id that arrives as a string is still pinned, not mistaken for a network name', async () => {
      const provider = readProviderFor(RPC_URL, '8453' as unknown as number);
      expect((await provider.getNetwork()).chainId).toBe(BigInt(8453));
    });
  });

  describe('getContractState on an address with no contract', () => {
    /**
     * ⚠️ THE ORDINARY STATE OF AN UNPAID ESCROW, NOT A FAULT. Addresses are derived from the
     *    escrow's terms, so one is known and recorded long before anything is deployed to it —
     *    which is true for most of a quote's life. Reading state there used to throw
     *    "could not decode result data (value=0x)", which reads as a broken ABI or a bad RPC
     *    and is neither.
     */
    it('returns null rather than failing to decode 0x', async () => {
      mock = installRpcWireMock((req) => {
        if (req.method === 'eth_getCode') return '0x';
        return undefined;
      });

      const client = new RpcClient(RPC_URL);

      await expect(client.getContractState(CONTRACT)).resolves.toBeNull();
    });

    it('reports the address as not deployed', async () => {
      mock = installRpcWireMock((req) => (req.method === 'eth_getCode' ? '0x' : undefined));

      await expect(new RpcClient(RPC_URL).isDeployed(CONTRACT)).resolves.toBe(false);
    });
  });
});
