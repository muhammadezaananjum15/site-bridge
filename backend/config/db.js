/**
 * Backend Database Configuration
 * Manages Mongoose connection to MongoDB with retry logic and DNS configuration.
 */

import mongoose from 'mongoose';

export function resolveMongoUri(rawUri) {
  return rawUri?.trim() || undefined;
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
