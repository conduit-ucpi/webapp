/**
 * A wallet's gas is asked for one request at a time.
 *
 * On 2026-12-18 the pay page asked twice for one wallet in the same second (once ahead of time,
 * a "prewarm" since removed, and once when the buyer pressed Pay). chainservice got both, the gas
 * payer sent both with one nonce, the second was refused ("nonce too low", 400), and the payment
 * stopped with "Gas payer service error" although the first had funded the wallet. Whatever asks,
 * a second ask now waits for the first and then takes its own reading.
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
const FUNDED = json(200, { success: true, funded: true, reason: 'FUNDED', message: 'Gas for this transfer has been sent.' });

/** The wallet's balance, as the chain has it: short until an ask has been answered. */
let balance: bigint;
let svc: any;
let release: Array<() => void>;

beforeEach(() => {
  balance = BigInt(0);
  release = [];
  Web3Service.clearInstance();
  svc = Web3Service.getInstance({ rpcUrl: 'https://rpc.example', chainId: 8453, gasPriceBuffer: '1.2' } as any);
  jest.spyOn(svc, 'readNativeBalance').mockImplementation(async () => balance);
  // An ask takes a while; when it is answered the wallet has its gas.
  apiFetch.mockReset();
  apiFetch.mockImplementation(
    () =>
      new Promise((resolve) => {
        release.push(() => {
          balance = NEEDED;
          resolve(FUNDED);
        });
      })
  );
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  Web3Service.clearInstance();
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

it('a second ask waits for the first, then finds the wallet funded and asks for nothing', async () => {
  const first = svc.topUpGasIfShort(USER, GAS, transfer);
  const send = svc.topUpGasIfShort(USER, GAS, transfer);
  await tick();

  expect(apiFetch).toHaveBeenCalledTimes(1);

  release[0]();
  expect(await first).toBe(true);
  expect(await send).toBe(false);
  expect(apiFetch).toHaveBeenCalledTimes(1);
});

it('the send still takes its own reading, and asks if the first ask did not fund the wallet', async () => {
  apiFetch.mockImplementationOnce(() => new Promise((resolve) => { release.push(() => resolve(json(400, { success: false, message: 'refused' }))); }));
  const first = svc.topUpGasIfShort(USER, GAS, transfer);
  const send = svc.topUpGasIfShort(USER, GAS, transfer);
  await tick();
  expect(apiFetch).toHaveBeenCalledTimes(1);

  release[0]();
  await expect(first).rejects.toThrow('refused');
  await tick();
  expect(apiFetch).toHaveBeenCalledTimes(2);

  release[1]();
  expect(await send).toBe(true);
});

it('asks one after another are unaffected', async () => {
  const first = svc.topUpGasIfShort(USER, GAS, transfer);
  await tick();
  release[0]();
  expect(await first).toBe(true);

  balance = BigInt(0);
  const second = svc.topUpGasIfShort(USER, GAS, transfer);
  await tick();
  release[1]();
  expect(await second).toBe(true);
  expect(apiFetch).toHaveBeenCalledTimes(2);
});
