import { MongoClient, Db } from 'mongodb';
import { ShopStoreUnavailable } from './shopStoreUnavailable';

// In-memory store, for a developer's machine only (see noDatabase)
const inMemoryStore: Map<string, any> = new Map();

// MongoDB connection
let client: MongoClient | null = null;
let db: Db | null = null;

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'shopify-app';

/**
 * The database, or null where keeping things in this server's memory is allowed instead.
 *
 * ⚠️ MEMORY IS FOR A DEVELOPER'S MACHINE ONLY. In production, no database is an error
 *    (ShopStoreUnavailable), never a quiet switch to memory. On 18 Dec 2026 production's
 *    MONGODB_URI named a cluster that no longer existed: a shop was connected, its wallet saved
 *    and an order made, all answered "saved" from memory, and the next deploy disconnected the
 *    shop without a word. Memory also forgets which payments already have an order.
 */
function noDatabase(why: string): null {
  if (process.env.NODE_ENV === 'production') {
    throw new ShopStoreUnavailable(why);
  }
  return null; // Will use in-memory store
}

export async function getDatabase(): Promise<Db | null> {
  // Check if MongoDB URI is valid - handle empty strings, whitespace, and placeholder values
  if (!MONGODB_URI || MONGODB_URI === 'undefined' || MONGODB_URI === 'null' || MONGODB_URI.trim() === '') {
    return noDatabase('MONGODB_URI is not set');
  }

  // Validate URI format
  if (!MONGODB_URI.startsWith('mongodb://') && !MONGODB_URI.startsWith('mongodb+srv://')) {
    console.error('MONGODB_URI is not a MongoDB address');
    return noDatabase('MONGODB_URI is not a MongoDB address');
  }

  if (db) return db;

  // A connection that failed is dropped, so the next call tries again: it used to be kept, and
  // every later call skipped connecting and went to memory without even a log line.
  const connecting = new MongoClient(MONGODB_URI);
  try {
    await connecting.connect();
  } catch (error) {
    // The name and code only: a driver's message can repeat the address, which holds the password.
    const reason = error instanceof Error ? error.name : 'error';
    console.error('MongoDB connection failed:', reason, (error as { code?: unknown })?.code ?? '');
    return noDatabase('the database could not be reached');
  }
  client = connecting;
  db = client.db(MONGODB_DB);
  console.log('Connected to MongoDB');
  return db;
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