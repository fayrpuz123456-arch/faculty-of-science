/**
 * ================================================================
 * 📌 نموذج المستخدم (User Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا النموذج يمثل المستخدم في قاعدة البيانات
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { UserRole, UserStatus } from '../../../../core/constants';
import { IUser } from '../../domain/entities/user.entity';
import { comparePassword, hashPassword } from '../../../../shared/utils';

/**
 * واجهة المستخدم (مع Mongoose Document)
 */
export interface IUserDocument extends Document, Omit<IUser, 'id'> {
  _id: mongoose.Types.ObjectId;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

/**
 * واجهة نموذج المستخدم (مع دوال ثابتة)
 * ملاحظة: تم تسمية الدوال الثابتة بأسماء مختلفة عن دوال Mongoose
 * الأصلية (findOne/findById) لتجنب تعارض الـ types بينهم.
 */
export interface IUserModel extends Model<IUserDocument> {
  findByEmail(email: string): Promise<IUserDocument | null>;
  findUserById(id: string): Promise<IUserDocument | null>;
}

/**
 * Schema المستخدم
 */
const UserSchema = new Schema<IUserDocument, IUserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    middleName: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    profilePhoto: {
      type: String,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.PENDING,
      index: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    temporaryPassword: {
      type: String,
      select: false,
    },
    passwordChanged: {
      type: Boolean,
      default: false,
    },
    passwordExpiresAt: {
      type: Date,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.passwordHash;
        delete ret.refreshToken;
        delete ret.temporaryPassword;
        delete ret.__v;
        return ret;
      },
    },
  }
);

/**
 * 🗂️ Indexes
 */
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ createdBy: 1 });
UserSchema.index({ status: 1, createdAt: -1 });

/**
 * 🔐 Hash password before save
 */
UserSchema.pre<IUserDocument>('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await hashPassword(this.passwordHash as string);
  this.set('updatedAt', new Date());
  next();
});

/**
 * 🔐 Hash temporary password before save
 */
UserSchema.pre<IUserDocument>('save', async function (next) {
  if (!this.isModified('temporaryPassword')) return next();
  if (this.temporaryPassword) {
    this.temporaryPassword = await hashPassword(this.temporaryPassword);
  }
  next();
});

/**
 * ✅ Compare password method
 */
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return comparePassword(candidatePassword, this.passwordHash as string);
};

/**
 * 📧 Find by email (static method)
 */
UserSchema.statics.findByEmail = async function (
  email: string
): Promise<IUserDocument | null> {
  return this.findOne({ email }).select('+refreshToken +temporaryPassword');
};

/**
 * 🆔 Find by ID (static method)
 * (اسمها findUserById عشان متعارضش مع findById الأصلية بتاعة Mongoose)
 */
UserSchema.statics.findUserById = async function (
  id: string
): Promise<IUserDocument | null> {
  return this.findOne({ _id: id }).select('+refreshToken +temporaryPassword');
};

/**
 * 💾 Create and export the model
 */
export const UserModel = mongoose.model<IUserDocument, IUserModel>(
  'User',
  UserSchema
);

export default UserModel;