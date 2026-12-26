import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection URI.
 * Throws if connection fails so the server never starts in a broken state.
 */
export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Cleanly closes the active Mongoose connection.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

