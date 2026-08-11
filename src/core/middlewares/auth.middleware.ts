/**
 * ================================================================
 * 📌 Middleware المصادقة
 * ================================================================
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { HttpStatus, ErrorCode, UserRole, UserStatus } from '../constants';
import { errorResponse } from '../../shared/dto/api-response.dto';
import { logger } from '../logger';
import { IAuthUser } from '../../shared/interfaces';

/**
 * واجهة الـ Request مع بيانات المستخدم
 */
export interface AuthRequest extends Request {
  userId: string;
  user: IAuthUser;
  role: UserRole;
}

/**
 * التحقق من التوكن
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(HttpStatus.UNAUTHORIZED).json(
        errorResponse(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.TOKEN_MISSING,
          'No token provided'
        )
      );
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwtSecret) as {
      userId: string;
      email: string;
      role: string;
    };

    (req as AuthRequest).userId = decoded.userId;
    (req as AuthRequest).user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role as UserRole,
      status: UserStatus.ACTIVE,
      firstName: '',
      lastName: '',
    };
    (req as AuthRequest).role = decoded.role as UserRole;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(HttpStatus.UNAUTHORIZED).json(
        errorResponse(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.TOKEN_EXPIRED,
          'Token expired'
        )
      );
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(HttpStatus.UNAUTHORIZED).json(
        errorResponse(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.TOKEN_INVALID,
          'Invalid token'
        )
      );
      return;
    }

    logger.error('❌ Auth middleware error:', error);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(
      errorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        ErrorCode.INTERNAL_ERROR,
        'Authentication error'
      )
    );
  }
};

/**
 * التحقق من الصلاحيات (RBAC)
 */
export const checkRole = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthRequest;
    const userRole = authReq.role;

    if (!userRole || !roles.includes(userRole)) {
      res.status(HttpStatus.FORBIDDEN).json(
        errorResponse(
          HttpStatus.FORBIDDEN,
          ErrorCode.INSUFFICIENT_PERMISSIONS,
          'Insufficient permissions'
        )
      );
      return;
    }

    next();
  };
};

/**
 * التحقق من أن المستخدم هو نفسه
 */
export const checkOwnership = (getUserId: (req: Request) => string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthRequest;
    const requestedUserId = getUserId(req);

    if (authReq.role === UserRole.ADMIN || authReq.role === UserRole.SUPER_ADMIN) {
      next();
      return;
    }

    if (authReq.userId !== requestedUserId) {
      res.status(HttpStatus.FORBIDDEN).json(
        errorResponse(
          HttpStatus.FORBIDDEN,
          ErrorCode.INSUFFICIENT_PERMISSIONS,
          'You can only access your own resources'
        )
      );
      return;
    }

    next();
  };
};

/**
 * التحقق من أن المستخدم نشط
 */
export const checkActive = async (
  _req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  // TODO: Implement
  next();
};

export default {
  authMiddleware,
  checkRole,
  checkOwnership,
  checkActive,
};