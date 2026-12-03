import mongoose from 'mongoose';

let connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Connects to MongoDB Atlas using MONGODB_URI.
 * Returns null gracefully if MONGODB_URI is not configured yet.
 */
export async function connectMongoAtlas(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || uri.includes('MY_MONGODB_ATLAS_URI')) {
    return null;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME?.trim() || 'nursing_studio',
    });
  }

  try {
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    console.error('[MongoDB Atlas] Connection error:', err);
    return null;
  }
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
