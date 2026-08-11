/**
 * ================================================================
 * 📌 نموذج المصادقة البيومترية (Biometric Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا النموذج يمثل بيانات البصمة أو Face ID في قاعدة البيانات
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { IBiometric } from '../../domain/entities/biometric.entity';

/**
 * واجهة Biometric Document (مع Mongoose)
 */
export interface IBiometricDocument
  extends Document,
    Omit<IBiometric, 'id' | 'userId'> {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
}

/**
 * واجهة نموذج Biometric (مع دوال ثابتة)
 */
export interface IBiometricModel extends Model<IBiometricDocument> {
  findByUserId(userId: string): Promise<IBiometricDocument | null>;
  findByToken(token: string): Promise<IBiometricDocument | null>;
  deleteByUserId(userId: string): Promise<number>;
}

/**
 * Schema Biometric
 */
const BiometricSchema = new Schema<IBiometricDocument, IBiometricModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    biometricType: {
      type: String,
      enum: ['fingerprint', 'face_id', 'both'],
      required: true,
      default: 'fingerprint',
    },
    biometricToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    deviceId: {
      type: String,
      required: true,
      index: true,
    },
    deviceName: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      enum: ['android', 'ios', 'web'],
      required: true,
      default: 'android',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsedAt: {
      type: Date,
    },
    failedAttempts: {
      type: Number,
      default: 0,
    },
    lockedUntil: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.biometricToken;
        delete ret.__v;
        return ret;
      },
    },
  }
);

/**
 * 🗂️ Indexes
 */
BiometricSchema.index({ userId: 1, isActive: 1 });
BiometricSchema.index({ userId: 1, deviceId: 1 });
BiometricSchema.index({ biometricToken: 1 }, { unique: true });
BiometricSchema.index({ lockedUntil: 1 });

/**
 * 🔍 Find by userId
 */
BiometricSchema.statics.findByUserId = async function (
  userId: string
): Promise<IBiometricDocument | null> {
  return this.findOne({ userId, isActive: true });
};

/**
 * 🔍 Find by token
 */
BiometricSchema.statics.findByToken = async function (
  token: string
): Promise<IBiometricDocument | null> {
  return this.findOne({ biometricToken: token, isActive: true });
};

/**
 * 🗑️ Delete by userId
 */
BiometricSchema.statics.deleteByUserId = async function (
  userId: string
): Promise<number> {
  const result = await this.deleteMany({ userId });
  return result.deletedCount || 0;
};

/**
 * 💾 Create and export the model
 */
export const BiometricModel = mongoose.model<IBiometricDocument, IBiometricModel>(
  'Biometric',
  BiometricSchema
);

export default BiometricModel;