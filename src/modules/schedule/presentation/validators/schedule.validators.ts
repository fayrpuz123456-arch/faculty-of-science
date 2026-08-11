import { body, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { errorResponse } from '../../../../shared/dto/api-response.dto';

export const validateScheduleId = [
  param('scheduleId').isMongoId().withMessage('Invalid schedule ID'),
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

export const validateCreateSchedule = [
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('courseCode').notEmpty().withMessage('Course code is required'),
  body('courseName').notEmpty().withMessage('Course name is required'),
  body('professorId').notEmpty().withMessage('Professor ID is required'),
  body('professorName').notEmpty().withMessage('Professor name is required'),
  body('classroomId').notEmpty().withMessage('Classroom ID is required'),
  body('classroomName').notEmpty().withMessage('Classroom name is required'),
  body('dayOfWeek').isInt({ min: 0, max: 6 }).withMessage('Day of week must be between 0 and 6'),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format (HH:MM)'),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format (HH:MM)'),
  body('semester').notEmpty().withMessage('Semester is required'),
  body('year').isInt({ min: 2000, max: 2100 }).withMessage('Invalid year'),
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

export const validateUpdateSchedule = [
  body('dayOfWeek').optional().isInt({ min: 0, max: 6 }).withMessage('Day of week must be between 0 and 6'),
  body('status').optional().isIn(['scheduled', 'ongoing', 'completed', 'cancelled']).withMessage('Invalid status'),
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