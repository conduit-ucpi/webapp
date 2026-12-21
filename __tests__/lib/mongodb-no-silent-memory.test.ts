/**
 * Shopify shops' settings (access token, payout wallet) and the one-order-per-payment claims are
 * kept in MongoDB. Where it could not be reached the code used to keep them in the server's
 * memory instead, and say nothing.
 *
 * On 18 Dec 2026 production's MONGODB_URI named a cluster that no longer existed. A shop was
 * connected, its wallet saved and an order made, all "successfully", all in memory, and the next
 * deploy disconnected the shop without a word. In production there is now no memory fallback:
 * no database means the call fails, loudly, and the merchant is told.
 */
const connect = jest.fn();
const findOne = jest.fn();
const replaceOne = jest.fn();
const insertOne = jest.fn();
jest.mock('mongodb', () => ({
  MongoClient: jest.fn().mockImplementation(() => ({
    connect,
    db: () => ({ collection: () => ({ findOne, replaceOne, insertOne, deleteOne: jest.fn() }) }),
  })),
}));

const env = process.env as Record<string, string | undefined>;
const before = { NODE_ENV: env.NODE_ENV, MONGODB_URI: env.MONGODB_URI };

type Store = typeof import('@/lib/mongodb');
function store(nodeEnv: string, uri: string | undefined): Store {
  env.NODE_ENV = nodeEnv;
  if (uri === undefined) delete env.MONGODB_URI;
  else env.MONGODB_URI = uri;
  let loaded: Store | undefined;
  jest.isolateModules(() => {
    loaded = require('@/lib/mongodb');
  });
  return loaded as Store;
}

const settings = { shop: 'a-real-shop.myshopify.com', walletAddress: '0x1111111111111111111111111111111111111111', payoutDelayDays: 14, isActive: true, createdAt: new Date(0), updatedAt: new Date(0) };
const URI = 'mongodb+srv://user:pass@a-cluster.example.net/db';

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
  env.NODE_ENV = before.NODE_ENV;
  if (before.MONGODB_URI === undefined) delete env.MONGODB_URI;
  else env.MONGODB_URI = before.MONGODB_URI;
  jest.restoreAllMocks();
});

describe('in production', () => {
  it.each([undefined, '', ' ', 'undefined', 'not-a-mongo-address'])('refuses to save a shop when no database is configured (MONGODB_URI=%p)', async (uri) => {
    const s = store('production', uri);
    await expect(s.saveMerchantSettings(settings)).rejects.toMatchObject({ name: 'ShopStoreUnavailable' });
  });

  it('refuses to save a shop when the database cannot be reached, rather than keep it in memory', async () => {
    connect.mockRejectedValue(new Error('querySrv ENOTFOUND _mongodb._tcp.a-cluster.example.net'));
    const s = store('production', URI);

    await expect(s.saveMerchantSettings(settings)).rejects.toMatchObject({ name: 'ShopStoreUnavailable' });
    await expect(s.getMerchantSettings(settings.shop)).rejects.toMatchObject({ name: 'ShopStoreUnavailable' });
  });

  it('refuses to claim an order it could not record, so no order is made that a restart would forget', async () => {
    connect.mockRejectedValue(new Error('ENOTFOUND'));
    const s = store('production', URI);
    await expect(s.claimShopifyOrder('507f1f77bcf86cd799439011', settings.shop)).rejects.toMatchObject({ name: 'ShopStoreUnavailable' });
  });

  it('says why in the log without the address, which holds the password', async () => {
    connect.mockRejectedValue(new Error('ENOTFOUND'));
    const s = store('production', URI);
    await s.saveMerchantSettings(settings).catch((e: Error) => expect(e.message).not.toContain('pass'));
    expect(JSON.stringify((console.error as jest.Mock).mock.calls)).not.toContain('user:pass');
  });

  it('tries the database again on the next call: one failed connection is not for the life of the server', async () => {
    connect.mockRejectedValueOnce(new Error('ENOTFOUND')).mockResolvedValue(undefined);
    findOne.mockResolvedValue(settings);
    const s = store('production', URI);

    await expect(s.getMerchantSettings(settings.shop)).rejects.toMatchObject({ name: 'ShopStoreUnavailable' });
    await expect(s.getMerchantSettings(settings.shop)).resolves.toEqual(settings);
  });

  it('uses the database when it is there', async () => {
    connect.mockResolvedValue(undefined);
    const s = store('production', URI);
    await s.saveMerchantSettings(settings);
    expect(replaceOne).toHaveBeenCalledWith({ shop: settings.shop }, settings, { upsert: true });
  });
});

describe('on a developer machine', () => {
  it('still keeps shops in memory when no database is configured', async () => {
    const s = store('development', undefined);
    await s.saveMerchantSettings(settings);
    await expect(s.getMerchantSettings(settings.shop)).resolves.toEqual(settings);
  });
});
