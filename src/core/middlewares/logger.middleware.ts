/**
 * ================================================================
 * 📌 Middleware التسجيل
 * ================================================================
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../logger';

/**
 * تسجيل الطلبات
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const requestId = req.headers['x-request-id'] || 'unknown';

    logger.info('📡 Request', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userId: (req as any).userId,
      requestId,
    });
  });

  next();
};

/**
 * تسجيل الأخطاء
 */
export const errorLogger = (err: any, req: Request, res: Response, next: NextFunction): void => {
  logger.error(`❌ ${err.message}`, {
    error: err,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: (req as any).userId,
  });

  next(err);
};