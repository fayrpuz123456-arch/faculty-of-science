/**
 * ================================================================
 * 📌 معالج الأخطاء
 * ================================================================
 */

import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../constants';
import { errorResponse } from '../../shared/dto/api-response.dto';
import { logger } from '../logger';

/**
 * معالج الأخطاء العام
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestId = req.headers['x-request-id'] || 'unknown';

  // تسجيل الخطأ
  logger.error(`❌ ${err.message}`, {
    error: err,
    requestId,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: (req as any).userId,
  });

  // Validation Error
  if (err.name === 'ValidationError') {
    res.status(HttpStatus.BAD_REQUEST).json(
      errorResponse(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        err.message,
        err.errors
      )
    );
    return;
  }

  // Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    res.status(HttpStatus.CONFLICT).json(
      errorResponse(
        HttpStatus.CONFLICT,
        ErrorCode.DB_QUERY_ERROR,
        `Duplicate value for field: ${field}`
      )
    );
    return;
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    res.status(HttpStatus.UNAUTHORIZED).json(
      errorResponse(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.TOKEN_INVALID,
        'Invalid token'
      )
    );
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(HttpStatus.UNAUTHORIZED).json(
      errorResponse(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.TOKEN_EXPIRED,
        'Token expired'
      )
    );
    return;
  }

  // Cast Error (Invalid ID)
  if (err.name === 'CastError') {
    res.status(HttpStatus.BAD_REQUEST).json(
      errorResponse(
        HttpStatus.BAD_REQUEST,
        ErrorCode.INVALID_INPUT,
        'Invalid ID format'
      )
    );
    return;
  }

  // Default Error
  const status = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
  const code = err.code || ErrorCode.INTERNAL_ERROR;
  const message = err.message || 'Internal server error';

  res.status(status).json(
    errorResponse(
      status,
      code,
      message,
      err.details
    )
  );
};

/**
 * 404 Not Found
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(HttpStatus.NOT_FOUND).json(
    errorResponse(
      HttpStatus.NOT_FOUND,
      ErrorCode.USER_NOT_FOUND,
      `Route ${req.method} ${req.url} not found`
    )
  );
};