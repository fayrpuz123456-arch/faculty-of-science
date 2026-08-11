/**
 * ================================================================
 * 📌 Middleware التحقق من الصحة
 * ================================================================
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { HttpStatus, ErrorCode } from '../constants';
import { errorResponse } from '../../shared/dto/api-response.dto';

/**
 * التحقق من صحة الطلب
 */
export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(HttpStatus.BAD_REQUEST).json(
      errorResponse(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        'Validation error',
        errors.array()
      )
    );
    return;
  }

  next();
};

/**
 * التحقق من وجود ObjectId صحيح
 */
export const validateObjectId = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const id = req.params[paramName];

    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(
          HttpStatus.BAD_REQUEST,
          ErrorCode.INVALID_INPUT,
          `Invalid ${paramName} format`
        )
      );
      return;
    }

    next();
  };
};