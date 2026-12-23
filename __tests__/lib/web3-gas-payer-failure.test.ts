/**
 * When the gas payer itself fails to send, the payment stops, and the buyer is told so in words
 * that name none of our services.
 *
 * On 2026-12-18 the merchant's page showed "Gas payer service error: 400 Bad Request from POST
 * https://base.nogascost.com/api/v1/fund-wallet". The request is not sent again: a failure there
 * is the gas payer's to put right, not something a second identical request should paper over.
 */
import { ethers } from 'ethers';
import { Web3Service } from '@/lib/web3';

const apiFetch = jest.fn();
jest.mock('@/lib/apiFetch', () => ({ apiFetch: (...args: any[]) => apiFetch(...args) }));

const USER = '0x78A67E815db3D0D60F5018F1DbFF173fFB25afBD';
const TOKEN = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const ESCROW = '0x9a4264b3173fa692bdd159cb226e4ae491e2989c';
const NEEDED = BigInt(528_998_400_000);
// What the wallet will sign the call for: stated to the server in place of any amount of gas.
const GAS = { gasLimit: BigInt(75_571), maxFeePerGas: BigInt(7_000_000) };
const transfer = {
  to: TOKEN,
  data: new ethers.Interface(['function transfer(address to, uint256 amount) returns (bool)']).encodeFunctionData('transfer', [ESCROW, 1000]),
  value: '0',
};
const json = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, statusText: 'x', json: async () => body });
const GAS_PAYER_FAILED = json(400, {
  success: false,
  funded: false,
  reason: 'GAS_PAYER_REFUSED',
  message: 'Gas payer service error: 400 Bad Request from POST https://base.nogascost.com/api/v1/fund-wallet',
});

let svc: any;

beforeEach(() => {
  Web3Service.clearInstance();
  svc = Web3Service.getInstance({ rpcUrl: 'https://rpc.example', chainId: 8453, gasPriceBuffer: '1.2' } as any);
  jest.spyOn(svc, 'readNativeBalance').mockResolvedValue(BigInt(0));
  apiFetch.mockReset();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  Web3Service.clearInstance();
});

it('stops at once, asking only once, in words that name none of our services', async () => {
  apiFetch.mockResolvedValue(GAS_PAYER_FAILED);

  const failure = await svc.topUpGasIfShort(USER, GAS, transfer).then(() => null, (error: Error) => error);

  expect(apiFetch).toHaveBeenCalledTimes(1);
  expect(failure!.message).toBe('Gas for this transfer could not be arranged (400). Try again.');
  expect(failure!.message).not.toMatch(/nogascost|Gas payer service|fund-wallet/);
});

it('a refusal about the wallet itself is final at once: no second ask', async () => {
  apiFetch.mockResolvedValue(json(400, { success: false, funded: false, reason: 'NATIVE_SENT_OUT', message: 'This wallet sent native tokens out in the last 24 hours.' }));

  await expect(svc.topUpGasIfShort(USER, GAS, transfer)).rejects.toThrow('This wallet sent native tokens out in the last 24 hours.');

  expect(apiFetch).toHaveBeenCalledTimes(1);
});

it('nothing asks for gas, or estimates it, ahead of the send: there is no prewarm', () => {
  expect(svc.prewarmTransaction).toBeUndefined();
});
