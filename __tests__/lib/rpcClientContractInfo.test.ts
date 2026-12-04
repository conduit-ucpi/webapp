/**
 * What the read client makes of an escrow's getContractInfo() answer.
 *
 * The answer below is encoded with the contract's own return signature, as written in
 * EscrowContract.sol, and not with anything the app holds. So a pass means the app reads what
 * the contract really returns.
 */
import { ethers } from 'ethers';
import { RpcClient } from '@/lib/rpc/RpcClient';

const ESCROW = ethers.getAddress('0x00000000000000000000000000000000000000e5');
const BUYER = ethers.getAddress('0x00000000000000000000000000000000000000b1');
const SELLER = ethers.getAddress('0x00000000000000000000000000000000000000c2');
const TOKEN = ethers.getAddress('0x00000000000000000000000000000000000000d3');

// EscrowContract.getContractInfo() and token(), from the Solidity source.
const onChain = new ethers.Interface([
  'function getContractInfo() view returns (address _buyer, address _seller, uint256 _amount, uint256 _expiryTimestamp, uint8 _currentState, uint256 _currentTimestamp, uint256 _creatorFee, uint256 _createdAt, address _tokenAddress, uint64 _deliveryDisputeWindow, uint64 _deliveredAt, uint256 _payoutTime)',
  'function token() view returns (address)',
]);

const AMOUNT = BigInt(1_250_000_000); // 1,250 of a 6-decimal token
const EXPIRY = BigInt(1_900_000_000);
const STATE_DISPUTED = 2;
const NOW = BigInt(1_800_000_123);
const FEE = BigInt(12_500_000);
const CREATED_AT = BigInt(1_799_000_000);

function clientAnswering(): RpcClient {
  const client = new RpcClient('https://rpc.example', 8453);
  jest.spyOn(client.getProvider(), 'call').mockImplementation(async (tx: any) => {
    const selector = String(tx.data).slice(0, 10);
    if (selector === onChain.getFunction('getContractInfo')!.selector) {
      return onChain.encodeFunctionResult('getContractInfo', [
        BUYER, SELLER, AMOUNT, EXPIRY, STATE_DISPUTED, NOW, FEE, CREATED_AT, TOKEN,
        // Not in delivery mode: no window, delivery never marked, paid on the payout date.
        0, 0, EXPIRY,
      ]);
    }
    if (selector === onChain.getFunction('token')!.selector) {
      return onChain.encodeFunctionResult('token', [TOKEN]);
    }
    throw new Error(`unexpected call ${selector}`);
  });
  return client;
}

describe('reading an escrow\'s contract info', () => {
  it('reports the state and the chain time the contract returned', async () => {
    const info = await clientAnswering().getContractInfo(ESCROW);
    expect(info.currentState).toBe(STATE_DISPUTED);
    expect(info.currentTimestamp).toBe(Number(NOW));
  });

  it('reports the parties, the amount and the payout date', async () => {
    const info = await clientAnswering().getContractInfo(ESCROW);
    expect(info.buyer).toBe(BUYER);
    expect(info.seller).toBe(SELLER);
    expect(info.amount).toBe('1250.0');
    expect(info.expiryTimestamp).toBe(Number(EXPIRY));
  });

  it('does not report a description hash, which the contract does not hold', async () => {
    const info = await clientAnswering().getContractInfo(ESCROW);
    expect(info).not.toHaveProperty('descriptionHash');
  });

  it('reads the raw terms for verification unchanged', async () => {
    const terms = await clientAnswering().getEscrowTerms(ESCROW);
    expect(terms).toEqual({ buyer: BUYER, seller: SELLER, amount: AMOUNT, token: TOKEN, expiryTimestamp: EXPIRY });
  });
});
