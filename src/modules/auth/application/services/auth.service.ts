/**
 * ================================================================
 * 📌 خدمة المصادقة (Auth Service)
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IAuthRepository } from '../../domain/repositories/auth.repository';
import { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository';
import { UserEntity } from '../../domain/entities/user.entity';
import { ITokens, ITokenPayload } from '../../../../shared/interfaces';
import {
  generateRandomPassword,
  hashPassword,
  comparePassword,
  generateRandomToken,
} from '../../../../shared/utils';
import { logger } from '../../../../core/logger';
import { UserRole, UserStatus } from '../../../../core/constants';
import { emailService } from '../../../../infrastructure/email';
import config from '../../../../core/config';
import jwt from 'jsonwebtoken';

/**
 * واجهة بيانات تسجيل الدخول
 */
export interface LoginDto {
  email: string;
  password: string;
}

/**
 * واجهة بيانات إنشاء مستخدم (للأدمن)
 */
export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
  studentId?: string;
  programId?: string;
  departmentId?: string;
}

/**
 * واجهة تغيير كلمة المرور
 */
export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

/**
 * خدمة المصادقة
 */
export class AuthService {
  constructor(
    private authRepository: IAuthRepository,
    private refreshTokenRepository: IRefreshTokenRepository
  ) {}

  /**
   * تسجيل الدخول
   */
  async login(email: string, password: string): Promise<{ user: UserEntity; tokens: ITokens }> {
    try {
      // البحث عن المستخدم
      const user = await this.authRepository.findByEmail(email);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // التحقق من حالة المستخدم
      if (user.status === UserStatus.SUSPENDED) {
        throw new Error('Account is suspended');
      }

      if (user.status === UserStatus.INACTIVE) {
        throw new Error('Account is inactive');
      }

      // التحقق من القفل
      if (user.lockUntil && new Date() < user.lockUntil) {
        const remainingMinutes = Math.ceil(
          (user.lockUntil.getTime() - Date.now()) / 60000
        );
        throw new Error(`Account is locked. Try again in ${remainingMinutes} minutes`);
      }

      // التحقق من كلمة المرور
      const isPasswordValid = await comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        // تسجيل محاولة فاشلة
        await this.authRepository.recordFailedAttempt(user.id);
        throw new Error('Invalid credentials');
      }

      // إعادة تعيين محاولات تسجيل الدخول
      await this.authRepository.resetLoginAttempts(user.id);

      // إنشاء Refresh Token
      const refreshToken = generateRandomToken(64);
      const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      // حفظ Refresh Token في قاعدة البيانات
      await this.refreshTokenRepository.create(user.id, refreshToken, refreshTokenExpiry);
      await this.authRepository.updateRefreshToken(user.id, refreshToken);

      // تحديث آخر تسجيل دخول
      user.lastLogin = new Date();
      await this.authRepository.updateUser(user.id, { ...user });

      // إنشاء Access Token
      const accessToken = this.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      // إنشاء كيان المستخدم
      const userEntity = new UserEntity(user);

      logger.info(`✅ User logged in: ${user.email} (${user.role})`);

      return {
        user: userEntity,
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: config.jwtAccessExpiresIn,
          tokenType: 'Bearer',
        },
      };
    } catch (error) {
      logger.error('❌ Login error:', error);
      throw error;
    }
  }

  /**
   * تسجيل الخروج
   */
  async logout(userId: string): Promise<void> {
    try {
      // إلغاء جميع Refresh Tokens
      await this.refreshTokenRepository.revokeAll(userId);
      await this.authRepository.updateRefreshToken(userId, null);

      logger.info(`🔓 User logged out: ${userId}`);
    } catch (error) {
      logger.error('❌ Logout error:', error);
      throw error;
    }
  }

  /**
   * تجديد التوكن
   */
  async refreshToken(refreshToken: string): Promise<ITokens> {
    try {
      // التحقق من الـ Refresh Token
      const tokenEntity = await this.refreshTokenRepository.findByToken(refreshToken);

      // التحقق من صحة الـ Token (isValid محسوب في الكيان)
      if (!tokenEntity) {
        throw new Error('Invalid refresh token');
      }

      // التحقق من عدم الإلغاء وانتهاء الصلاحية
      if (tokenEntity.isRevoked || new Date() > tokenEntity.expiresAt) {
        throw new Error('Invalid or expired refresh token');
      }

      // الحصول على المستخدم
      const user = await this.authRepository.findById(tokenEntity.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // إلغاء الـ Refresh Token القديم
      await this.refreshTokenRepository.revoke(refreshToken);

      // إنشاء Refresh Token جديد
      const newRefreshToken = generateRandomToken(64);
      const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await this.refreshTokenRepository.create(user.id, newRefreshToken, refreshTokenExpiry);
      await this.authRepository.updateRefreshToken(user.id, newRefreshToken);

      // إنشاء Access Token جديد
      const accessToken = this.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      logger.info(`🔄 Token refreshed for user: ${user.email}`);

      return {
        accessToken,
        refreshToken: newRefreshToken,
        expiresIn: config.jwtAccessExpiresIn,
        tokenType: 'Bearer',
      };
    } catch (error) {
      logger.error('❌ Refresh token error:', error);
      throw error;
    }
  }

  /**
   * إنشاء مستخدم جديد (للأدمن فقط)
   */
  async createUser(data: CreateUserDto): Promise<UserEntity> {
    try {
      // التحقق من وجود المستخدم
      const existingUser = await this.authRepository.findByEmail(data.email);
      if (existingUser) {
        throw new Error('User already exists');
      }

      // توليد كلمة مرور مؤقتة
      const temporaryPassword = generateRandomPassword(12, true);
      const hashedPassword = await hashPassword(temporaryPassword);

      // إنشاء المستخدم
      const newUser = await this.authRepository.createUser({
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role || UserRole.STUDENT,
      });

      // تعيين كلمة المرور المؤقتة
      await this.authRepository.setTemporaryPassword(newUser.id, hashedPassword);

      // إرسال إيميل الاعتماديات
      await emailService.sendCredentialsEmail({
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        temporaryPassword,
        studentId: data.studentId,
        role: data.role || 'Student',
      });

      const userEntity = new UserEntity(newUser);

      logger.info(`✅ User created: ${data.email} (${data.role})`);

      return userEntity;
    } catch (error) {
      logger.error('❌ Create user error:', error);
      throw error;
    }
  }

  /**
   * تغيير كلمة المرور
   */
  async changePassword(userId: string, data: ChangePasswordDto): Promise<void> {
    try {
      const user = await this.authRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // التحقق من كلمة المرور الحالية
      const isPasswordValid = await comparePassword(data.currentPassword, user.passwordHash);
      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // تغيير كلمة المرور
      const newPasswordHash = await hashPassword(data.newPassword);
      await this.authRepository.updatePassword(userId, newPasswordHash);

      // إلغاء جميع Refresh Tokens (تسجيل الخروج من جميع الأجهزة)
      await this.refreshTokenRepository.revokeAll(userId);

      logger.info(`🔑 Password changed for user: ${user.email}`);

      // إرسال إيميل تأكيد
      await emailService.sendWelcomeEmail({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    } catch (error) {
      logger.error('❌ Change password error:', error);
      throw error;
    }
  }

  /**
   * ✅ NEW: طلب استعادة كلمة المرور (Forgot Password)
   * يرسل رابط إعادة تعيين كلمة المرور إلى البريد الإلكتروني للمستخدم
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      // البحث عن المستخدم
      const user = await this.authRepository.findByEmail(email);

      // ✅ حتى لو مش موجود، نرجع نجاح عشان نمنع هجمات Enumeration
      if (!user) {
        logger.info(`📧 Password reset requested for non-existent email: ${email}`);
        return;
      }

      // ✅ توليد توكن إعادة التعيين
      const resetToken = generateRandomToken(64);
      const resetTokenExpiry = new Date(Date.now() + 3600000); // ساعة واحدة

      // ✅ حفظ التوكن في قاعدة البيانات
      await this.authRepository.saveResetToken(user.id, resetToken, resetTokenExpiry);

      // ✅ إرسال إيميل إعادة التعيين
      await emailService.sendPasswordResetEmail({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        resetToken: resetToken,
        appLink: config.app.frontendUrl,
      });

      logger.info(`📧 Password reset email sent to: ${email}`);
    } catch (error) {
      logger.error('❌ Forgot password error:', error);
      throw error;
    }
  }

  /**
   * ✅ NEW: إعادة تعيين كلمة المرور (Reset Password)
   * يستخدم التوكن لإعادة تعيين كلمة المرور
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // ✅ التحقق من التوكن
      const resetData = await this.authRepository.findResetToken(token);
      if (!resetData) {
        throw new Error('Invalid or expired reset token');
      }

      // ✅ التحقق من صلاحية التوكن
      if (new Date() > resetData.expiresAt) {
        throw new Error('Reset token has expired');
      }

      // ✅ تحديث كلمة المرور
      const newPasswordHash = await hashPassword(newPassword);
      await this.authRepository.updatePassword(resetData.userId, newPasswordHash);

      // ✅ حذف التوكن بعد الاستخدام
      await this.authRepository.deleteResetToken(token);

      // ✅ إلغاء جميع Refresh Tokens (تسجيل الخروج من جميع الأجهزة)
      await this.refreshTokenRepository.revokeAll(resetData.userId);

      // ✅ الحصول على بيانات المستخدم لإرسال إيميل التأكيد
      const user = await this.authRepository.findById(resetData.userId);
      if (user) {
        // إرسال إيميل تأكيد تغيير كلمة المرور
        await emailService.sendPasswordChangeConfirmationEmail({
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        });
      }

      logger.info(`🔑 Password reset successfully for user: ${resetData.userId}`);
    } catch (error) {
      logger.error('❌ Reset password error:', error);
      throw error;
    }
  }

  /**
   * إعادة تعيين كلمة المرور (للأدمن)
   */
  async resetPasswordByAdmin(userId: string): Promise<string> {
    try {
      const user = await this.authRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // توليد كلمة مرور مؤقتة جديدة
      const temporaryPassword = generateRandomPassword(12, true);
      const hashedPassword = await hashPassword(temporaryPassword);

      // تعيين كلمة المرور المؤقتة
      await this.authRepository.setTemporaryPassword(userId, hashedPassword);
      await this.authRepository.updatePassword(userId, hashedPassword);

      // إلغاء جميع Refresh Tokens
      await this.refreshTokenRepository.revokeAll(userId);

      // إرسال إيميل الاعتماديات الجديدة
      await emailService.sendCredentialsEmail({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        temporaryPassword,
        studentId: user.id,
        role: user.role,
      });

      logger.info(`🔄 Password reset by admin for user: ${user.email}`);

      return temporaryPassword;
    } catch (error) {
      logger.error('❌ Admin reset password error:', error);
      throw error;
    }
  }

  /**
   * التحقق من صلاحية التوكن
   */
  verifyToken(token: string): ITokenPayload {
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as ITokenPayload;
      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * توليد Access Token
   */
  private generateAccessToken(payload: ITokenPayload): string {
    const options: jwt.SignOptions = {
      expiresIn: config.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
    };

    return jwt.sign(
      {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      },
      config.jwtSecret as jwt.Secret,
      options
    );
  }

  /**
   * الحصول على المستخدم الحالي
   */
  async getCurrentUser(userId: string): Promise<UserEntity> {
    try {
      const user = await this.authRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return new UserEntity(user);
    } catch (error) {
      logger.error('❌ Get current user error:', error);
      throw error;
    }
  }

  /**
   * تغيير حالة المستخدم
   */
  async changeUserStatus(userId: string, status: UserStatus): Promise<UserEntity> {
    try {
      const user = await this.authRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await this.authRepository.setUserStatus(userId, status);

      // إذا تم تعليق المستخدم، إلغاء جميع Refresh Tokens
      if (status === UserStatus.SUSPENDED) {
        await this.refreshTokenRepository.revokeAll(userId);
      }

      const updatedUser = await this.authRepository.findById(userId);
      logger.info(`📌 User status changed: ${user.email} -> ${status}`);

      return new UserEntity(updatedUser!);
    } catch (error) {
      logger.error('❌ Change user status error:', error);
      throw error;
    }
  }
}