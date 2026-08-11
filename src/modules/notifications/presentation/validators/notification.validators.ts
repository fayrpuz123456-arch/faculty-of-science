import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

export const validateNotificationId = [
  param('notificationId').isMongoId().withMessage('Invalid notification ID'),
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

export const validateUserId = [
  param('userId').isMongoId().withMessage('Invalid user ID'),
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

export const validateCreateNotification = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('type').isIn(['system', 'attendance', 'account', 'report', 'reminder']).withMessage('Invalid notification type'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('title').notEmpty().withMessage('Title is required'),
  body('message').notEmpty().withMessage('Message is required'),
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

export const validateUpdateNotification = [
  body('type').optional().isIn(['system', 'attendance', 'account', 'report', 'reminder']).withMessage('Invalid notification type'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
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