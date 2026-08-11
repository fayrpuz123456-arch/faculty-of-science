/**
 * ================================================================
 * 📌 Rate Limiting Middleware
 * ================================================================
 */

import rateLimit from 'express-rate-limit';
import config from '../config';
import { HttpStatus } from '../constants';

/**
 * Rate Limiter عام
 */
export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    status: HttpStatus.TOO_MANY_REQUESTS,
    error: {
      code: 'RATE_LIMIT',
      message: 'Too many requests, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // تخطي بعض المسارات
    return req.path === '/health' || req.path === '/api/health';
  },
});

/**
 * Rate Limiter خاص بالتسجيل (أكثر تسامحاً)
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per 15 minutes
  message: {
    status: HttpStatus.TOO_MANY_REQUESTS,
    error: {
      code: 'RATE_LIMIT_AUTH',
      message: 'Too many authentication attempts, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});