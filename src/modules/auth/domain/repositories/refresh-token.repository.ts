/**
 * ================================================================
 * 📌 واجهة مستودع Refresh Token
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { IRefreshToken } from '../entities/refresh-token.entity';

export interface IRefreshTokenRepository {
  /**
   * إنشاء Refresh Token جديد
   */
  create(userId: string, token: string, expiresAt: Date): Promise<IRefreshToken>;

  /**
   * الحصول على Refresh Token بواسطة التوكن
   */
  findByToken(token: string): Promise<IRefreshToken | null>;

  /**
   * الحصول على جميع Refresh Tokens لمستخدم
   */
  findByUserId(userId: string): Promise<IRefreshToken[]>;

  /**
   * إلغاء Refresh Token
   */
  revoke(token: string): Promise<void>;

  /**
   * إلغاء جميع Refresh Tokens لمستخدم
   */
  revokeAll(userId: string): Promise<void>;

  /**
   * حذف Refresh Tokens منتهية الصلاحية
   */
  deleteExpired(): Promise<number>;
}