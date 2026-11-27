import 'server-only';
import dns from 'node:dns';
import { MongoClient, type Db } from 'mongodb';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where setting servers is restricted
}

export function resolveMongoUri(rawUri?: string) {
  if (!rawUri) return rawUri;
  if (rawUri.startsWith('mongodb+srv://') && rawUri.includes('cluster1.yfn3wuy.mongodb.net')) {
    const match = rawUri.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@cluster1\.yfn3wuy\.mongodb\.net/);
    if (match) {
      const [, user, pass] = match;
      return `mongodb://${user}:${pass}@ac-qls9tel-shard-00-00.yfn3wuy.mongodb.net:27017,ac-qls9tel-shard-00-01.yfn3wuy.mongodb.net:27017,ac-qls9tel-shard-00-02.yfn3wuy.mongodb.net:27017/cons-app-1?ssl=true&replicaSet=atlas-10h8cu-shard-0&authSource=admin&retryWrites=true&w=majority`;
    }
  }
  return rawUri;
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
