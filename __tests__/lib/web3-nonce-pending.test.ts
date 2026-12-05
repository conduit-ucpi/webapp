/**
 * The nonce counts transactions still pending.
 *
 * Seen 2026-12-05 on test: a buyer paid one request from their wallet and, two minutes later,
 * another. The second transfer was refused with "replacement transaction underpriced": its nonce
 * was read at the "latest" block from the public read RPC, which did not yet count the first
 * transfer, so the wallet re-sent that nonce at a fee no higher than the one already in flight.
 * Asking at "pending" counts it.
 */
import { Web3Service } from '@/lib/web3';
import { Config } from '@/types';

const FROM = '0x1234567890123456789012345678901234567890';

describe('Web3Service nonce', () => {
  let web3Service: Web3Service;
  let readCount: jest.Mock;
  let signed: jest.Mock;

  beforeEach(async () => {
    Web3Service.clearInstance();
    const config = {
      chainId: 8453,
      rpcUrl: 'https://mainnet.base.org',
      usdcContractAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      contractFactoryAddress: '0xf3836b961800E59782B12b543918537513f076b9',
      serviceLink: 'https://test.conduit-ucpi.com',
      minGasWei: '10000000',
      maxGasPriceGwei: '50',
      maxGasCostGwei: '500000',
      usdcGrantFoundryGas: '100000',
      resolutionVoteFoundryGas: '80000',
      raiseDisputeFoundryGas: '150000',
      claimFundsFoundryGas: '150000',
      gasPriceBuffer: '1.2',
      tokenSymbol: 'USDC',
      defaultTokenSymbol: 'USDC',
      basePath: '',
      explorerBaseUrl: 'https://base.blockscout.com',
    } as unknown as Config;

    signed = jest.fn().mockResolvedValue('0xsignedtx');
    const walletProvider: any = {
      getNetwork: jest.fn().mockResolvedValue({ chainId: BigInt(8453), name: 'base' }),
      getFeeData: jest.fn().mockResolvedValue({}),
      getTransactionCount: jest.fn().mockResolvedValue(0),
      getSigner: jest.fn().mockResolvedValue({ getAddress: async () => FROM, signTransaction: signed }),
      send: jest.fn(),
      request: jest.fn(),
    };
    web3Service = Web3Service.getInstance(config);
    await web3Service.initialize(walletProvider);

    readCount = jest.fn().mockResolvedValue(7);
    (web3Service as any).readProvider = { getTransactionCount: readCount };
    jest.spyOn(web3Service as any, 'getUserAddress').mockResolvedValue(FROM);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    Web3Service.clearInstance();
  });

  it('asks for the count at the pending block, so a transfer still in flight is counted', async () => {
    await web3Service.signTransaction({ to: FROM, data: '0x', gasLimit: BigInt(100000), gasPrice: BigInt(1000000) });

    expect(readCount).toHaveBeenCalledWith(FROM, 'pending');
  });

  it('uses a nonce it was given as it is', async () => {
    await web3Service.signTransaction({ to: FROM, data: '0x', gasLimit: BigInt(100000), gasPrice: BigInt(1000000), nonce: 3 });

    expect(readCount).not.toHaveBeenCalled();
  });
});
