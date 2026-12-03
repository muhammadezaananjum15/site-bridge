import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { MongoClient } from 'mongodb';

// Ensure DNS resolution uses reliable public servers on Windows to prevent queryTxt ETIMEOUT
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where setting servers is restricted
}

function loadEnvFallback() {
  if (process.env.MONGODB_URI) return;
  const cwd = process.cwd();
  const envPaths = [
    path.join(cwd, '.env'),
    path.join(cwd, '.env.local'),
    path.join(cwd, 'backend', '.env'),
    path.join(cwd, 'backend', '.env.local'),
  ];
  for (const p of envPaths) {
    try {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf8');
        for (const line of content.split(/\r?\n/)) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eq = trimmed.indexOf('=');
          if (eq > 0) {
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed.slice(eq + 1).trim();
            if (!process.env[key]) process.env[key] = val;
          }
        }
      }
    } catch {}
  }
}

loadEnvFallback();

let clientPromise;
let indexesPromise;

export function resolveMongoUri(rawUri) {
  if (!rawUri) return rawUri;
  // If an SRV cluster1 URI is provided, construct the direct replica set URI to avoid TXT/SRV timeouts
  if (rawUri.startsWith('mongodb+srv://') && rawUri.includes('cluster1.yfn3wuy.mongodb.net')) {
    const match = rawUri.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@cluster1\.yfn3wuy\.mongodb\.net/);
    if (match) {
      const [, user, pass] = match;
      return `mongodb://${user}:${pass}@ac-qls9tel-shard-00-00.yfn3wuy.mongodb.net:27017,ac-qls9tel-shard-00-01.yfn3wuy.mongodb.net:27017,ac-qls9tel-shard-00-02.yfn3wuy.mongodb.net:27017/cons-app-1?ssl=true&replicaSet=atlas-10h8cu-shard-0&authSource=admin&retryWrites=true&w=majority`;
    }
  }
  return rawUri;
}

export async function getDb() {
  loadEnvFallback();
  const rawUri = process.env.MONGODB_URI;
  if (!rawUri) {
    const error = new Error('MongoDB is not configured. Set MONGODB_URI in .env or .env.local.');
    error.code = 'MONGODB_NOT_CONFIGURED';
    throw error;
  }
  const uri = resolveMongoUri(rawUri);
  if (!clientPromise) {
    const client = new MongoClient(uri, {
      appName: 'SiteBridge',
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 45000,
    });
    clientPromise = client.connect().catch(async error => {
      clientPromise = undefined;
      await client.close().catch(() => {});
      throw error;
    });
  }
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'cons-app-1');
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
      db.collection('workerAttendanceTokens').createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection('workerAttendanceTokens').createIndex({ revokedAt: 1, createdAt: -1 }),
      db.collection('attendance').createIndex({ contractorId: 1, projectId: 1, checkInAt: -1 }),
      db.collection('attendanceHistory').createIndex({ attendanceId: 1, createdAt: -1 }),
      db.collection('aiUsage').createIndex({ tenantId: 1, createdAt: -1 }),
      db.collection('aiUsage').createIndex({ userId: 1, createdAt: -1 }),
      db.collection('materials').createIndex({ projectId: 1, date: -1 }),
      db.collection('expenses').createIndex({ projectId: 1, date: -1 }),
      db.collection('reportShares').createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection('reportShares').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection('auditLogs').createIndex({ createdAt: -1 }),
      db.collection('verificationDocuments').createIndex({ userId: 1 }, { unique: true }),
      db.collection('verificationDocuments').createIndex({ documentId: 1 }, { unique: true, sparse: true }),
      db.collection('emailOtps').createIndex({ email: 1, createdAt: -1 }),
      db.collection('emailOtps').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection('passwordResets').createIndex({ email: 1, createdAt: -1 }),
      db.collection('passwordResets').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]).catch(error => {
      indexesPromise = undefined;
      console.warn('Index verification warning:', error.message);
    });
  }
  await indexesPromise;
  return db;
}
