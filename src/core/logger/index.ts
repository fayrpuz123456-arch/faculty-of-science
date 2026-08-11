/**
 * ================================================================
 * 📝 نظام التسجيل (Logger)
 * ================================================================
 * باستخدام Winston مع دعم:
 * - ملفات السجل
 * - Console
 * - مستويات مختلفة
 * - تنسيق JSON
 * - توقيت
 */

import winston from 'winston';
import path from 'path';
import config from '../config';
import { mkdir } from 'fs/promises';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

/**
 * تنسيق السجل للـ Console (ملون)
 */
const consoleFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    const stackStr = stack ? `\n${stack}` : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}${stackStr}`;
  })
);

/**
 * تنسيق السجل للملفات (JSON)
 */
const fileFormat = combine(
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  json()
);

/**
 * إنشاء مجلدات السجل إذا لم تكن موجودة
 */
async function ensureLogDir(): Promise<void> {
  const logDir = config.log.dir;
  try {
    await mkdir(logDir, { recursive: true });
  } catch (error) {
    // المجلد موجود بالفعل
  }
}

// التأكد من وجود مجلد السجل
ensureLogDir();

/**
 * مصفوفة الـ Transports
 */
const transports: winston.transport[] = [];

// Console Transport
transports.push(
  new winston.transports.Console({
    format: consoleFormat,
    level: config.log.level,
  })
);

// File Transports
if (config.nodeEnv === 'production') {
  // Error Log
  transports.push(
    new winston.transports.File({
      filename: path.join(config.log.dir, 'error.log'),
      level: 'error',
      format: fileFormat,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      tailable: true,
    })
  );

  // Combined Log
  transports.push(
    new winston.transports.File({
      filename: path.join(config.log.dir, 'combined.log'),
      format: fileFormat,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      tailable: true,
    })
  );
}

/**
 * إنشاء الـ Logger
 */
export const logger = winston.createLogger({
  level: config.log.level,
  defaultMeta: {
    service: config.app.name,
    environment: config.nodeEnv,
  },
  transports,
  exitOnError: false,
});

/**
 * إنشاء Logger مخصص لوحدة معينة
 */
export function createModuleLogger(module: string): winston.Logger {
  return logger.child({ module });
}

/**
 * تنسيق سجل الأمان (لـ Audit)
 */
export function auditLog(
  userId: string | null,
  action: string,
  resource: string,
  resourceId: string | null = null,
  changes: any = null,
  ip: string | null = null
): void {
  logger.info('🔒 AUDIT', {
    userId,
    action,
    resource,
    resourceId,
    changes,
    ip,
    timestamp: new Date().toISOString(),
  });
}

/**
 * تنسيق سجل الأداء
 */
export function performanceLog(
  operation: string,
  duration: number,
  success: boolean,
  details?: any
): void {
  logger.info('⚡ PERFORMANCE', {
    operation,
    duration,
    success,
    details,
  });
}

/**
 * تنسيق سجل الأمان
 */
export function securityLog(
  event: string,
  userId: string | null,
  details: any,
  ip: string | null = null
): void {
  logger.warn('🔐 SECURITY', {
    event,
    userId,
    details,
    ip,
    timestamp: new Date().toISOString(),
  });
}

/**
 * تنسيق سجل الطلبات (HTTP)
 */
export function requestLog(
  method: string,
  url: string,
  statusCode: number,
  duration: number,
  ip: string,
  userId: string | null = null
): void {
  logger.info('📡 REQUEST', {
    method,
    url,
    statusCode,
    duration: `${duration}ms`,
    ip,
    userId,
  });
}

/**
 * Stream لـ Morgan
 */
export const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

export default logger;