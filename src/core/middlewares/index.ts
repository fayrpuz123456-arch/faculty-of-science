/**
 * ================================================================
 * 📌 Middlewares العامة
 * ================================================================
 */

import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import config from '../config';
import { logger, morganStream } from '../logger';
import { HttpStatus, ErrorCode } from '../constants';

/**
 * Helmet Security Middleware
 */
export const securityMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

/**
 * CORS Middleware
 */
export const corsMiddleware = cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Pagination'],
  credentials: true,
  maxAge: 86400, // 24 hours
});

/**
 * Compression Middleware
 */
export const compressionMiddleware = compression({
  level: 6,
  threshold: 1024, // 1KB
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
});

/**
 * Rate Limiting Middleware
 */
export const rateLimitMiddleware = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    status: HttpStatus.TOO_MANY_REQUESTS,
    error: {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      message: 'Too many requests, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // تخطي الـ Rate Limiting لبعض المسارات
    return req.path === '/health' || req.path === '/metrics';
  },
});

/**
 * Logging Middleware (Morgan)
 */
export const loggingMiddleware = morgan('combined', {
  stream: morganStream,
});

/**
 * JSON Parser Middleware
 */
export const jsonMiddleware = express.json({
  limit: '10mb',
});

/**
 * URL Encoded Parser Middleware
 */
export const urlencodedMiddleware = express.urlencoded({
  extended: true,
  limit: '10mb',
});

/**
 * Request ID Middleware
 */
export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const requestId = req.headers['x-request-id'] as string ||
    `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-ID', requestId);

  next();
};

/**
 * Response Time Middleware
 */
export const responseTimeMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;

    // تسجيل وقت الاستجابة إذا كانت أكثر من 500ms
    if (duration > 500) {
      logger.warn(`⚠️ Slow response: ${req.method} ${req.url} - ${duration}ms`);
    }
  });

  next();
};

/**
 * معالج الأخطاء العام
 */
export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  const requestId = req.headers['x-request-id'] || 'unknown';

  // تسجيل الخطأ
  logger.error(`❌ ${error.message}`, {
    error,
    requestId,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: (req as any).userId,
  });

  // تحديد نوع الخطأ
  if (error.name === 'ValidationError') {
    return res.status(HttpStatus.BAD_REQUEST).json({
      status: HttpStatus.BAD_REQUEST,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: error.message,
        details: error.errors,
      },
      requestId,
    });
  }

  if (error.name === 'MongoError' && error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    return res.status(HttpStatus.CONFLICT).json({
      status: HttpStatus.CONFLICT,
      error: {
        code: ErrorCode.DB_QUERY_ERROR,
        message: `Duplicate value for field: ${field}`,
      },
      requestId,
    });
  }

  if (error.name === 'JsonWebTokenError') {
    return res.status(HttpStatus.UNAUTHORIZED).json({
      status: HttpStatus.UNAUTHORIZED,
      error: {
        code: ErrorCode.TOKEN_INVALID,
        message: 'Invalid token',
      },
      requestId,
    });
  }

  if (error.name === 'TokenExpiredError') {
    return res.status(HttpStatus.UNAUTHORIZED).json({
      status: HttpStatus.UNAUTHORIZED,
      error: {
        code: ErrorCode.TOKEN_EXPIRED,
        message: 'Token expired',
      },
      requestId,
    });
  }

  if (error.name === 'CastError') {
    return res.status(HttpStatus.BAD_REQUEST).json({
      status: HttpStatus.BAD_REQUEST,
      error: {
        code: ErrorCode.INVALID_INPUT,
        message: 'Invalid ID format',
      },
      requestId,
    });
  }

  // خطأ عام
  const status = error.status || HttpStatus.INTERNAL_SERVER_ERROR;
  const code = error.code || ErrorCode.INTERNAL_ERROR;
  const message = error.message || 'Internal server error';

  return res.status(status).json({
    status,
    error: {
      code,
      message,
    },
    requestId,
  });
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (req: Request, res: Response): Response => {
  return res.status(HttpStatus.NOT_FOUND).json({
    status: HttpStatus.NOT_FOUND,
    error: {
      code: ErrorCode.USER_NOT_FOUND,
      message: `Route ${req.method} ${req.url} not found`,
    },
  });
};

/**
 * تجميع كل الـ Middlewares
 */
export const middlewares = {
  security: securityMiddleware,
  cors: corsMiddleware,
  compression: compressionMiddleware,
  rateLimit: rateLimitMiddleware,
  logging: loggingMiddleware,
  json: jsonMiddleware,
  urlencoded: urlencodedMiddleware,
  requestId: requestIdMiddleware,
  responseTime: responseTimeMiddleware,
  errorHandler,
  notFound: notFoundHandler,
};

export default middlewares;