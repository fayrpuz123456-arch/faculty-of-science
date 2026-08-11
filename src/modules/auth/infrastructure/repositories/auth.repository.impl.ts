/**
 * ================================================================
 * 📌 تنفيذ مستودع المصادقة
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا الملف ينفذ واجهة IAuthRepository باستخدام Mongoose
 */

import { IAuthRepository, IResetTokenData } from '../../domain/repositories/auth.repository';
import {
  IUser,
  ILoginData,
  IRegisterData,
  IUpdateUserData,
} from '../../domain/entities/user.entity';
import { ITokens } from '../../../../shared/interfaces';
import { UserModel, IUserDocument } from '../models/user.model';
import { RefreshTokenModel } from '../models/refresh-token.model';
import { ResetTokenModel } from '../models/reset-token.model'; // ✅ NEW: نموذج Reset Token
import { UserRole, UserStatus } from '../../../../core/constants';
import { hashPassword, generateRandomToken } from '../../../../shared/utils';
import jwt from 'jsonwebtoken';
import config from '../../../../core/config';
import { logger } from '../../../../core/logger';

/**
 * تنفيذ مستودع المصادقة
 */
export class AuthRepositoryImpl implements IAuthRepository {
  /**
   * تسجيل الدخول
   */
  async login(loginData: ILoginData): Promise<{ user: IUser; tokens: ITokens }> {
    const user = await UserModel.findByEmail(loginData.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await user.comparePassword(loginData.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // إنشاء التوكنات
    const tokenOptions: jwt.SignOptions = {
      expiresIn: config.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
    };

    const accessToken = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      config.jwtSecret as jwt.Secret,
      tokenOptions
    );

    const refreshToken = generateRandomToken(64);
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // حفظ Refresh Token
    await RefreshTokenModel.create({
      userId: user._id,
      token: refreshToken,
      expiresAt: refreshTokenExpiry,
    });

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    const userId = user._id.toString();
    const userObj = user.toObject() as IUser;

    return {
      user: {
        ...userObj,
        id: userId,
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: config.jwtAccessExpiresIn,
        tokenType: 'Bearer',
      },
    };
  }

  /**
   * تسجيل الخروج
   */
  async logout(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId },
      { isRevoked: true }
    );
    await UserModel.findByIdAndUpdate(userId, { refreshToken: null });
  }

  /**
   * تجديد التوكن
   */
  async refreshToken(refreshToken: string): Promise<ITokens> {
    const tokenDoc = await RefreshTokenModel.findOne({
      token: refreshToken,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      throw new Error('Invalid or expired refresh token');
    }

    const user = await UserModel.findById(tokenDoc.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // إلغاء الـ Refresh Token القديم
    tokenDoc.isRevoked = true;
    await tokenDoc.save();

    // إنشاء Refresh Token جديد
    const newRefreshToken = generateRandomToken(64);
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await RefreshTokenModel.create({
      userId: user._id,
      token: newRefreshToken,
      expiresAt: refreshTokenExpiry,
    });

    const tokenOptions: jwt.SignOptions = {
      expiresIn: config.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
    };

    const accessToken = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      config.jwtSecret as jwt.Secret,
      tokenOptions
    );

    return {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: config.jwtAccessExpiresIn,
      tokenType: 'Bearer',
    };
  }

  /**
   * الحصول على مستخدم بواسطة البريد الإلكتروني
   */
  async findByEmail(email: string): Promise<IUser | null> {
    const user = await UserModel.findByEmail(email);
    if (!user) return null;
    return this.toDomain(user);
  }

  /**
   * الحصول على مستخدم بواسطة ID
   */
  async findById(id: string): Promise<IUser | null> {
    const user = await UserModel.findById(id);
    if (!user) return null;
    return this.toDomain(user);
  }

  /**
   * إنشاء مستخدم جديد
   */
  async createUser(userData: IRegisterData): Promise<IUser> {
    const user = new UserModel({
      email: userData.email,
      passwordHash: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role || UserRole.STUDENT,
      status: UserStatus.PENDING,
    });

    await user.save();
    return this.toDomain(user);
  }

  /**
   * تحديث مستخدم
   */
  async updateUser(id: string, userData: IUpdateUserData): Promise<IUser> {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (userData.firstName) user.firstName = userData.firstName;
    if (userData.lastName) user.lastName = userData.lastName;
    if (userData.middleName) user.middleName = userData.middleName;
    if (userData.phoneNumber) user.phoneNumber = userData.phoneNumber;
    if (userData.profilePhoto) user.profilePhoto = userData.profilePhoto;
    if (userData.status) user.status = userData.status as UserStatus;

    await user.save();
    return this.toDomain(user);
  }

  /**
   * تحديث كلمة المرور
   */
  async updatePassword(id: string, newPasswordHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      passwordHash: newPasswordHash,
      passwordChanged: true,
      temporaryPassword: null,
      passwordExpiresAt: null,
    });
  }

  /**
   * تعيين كلمة مرور مؤقتة
   */
  async setTemporaryPassword(id: string, tempPasswordHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      temporaryPassword: tempPasswordHash,
      passwordChanged: false,
      passwordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
  }

  /**
   * التحقق من صحة التوكن
   */
  async validateToken(token: string): Promise<{ userId: string; role: string }> {
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as {
        userId: string;
        role: string;
      };
      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * تغيير كلمة المرور (أول تسجيل دخول)
   */
  async forceChangePassword(id: string, newPasswordHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      passwordHash: newPasswordHash,
      passwordChanged: true,
      temporaryPassword: null,
      passwordExpiresAt: null,
    });
  }

  /**
   * تعيين حالة المستخدم
   */
  async setUserStatus(id: string, status: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { status });
  }

  /**
   * تحديث Refresh Token
   */
  async updateRefreshToken(id: string, refreshToken: string | null): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { refreshToken });
  }

  /**
   * تسجيل محاولة فاشلة
   */
  async recordFailedAttempt(id: string): Promise<void> {
    const user = await UserModel.findById(id);
    if (!user) return;

    user.loginAttempts += 1;
    if (user.loginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
    }
    await user.save();
  }

  /**
   * إعادة تعيين محاولات تسجيل الدخول
   */
  async resetLoginAttempts(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      loginAttempts: 0,
      lockUntil: null,
    });
  }

  /**
   * تغيير الباسورد
   */
  async changePassword(
    id: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await user.comparePassword(oldPassword);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    const newHash = await hashPassword(newPassword);
    await this.updatePassword(id, newHash);
  }

  // ================================================================
  // ✅ NEW: Forgot & Reset Password Methods
  // ================================================================

  /**
   * ✅ NEW: حفظ توكن إعادة تعيين كلمة المرور
   */
  async saveResetToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    try {
      // ✅ حذف أي توكنات سابقة لنفس المستخدم
      await ResetTokenModel.deleteMany({ userId });

      // ✅ إنشاء توكن جديد
      await ResetTokenModel.create({
        userId,
        token,
        expiresAt,
      });

      logger.info(`🔐 Reset token saved for user: ${userId}`);
    } catch (error) {
      logger.error('❌ Error saving reset token:', error);
      throw error;
    }
  }

  /**
   * ✅ NEW: البحث عن توكن إعادة تعيين كلمة المرور
   */
  async findResetToken(token: string): Promise<IResetTokenData | null> {
    try {
      const tokenDoc = await ResetTokenModel.findOne({
        token,
        expiresAt: { $gt: new Date() }, // ✅ فقط التوكنات غير المنتهية
      });

      if (!tokenDoc) {
        return null;
      }

      return {
        userId: tokenDoc.userId.toString(),
        token: tokenDoc.token,
        expiresAt: tokenDoc.expiresAt,
      };
    } catch (error) {
      logger.error('❌ Error finding reset token:', error);
      return null;
    }
  }

  /**
   * ✅ NEW: حذف توكن إعادة تعيين كلمة المرور
   */
  async deleteResetToken(token: string): Promise<void> {
    try {
      await ResetTokenModel.deleteOne({ token });
      logger.info(`🗑️ Reset token deleted: ${token.substring(0, 20)}...`);
    } catch (error) {
      logger.error('❌ Error deleting reset token:', error);
      throw error;
    }
  }

  /**
   * ✅ NEW: حذف جميع توكنات إعادة التعيين لمستخدم
   */
  async deleteAllResetTokens(userId: string): Promise<void> {
    try {
      await ResetTokenModel.deleteMany({ userId });
      logger.info(`🗑️ All reset tokens deleted for user: ${userId}`);
    } catch (error) {
      logger.error('❌ Error deleting all reset tokens:', error);
      throw error;
    }
  }

  /**
   * تحويل Mongoose Document إلى Domain Entity
   */
  private toDomain(doc: IUserDocument): IUser {
    const obj = doc.toObject();
    return {
      id: doc._id.toString(),
      email: obj.email,
      passwordHash: obj.passwordHash,
      firstName: obj.firstName,
      lastName: obj.lastName,
      middleName: obj.middleName,
      phoneNumber: obj.phoneNumber,
      profilePhoto: obj.profilePhoto,
      role: obj.role as UserRole,
      status: obj.status as UserStatus,
      emailVerified: obj.emailVerified,
      phoneVerified: obj.phoneVerified,
      lastLogin: obj.lastLogin,
      refreshToken: obj.refreshToken,
      temporaryPassword: obj.temporaryPassword,
      passwordChanged: obj.passwordChanged,
      passwordExpiresAt: obj.passwordExpiresAt,
      loginAttempts: obj.loginAttempts,
      lockUntil: obj.lockUntil,
      createdBy: obj.createdBy?.toString(),
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}