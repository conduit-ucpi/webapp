import { MongoClient, Db } from 'mongodb';

// In-memory store for development/testing
const inMemoryStore: Map<string, any> = new Map();

// MongoDB connection (optional - fallback to in-memory if not configured)
let client: MongoClient | null = null;
let db: Db | null = null;

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'shopify-app';

export async function getDatabase(): Promise<Db | null> {
  // Check if MongoDB URI is valid - handle empty strings, whitespace, and placeholder values
  if (!MONGODB_URI ||
      MONGODB_URI === 'undefined' ||
      MONGODB_URI === 'null' ||
      MONGODB_URI.trim() === '' ||
      MONGODB_URI.trim() === ' ' ||
      MONGODB_URI === ' ') {
    return null; // Will use in-memory store
  }

  // Validate URI format
  if (!MONGODB_URI.startsWith('mongodb://') && !MONGODB_URI.startsWith('mongodb+srv://')) {
    console.log('Invalid MongoDB URI format, using in-memory store');
    return null;
  }

  try {
    if (!client) {
      client = new MongoClient(MONGODB_URI);
      await client.connect();
      db = client.db(MONGODB_DB);
      console.log('Connected to MongoDB');
    }
    return db;
  } catch (error) {
    console.error('MongoDB connection failed, using in-memory store:', error);
    return null;
  }
}

// Merchant settings storage interface
export interface MerchantSettings {
  shop: string;
  walletAddress: string;
  payoutDelayDays: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  accessToken?: string; // Shopify access token
  /**
   * The Stabledrop user this shop belongs to: the userservice id of whoever was signed in when
   * the shop was connected, or failing that of whoever first saved its settings. Only they may
   * read or change the settings afterwards (pages/api/shopify/settings.ts). Absent on a shop
   * nobody has claimed yet.
   */
  ownerUserId?: string;
}

export async function getMerchantSettings(shop: string): Promise<MerchantSettings | null> {
  const database = await getDatabase();

  if (database) {
    const collection = database.collection<MerchantSettings>('merchant_settings');
    return await collection.findOne({ shop });
  } else {
    // In-memory fallback
    return inMemoryStore.get(`merchant:${shop}`) || null;
  }
}

export async function saveMerchantSettings(settings: MerchantSettings): Promise<void> {
  const database = await getDatabase();

  if (database) {
    const collection = database.collection<MerchantSettings>('merchant_settings');
    await collection.replaceOne(
      { shop: settings.shop },
      settings,
      { upsert: true }
    );
  } else {
    // In-memory fallback
    inMemoryStore.set(`merchant:${settings.shop}`, settings);
  }
}

/**
 * One Shopify order per payment. Taken (true) by the first caller for a payment and by nobody
 * after: the record's id IS the payment's id, so the database's own unique _id is what refuses a
 * second order, not a read-then-write here that two webhook attempts could both pass.
 */
interface ShopifyOrderClaim {
  _id: string;
  shop: string;
  /** Unix seconds. */
  claimedAt: number;
}

export async function claimShopifyOrder(contractId: string, shop: string): Promise<boolean> {
  const database = await getDatabase();

  if (database) {
    try {
      await database
        .collection<ShopifyOrderClaim>('shopify_orders')
        .insertOne({ _id: contractId, shop, claimedAt: Math.floor(Date.now() / 1000) });
      return true;
    } catch (error) {
      if ((error as { code?: number })?.code === 11000) return false;
      throw error;
    }
  }
  // In-memory fallback
  if (inMemoryStore.has(`shopify-order:${contractId}`)) return false;
  inMemoryStore.set(`shopify-order:${contractId}`, shop);
  return true;
}

/** Gives a claim back when Shopify refused the order, so a later attempt can make it. */
export async function releaseShopifyOrder(contractId: string): Promise<void> {
  const database = await getDatabase();

  if (database) {
    await database.collection<ShopifyOrderClaim>('shopify_orders').deleteOne({ _id: contractId });
  } else {
    inMemoryStore.delete(`shopify-order:${contractId}`);
  }
}

export async function deleteMerchantSettings(shop: string): Promise<void> {
  const database = await getDatabase();

  if (database) {
    const collection = database.collection<MerchantSettings>('merchant_settings');
    await collection.deleteOne({ shop });
  } else {
    // In-memory fallback
    inMemoryStore.delete(`merchant:${shop}`);
  }
}