/**
 * ================================================================
 * 📌 Validators الخاصة بالمصادقة
 * ================================================================
 * Clean Architecture - Presentation Layer
 * هذا الملف يحتوي على جميع validators للـ Auth
 */

import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

/**
 * التحقق من صحة طلب تسجيل الدخول
 */
export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .trim(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),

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
 * التحقق من صحة طلب التسجيل (للأدمن)
 */
export const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .trim(),

  body('firstName')
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters')
    .trim(),

  body('lastName')
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters')
    .trim(),

  body('role')
    .optional()
    .isIn(['student', 'professor', 'supervisor', 'admin'])
    .withMessage('Invalid role'),

  body('studentId')
    .optional()
    .isLength({ min: 6, max: 20 })
    .withMessage('Student ID must be between 6 and 20 characters'),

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
 * التحقق من صحة Refresh Token
 */
export const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required'),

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
 * التحقق من صحة تغيير كلمة المرور
 */
export const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),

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
 * التحقق من صحة تغيير حالة المستخدم
 */
export const validateUserStatus = [
  body('status')
    .isIn(['active', 'inactive', 'suspended', 'pending'])
    .withMessage('Invalid status'),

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
 * ✅ NEW: التحقق من صحة طلب نسيت كلمة المرور (Forgot Password)
 */
export const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .trim(),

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
 * ✅ NEW: التحقق من صحة إعادة تعيين كلمة المرور (مع التوكن)
 */
export const validateResetPassword = [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),

  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),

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
 * ⚠️ ملاحظة: validateResetPassword القديم (للأدمن) تم إعادة تسميته إلى validateAdminResetPassword
 * لتجنب التعارض مع الـ validator الجديد
 */
export const validateAdminResetPassword = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .trim(),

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