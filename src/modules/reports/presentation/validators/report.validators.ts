import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

export const validateReportId = [
  param('reportId').isMongoId().withMessage('Invalid report ID'),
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

export const validateGenerateReport = [
  body('type').isIn(['attendance', 'absence', 'course', 'professor', 'student', 'daily', 'weekly', 'monthly', 'semester']).withMessage('Invalid report type'),
  body('title').notEmpty().withMessage('Title is required'),
  body('format').optional().isIn(['pdf', 'excel', 'csv', 'json']).withMessage('Invalid format'),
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