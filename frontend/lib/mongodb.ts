import 'server-only';
import { MongoClient, type Db } from 'mongodb';

export function resolveMongoUri(rawUri?: string) {
  // Keep the URI supplied by the deployment. Replacing an SRV URI with a
  // hard-coded replica set makes credentials and cluster changes fail silently.
  return rawUri?.trim() || undefined;
}

const rawUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB || 'cons-app-1';

type MongoCache = { clientPromise: Promise<MongoClient> | null };

const globalForMongo = globalThis as typeof globalThis & {
  siteBridgeMongo?: MongoCache;
};

const cache = globalForMongo.siteBridgeMongo ??= {
  clientPromise: null,
};
let indexesPromise: Promise<void> | null = null;

export async function getDatabase(): Promise<Db> {
  const uri = resolveMongoUri(rawUri);
  if (!uri) throw new Error('MONGODB_URI is not configured.');

  if (!cache.clientPromise) {
    const client = new MongoClient(uri, {
      appName: 'sitebridge',
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 45000,
    });
    cache.clientPromise = client.connect().catch(async (error: unknown) => {
      cache.clientPromise = null;
      await client.close().catch(() => {});
      throw error;
    });
  }

  const client = await cache.clientPromise;
  const db = client.db(databaseName);
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      db.collection('users').createIndex({ email: 1 }, { unique: true }),
      db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection('projects').createIndex({ contractorId: 1, status: 1, createdAt: -1 }),
      db.collection('siteLogs').createIndex({ projectId: 1, date: -1 }),
      db.collection('jobs').createIndex({ contractorId: 1, status: 1, createdAt: -1 }),
      db.collection('applications').createIndex({ jobId: 1, laborId: 1 }, { unique: true }),
      db.collection('affiliations').createIndex({ laborId: 1, contractorId: 1 }, { unique: true }),
      db.collection('affiliations').createIndex({ contractorId: 1, status: 1, createdAt: -1 }),
      db.collection('marketplaceMaterials').createIndex({ status: 1, location: 1, createdAt: -1 }),
      db.collection('marketplaceMaterials').createIndex({ sellerId: 1, status: 1, createdAt: -1 }),
      db.collection('materialDeals').createIndex({ materialId: 1, buyerId: 1 }, { unique: true }),
      db.collection('materialDeals').createIndex({ sellerId: 1, status: 1, createdAt: -1 }),
      db.collection('messages').createIndex({ senderId: 1, recipientId: 1, createdAt: -1 }),
      db.collection('messages').createIndex({ recipientId: 1, readAt: 1, createdAt: -1 }),
      db.collection('attendance').createIndex({ projectId: 1, workerId: 1, date: 1 }, { unique: true }),
      db.collection('materials').createIndex({ projectId: 1, date: -1 }),
      db.collection('expenses').createIndex({ projectId: 1, date: -1 }),
      db.collection('reportShares').createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection('reportShares').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection('auditLogs').createIndex({ createdAt: -1 }),
    ]).then(() => undefined).catch(error => {
      indexesPromise = null;
      console.warn('Index verification warning:', error?.message);
    });
  }
  await indexesPromise;
  return db;
}
