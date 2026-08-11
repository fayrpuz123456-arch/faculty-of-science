import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

export const validateCourseId = [
  param('courseId').isMongoId().withMessage('Invalid course ID'),
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, 'Validation error', errors.array())
      );
      return;
    }
    next();
  },
];

export const validateCreateCourse = [
  body('code').isLength({ min: 3, max: 10 }).withMessage('Course code must be between 3 and 10 characters'),
  body('name').isLength({ min: 3 }).withMessage('Course name must be at least 3 characters'),
  body('credits').isInt({ min: 1, max: 5 }).withMessage('Credits must be between 1 and 5'),
  body('departmentId').notEmpty().withMessage('Department ID is required'),
  body('departmentName').notEmpty().withMessage('Department name is required'),
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, 'Validation error', errors.array())
      );
      return;
    }
    next();
  },
];

export const validateUpdateCourse = [
  body('credits').optional().isInt({ min: 1, max: 5 }).withMessage('Credits must be between 1 and 5'),
  body('status').optional().isIn(['active', 'inactive', 'archived']).withMessage('Invalid status'),
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, 'Validation error', errors.array())
      );
      return;
    }
    next();
  },
];

// ✅ NEW: Validator لتسجيل المقرر
export const validateRegisterCourse = [
  body('studentId').isMongoId().withMessage('Invalid student ID'),
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, 'Validation error', errors.array())
      );
      return;
    }
    next();
  },
];

// ✅ NEW: Validator لإلغاء تسجيل المقرر
export const validateUnregisterCourse = [
  body('studentId').isMongoId().withMessage('Invalid student ID'),
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(HttpStatus.BAD_REQUEST).json(
        errorResponse(HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, 'Validation error', errors.array())
      );
      return;
    }
    next();
  },
];