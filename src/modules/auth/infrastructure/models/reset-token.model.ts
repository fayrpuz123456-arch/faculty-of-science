/**
 * ================================================================
 * 📌 نموذج Reset Token
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا الملف يحتوي على نموذج توكن إعادة تعيين كلمة المرور
 */

import mongoose, { Schema, Document } from 'mongoose';

/**
 * واجهة Reset Token Document
 */
export interface IResetTokenDocument extends Document {
  userId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Schema Reset Token
 */
const ResetTokenSchema = new Schema<IResetTokenDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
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
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false, // ✅ لا نحتاج updatedAt
    },
  }
);

/**
 * ✅ Middleware: حذف التوكنات المنتهية تلقائياً
 * يتم تشغيله قبل كل عملية find
 */
ResetTokenSchema.pre('find', function () {
  this.where({ expiresAt: { $gt: new Date() } });
});

ResetTokenSchema.pre('findOne', function () {
  this.where({ expiresAt: { $gt: new Date() } });
});

/**
 * ✅ طريقة للتحقق من صلاحية التوكن
 */
ResetTokenSchema.methods.isValid = function (): boolean {
  return new Date() < this.expiresAt;
};

/**
 * ✅ إنشاء الـ Model
 */
export const ResetTokenModel = mongoose.model<IResetTokenDocument>(
  'ResetToken',
  ResetTokenSchema
);

export default ResetTokenModel;