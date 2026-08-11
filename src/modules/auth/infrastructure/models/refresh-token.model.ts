/**
 * ================================================================
 * 📌 نموذج Refresh Token
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا النموذج يمثل Refresh Token في قاعدة البيانات
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { IRefreshToken } from '../../domain/entities/refresh-token.entity';

/**
 * واجهة Refresh Token (مع Mongoose Document)
 */
export interface IRefreshTokenDocument
  extends Document,
    Omit<IRefreshToken, 'id'> {
  _id: mongoose.Types.ObjectId;
}

/**
 * واجهة نموذج Refresh Token
 */
export interface IRefreshTokenModel extends Model<IRefreshTokenDocument> {
  findByToken(token: string): Promise<IRefreshTokenDocument | null>;
  deleteExpired(): Promise<number>;
}

/**
 * Schema Refresh Token
 */
const RefreshTokenSchema = new Schema<
  IRefreshTokenDocument,
  IRefreshTokenModel
>(
  {
    userId: {
      // ملاحظة: عملنا cast بـ "as any" هنا لأن IRefreshToken entity
      // معرّف فيها userId كـ string، بينما Mongoose محتاج ObjectId فعليًا.
      // الحل الأنضف على المدى الطويل: تغيّر نوع userId في
      // refresh-token.entity.ts يبقى mongoose.Types.ObjectId | string
      type: Schema.Types.ObjectId as any,
      ref: 'User',
      required: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    isRevoked: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

/**
 * 🗂️ Indexes
 */
RefreshTokenSchema.index({ token: 1 }, { unique: true });
RefreshTokenSchema.index({ userId: 1, isRevoked: 1 });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

/**
 * 🔍 Find by token
 */
RefreshTokenSchema.statics.findByToken = async function (
  token: string
): Promise<IRefreshTokenDocument | null> {
  return this.findOne({ token });
};

/**
 * 🗑️ Delete expired tokens
 */
RefreshTokenSchema.statics.deleteExpired = async function (): Promise<number> {
  const result = await this.deleteMany({
    expiresAt: { $lt: new Date() },
  });
  return result.deletedCount || 0;
};

/**
 * 💾 Create and export the model
 */
export const RefreshTokenModel = mongoose.model<
  IRefreshTokenDocument,
  IRefreshTokenModel
>('RefreshToken', RefreshTokenSchema);

export default RefreshTokenModel;