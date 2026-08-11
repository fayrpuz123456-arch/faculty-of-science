/**
 * ================================================================
 * 📌 Validators الخاصة بالمستخدمين
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

/**
 * التحقق من صحة ID المستخدم
 */
export const validateUserId = [
  param('userId')
    .isMongoId()
    .withMessage('Invalid user ID format'),

  (req: Request, res: Response, next: NextFunction): void => {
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
  },
];

/**
 * التحقق من صحة تحديث المستخدم
 */
export const validateUpdateUser = [
  body('firstName')
    .optional()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters')
    .trim(),

  body('lastName')
    .optional()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters')
    .trim(),

  body('middleName')
    .optional()
    .trim(),

  body('phoneNumber')
    .optional()
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage('Invalid phone number format'),

  body('profilePhoto')
    .optional()
    .isURL()
    .withMessage('Invalid profile photo URL'),

  (req: Request, res: Response, next: NextFunction): void => {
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
  },
];