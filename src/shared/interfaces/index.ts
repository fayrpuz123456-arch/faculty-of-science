/**
 * ================================================================
 * 📌 واجهات مشتركة
 * ================================================================
 */

import { Request } from 'express';
import { Types } from 'mongoose';
import { UserRole, UserStatus } from '../../core/constants';

/**
 * واجهة المستخدم المصادق (في الـ Request)
 */
export interface AuthenticatedRequest extends Request {
  user: IAuthUser;
  userId: string;
  role: UserRole;
}

/**
 * واجهة بيانات المستخدم في الـ JWT
 */
export interface IAuthUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  firstName: string;
  lastName: string;
}

/**
 * واجهة بيانات الـ Token
 */
export interface ITokenPayload {
  userId: string;
  email?: string;
  role?: UserRole;
}

/**
 * واجهة Tokens
 */
export interface ITokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  tokenType: string;
}

/**
 * واجهة الـ Audit Log
 */
export interface IAuditLog {
  userId: string | null;
  action: string;
  resource: string;
  resourceId?: string;
  changes?: any;
  ip?: string;
  userAgent?: string;
  timestamp: Date;
}

/**
 * واجهة الـ Base Entity
 */
export interface IBaseEntity {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
}

/**
 * واجهة الـ Soft Delete
 */
export interface ISoftDelete {
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
}

/**
 * واجهة الـ Audit Fields
 */
export interface IAuditFields {
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}