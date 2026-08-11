/**
 * ================================================================
 * 🗄️ اتصال قاعدة البيانات MongoDB
 * ================================================================
 */

import mongoose from 'mongoose';
import config from '../config';
import { logger } from '../logger';

/**
 * إعدادات الاتصال
 */
const connectionOptions: mongoose.ConnectOptions = {
  autoIndex: true,
  autoCreate: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4,
  maxPoolSize: 10,
  minPoolSize: 2,
};

/**
 * تهيئة الاتصال بقاعدة البيانات
 */
export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(config.mongodbUri, connectionOptions);

    logger.info('✅ MongoDB connected successfully');
    logger.info(`📊 Database: ${mongoose.connection.name}`);
    logger.info(`🔄 Connection state: ${mongoose.connection.readyState}`);

    // مراقبة الأحداث
    mongoose.connection.on('error', (error) => {
      logger.error('❌ MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('✅ MongoDB reconnected');
    });

    // إغلاق الاتصال عند إنهاء التطبيق
    process.on('SIGINT', async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB:', error);
    throw error;
  }
}

/**
 * قطع الاتصال بقاعدة البيانات
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info('👋 MongoDB disconnected');
  } catch (error) {
    logger.error('❌ Error disconnecting from MongoDB:', error);
    throw error;
  }
}

/**
 * التحقق من حالة الاتصال
 */
export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

/**
 * الحصول على كائن الـ Connection
 */
export function getDatabaseConnection(): mongoose.Connection {
  return mongoose.connection;
}

/**
 * الحصول على كائن الـ Client
 */
export function getDatabaseClient(): typeof mongoose {
  return mongoose;
}

/**
 * تشغيل session (للـ Transactions)
 */
export async function runTransaction<T>(
  fn: (session: mongoose.ClientSession) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  let result: T;

  try {
    session.startTransaction();
    result = await fn(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}

export default {
  connect: connectDatabase,
  disconnect: disconnectDatabase,
  isConnected: isDatabaseConnected,
  getConnection: getDatabaseConnection,
  getClient: getDatabaseClient,
  runTransaction,
};