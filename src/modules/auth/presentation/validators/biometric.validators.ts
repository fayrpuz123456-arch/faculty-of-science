/**
 * ================================================================
 * 📌 Validators الخاصة بالمصادقة البيومترية
 * ================================================================
 * Clean Architecture - Presentation Layer
 * هذا الملف يحتوي على جميع validators للـ Biometric
 */

import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

/**
 * التحقق من صحة تسجيل البصمة
 */
export const validateBiometricRegister = [
  body('biometricType')
    .isIn(['fingerprint', 'face_id', 'both'])
    .withMessage('biometricType must be fingerprint, face_id, or both'),

  body('biometricToken')
    .notEmpty()
    .withMessage('biometricToken is required')
    .isLength({ min: 32 })
    .withMessage('biometricToken must be at least 32 characters'),

  body('deviceId')
    .notEmpty()
    .withMessage('deviceId is required'),

  body('deviceName')
    .optional()
    .isString()
    .withMessage('deviceName must be a string')
    .trim(),

  body('platform')
    .optional()
    .isIn(['android', 'ios', 'web'])
    .withMessage('platform must be android, ios, or web'),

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
 * التحقق من صحة تسجيل الدخول بالبصمة
 */
export const validateBiometricLogin = [
  body('userId')
    .notEmpty()
    .withMessage('userId is required'),

  body('biometricToken')
    .notEmpty()
    .withMessage('biometricToken is required')
    .isLength({ min: 32 })
    .withMessage('biometricToken must be at least 32 characters'),

  body('deviceId')
    .optional()
    .isString()
    .withMessage('deviceId must be a string'),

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
 * التحقق من صحة التحقق من البصمة
 */
export const validateBiometricVerify = [
  body('biometricToken')
    .notEmpty()
    .withMessage('biometricToken is required')
    .isLength({ min: 32 })
    .withMessage('biometricToken must be at least 32 characters'),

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
 * التحقق من صحة تعطيل البصمة
 */
export const validateBiometricDisable = [
  body('deviceId')
    .optional()
    .isString()
    .withMessage('deviceId must be a string'),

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