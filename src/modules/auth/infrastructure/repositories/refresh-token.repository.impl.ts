/**
 * ================================================================
 * 📌 تنفيذ مستودع Refresh Token
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا الملف ينفذ واجهة IRefreshTokenRepository باستخدام Mongoose
 */

import { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository';
import { IRefreshToken } from '../../domain/entities/refresh-token.entity';
import { RefreshTokenModel, IRefreshTokenDocument } from '../models/refresh-token.model';

/**
 * تنفيذ مستودع Refresh Token
 */
export class RefreshTokenRepositoryImpl implements IRefreshTokenRepository {
  /**
   * إنشاء Refresh Token جديد
   */
  async create(
    userId: string,
    token: string,
    expiresAt: Date
  ): Promise<IRefreshToken> {
    const doc = await RefreshTokenModel.create({
      userId,
      token,
      expiresAt,
    });
    return this.toDomain(doc);
  }

  /**
   * الحصول على Refresh Token بواسطة التوكن
   */
  async findByToken(token: string): Promise<IRefreshToken | null> {
    const doc = await RefreshTokenModel.findOne({ token });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على جميع Refresh Tokens لمستخدم
   */
  async findByUserId(userId: string): Promise<IRefreshToken[]> {
    const docs = await RefreshTokenModel.find({ userId });
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * إلغاء Refresh Token
   */
  async revoke(token: string): Promise<void> {
    await RefreshTokenModel.findOneAndUpdate(
      { token },
      { isRevoked: true }
    );
  }

  /**
   * إلغاء جميع Refresh Tokens لمستخدم
   */
  async revokeAll(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId },
      { isRevoked: true }
    );
  }

  /**
   * حذف Refresh Tokens منتهية الصلاحية
   */
  async deleteExpired(): Promise<number> {
    const result = await RefreshTokenModel.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    return result.deletedCount || 0;
  }

  /**
   * تحويل Mongoose Document إلى Domain Entity
   */
  private toDomain(doc: IRefreshTokenDocument): IRefreshToken {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId.toString(),
      token: obj.token,
      expiresAt: obj.expiresAt,
      isRevoked: obj.isRevoked,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}