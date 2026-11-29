/**
 * Backend Database Configuration
 * Manages Mongoose connection to MongoDB with retry logic and DNS configuration.
 */

import mongoose from 'mongoose';
import dns from 'node:dns';

// Fallback public DNS for reliable SRV resolution on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in restricted environments
}

export function resolveMongoUri(rawUri) {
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

let isConnected = false;

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const targetUri = resolveMongoUri(uri || process.env.MONGODB_URI);
  if (!targetUri) {
    throw new Error('MONGODB_URI is not configured in the environment.');
  }

  try {
    const conn = await mongoose.connect(targetUri, {
      dbName: process.env.MONGODB_DB || 'cons-app-1',
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 45000,
      maxPoolSize: 25,
      minPoolSize: 2,
    });
    isConnected = true;
    return conn.connection;
  } catch (err) {
    isConnected = false;
    throw err;
  }
}

export default connectDB;
