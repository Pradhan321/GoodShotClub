import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { MONGODB_CONFIG } from '../constants/database.constants.js';
import { logger } from '../lib/logger.js';

mongoose.set('bufferCommands', false);

mongoose.connection.on('connected', () => {
  logger.info('MongoDB connection established');
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB connection disconnected');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB connection restored');
});

mongoose.connection.on('error', (error: Error) => {
  logger.error(
    {
      errorName: error.name,
    },
    'MongoDB connection error',
  );
});

export async function connectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: MONGODB_CONFIG.MAX_POOL_SIZE,
    minPoolSize: MONGODB_CONFIG.MIN_POOL_SIZE,

    serverSelectionTimeoutMS: MONGODB_CONFIG.SERVER_SELECTION_TIMEOUT_MS,

    connectTimeoutMS: MONGODB_CONFIG.CONNECT_TIMEOUT_MS,

    socketTimeoutMS: MONGODB_CONFIG.SOCKET_TIMEOUT_MS,

    heartbeatFrequencyMS: MONGODB_CONFIG.HEARTBEAT_FREQUENCY_MS,

    autoIndex: env.NODE_ENV !== 'production',
  });
}

export async function disconnectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();

  logger.info('MongoDB connection closed successfully');
}

export function isMongoDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function isMongoDBReady(): Promise<boolean> {
  if (!isMongoDBConnected() || !mongoose.connection.db) {
    return false;
  }

  try {
    const result = await mongoose.connection.db.admin().command({ hello: 1 }, { timeoutMS: 2_000 });

    return result.isWritablePrimary === true;
  } catch {
    return false;
  }
}
