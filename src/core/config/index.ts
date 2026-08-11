/**
 * ================================================================
 * 📌 إعدادات التطبيق المركزية
 * ================================================================
 * جميع الإعدادات من الـ Environment Variables مع Validation
 */

import dotenv from 'dotenv';

// تحميل متغيرات البيئة
dotenv.config();

export interface Config {
  nodeEnv: string;
  port: number;
  mongodbUri: string;
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  bcryptRounds: number;
  smtp: {
    host: string;
    port: number;
    user: string;
    pass: string;
    from: string;
  };
  app: {
    name: string;
    url: string;
    frontendUrl: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
  upload: {
    maxFileSize: number;
    dir: string;
  };
  log: {
    level: string;
    dir: string;
  };
  cors: {
    origin: string[];
  };
}

/**
 * التحقق من وجود المتغيرات المطلوبة
 */
function validateEnv(): void {
  const required = [
    'PORT',
    'MONGODB_URI',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'SMTP_HOST',
    'SMTP_USER',
    'SMTP_PASS',
  ];

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`❌ Missing required environment variable: ${key}`);
    }
  }

  // التحقق من طول الـ JWT Secrets
  if (process.env.JWT_SECRET!.length < 32) {
    throw new Error('❌ JWT_SECRET must be at least 32 characters');
  }

  if (process.env.JWT_REFRESH_SECRET!.length < 32) {
    throw new Error('❌ JWT_REFRESH_SECRET must be at least 32 characters');
  }
}

// تنفيذ التحقق
validateEnv();

/**
 * كائن الإعدادات الرئيسي
 */
export const config: Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_attendance',

  jwtSecret: process.env.JWT_SECRET!,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET!,
  // ✅ تم التعديل: 15m -> 30d
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '30d',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),

  smtp: {
    host: process.env.SMTP_HOST!,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER!,
    pass: process.env.SMTP_PASS!,
    from: process.env.SMTP_FROM || 'noreply@university.edu',
  },

  app: {
    name: process.env.APP_NAME || 'Smart Attendance System',
    url: process.env.APP_URL || 'http://localhost:5000',
    frontendUrl: process.env.APP_FRONTEND_URL || 'http://localhost:3000',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },

  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
    dir: process.env.UPLOAD_DIR || 'uploads',
  },

  log: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || 'logs',
  },

  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim()),
  },
};

export default config;