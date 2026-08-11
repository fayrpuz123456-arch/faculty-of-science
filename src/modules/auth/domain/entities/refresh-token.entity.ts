/**
 * ================================================================
 * 📌 كيان Refresh Token
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { Types } from 'mongoose';

export interface IRefreshToken {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class RefreshTokenEntity implements IRefreshToken {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IRefreshToken>) {
    this.id = data.id || new Types.ObjectId().toString();
    this.userId = data.userId || '';
    this.token = data.token || '';
    this.expiresAt = data.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    this.isRevoked = data.isRevoked || false;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * التحقق من صلاحية الـ Token
   */
  get isValid(): boolean {
    return !this.isRevoked && new Date() < this.expiresAt;
  }

  /**
   * إلغاء الـ Token
   */
  revoke(): void {
    this.isRevoked = true;
    this.updatedAt = new Date();
  }

  /**
   * تحديث تاريخ الانتهاء
   */
  extendExpiry(days: number = 7): void {
    this.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    this.updatedAt = new Date();
  }
}