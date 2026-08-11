/**
 * ================================================================
 * 📌 خدمة المصادقة البيومترية (Biometric Service)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذه الخدمة تحتوي على منطق الأعمال الخاص بالمصادقة البيومترية
 */

import { IBiometricRepository } from '../../domain/repositories/biometric.repository';
import { IUserRepository } from '../../../users/domain/repositories/user.repository';
import { BiometricEntity, IRegisterBiometricInput, ILoginWithBiometricInput, IVerifyBiometricInput } from '../../domain/entities/biometric.entity';
import { UserEntity } from '../../domain/entities/user.entity';
import { ITokens } from '../../../../shared/interfaces';
import { logger } from '../../../../core/logger';
import { generateRandomToken } from '../../../../shared/utils';
import config from '../../../../core/config';
import jwt from 'jsonwebtoken';

export class BiometricService {
  constructor(
    private biometricRepository: IBiometricRepository,
    private userRepository: IUserRepository
  ) {}

  /**
   * تسجيل بصمة جديدة
   */
  async registerBiometric(input: IRegisterBiometricInput): Promise<BiometricEntity> {
    try {
      // التحقق من وجود المستخدم
      const user = await this.userRepository.findById(input.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // التحقق من عدم وجود بصمة لنفس المستخدم على نفس الجهاز
      const existingBiometric = await this.biometricRepository.findByUserIdAndDevice(
        input.userId,
        input.deviceId
      );

      if (existingBiometric) {
        // تحديث البصمة الموجودة
        const updated = await this.biometricRepository.update(existingBiometric.id, {
          biometricToken: input.biometricToken,
          biometricType: input.biometricType,
          deviceName: input.deviceName,
          platform: input.platform,
          isActive: true,
          failedAttempts: 0,
          lockedUntil: undefined,
        });
        logger.info(`✅ Biometric updated for user: ${input.userId}`);
        return new BiometricEntity(updated);
      }

      // إنشاء بصمة جديدة
      const biometric = await this.biometricRepository.create({
        userId: input.userId,
        biometricType: input.biometricType,
        biometricToken: input.biometricToken,
        deviceId: input.deviceId,
        deviceName: input.deviceName,
        platform: input.platform,
        isActive: true,
        failedAttempts: 0,
      });

      logger.info(`✅ Biometric registered for user: ${input.userId}`);
      return new BiometricEntity(biometric);
    } catch (error) {
      logger.error('❌ Register biometric error:', error);
      throw error;
    }
  }

  /**
   * تسجيل الدخول بالبصمة
   */
  async loginWithBiometric(input: ILoginWithBiometricInput): Promise<{ user: UserEntity; tokens: ITokens }> {
    try {
      // التحقق من البصمة
      const biometric = await this.biometricRepository.findByToken(input.biometricToken);
      
      if (!biometric) {
        throw new Error('Invalid biometric token');
      }

      // التحقق من أن البصمة للمستخدم الصحيح
      if (biometric.userId !== input.userId) {
        throw new Error('Biometric token does not match user');
      }

      // التحقق من أن البصمة مفعلة
      if (!biometric.isActive) {
        throw new Error('Biometric is disabled');
      }

      // التحقق من القفل
      if (biometric.lockedUntil && new Date() < biometric.lockedUntil) {
        const remainingMinutes = Math.ceil(
          (biometric.lockedUntil.getTime() - Date.now()) / 60000
        );
        throw new Error(`Biometric is locked. Try again in ${remainingMinutes} minutes`);
      }

      // الحصول على المستخدم
      const user = await this.userRepository.findById(input.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // التحقق من حالة المستخدم
      if (user.status === 'suspended') {
        throw new Error('Account is suspended');
      }

      if (user.status === 'inactive') {
        throw new Error('Account is inactive');
      }

      // تحديث وقت آخر استخدام
      await this.biometricRepository.updateLastUsed(biometric.id);

      // إعادة تعيين محاولات الفشل
      await this.biometricRepository.resetFailedAttempts(biometric.id);

      // إنشاء التوكنات
      const accessToken = this.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      const refreshToken = generateRandomToken(64);

      // تحديث Refresh Token
      await this.userRepository.updateRefreshToken(user.id, refreshToken);

      // تحديث آخر تسجيل دخول
      await this.userRepository.updateLastLogin(user.id);

      const userEntity = new UserEntity(user);

      logger.info(`✅ Biometric login successful: ${user.email}`);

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
      logger.error('❌ Biometric login error:', error);
      throw error;
    }
  }

  /**
   * التحقق من صحة البصمة
   */
  async verifyBiometric(input: IVerifyBiometricInput): Promise<boolean> {
    try {
      const biometric = await this.biometricRepository.findByToken(input.biometricToken);
      
      if (!biometric) {
        return false;
      }

      if (biometric.userId !== input.userId) {
        return false;
      }

      if (!biometric.isActive) {
        return false;
      }

      if (biometric.lockedUntil && new Date() < biometric.lockedUntil) {
        return false;
      }

      // تحديث وقت آخر استخدام
      await this.biometricRepository.updateLastUsed(biometric.id);

      return true;
    } catch (error) {
      logger.error('❌ Verify biometric error:', error);
      return false;
    }
  }

  /**
   * تعطيل البصمة
   */
  async disableBiometric(userId: string, deviceId?: string): Promise<void> {
    try {
      if (deviceId) {
        await this.biometricRepository.deactivateByDevice(userId, deviceId);
      } else {
        await this.biometricRepository.deactivateAll(userId);
      }
      logger.info(`🔓 Biometric disabled for user: ${userId}`);
    } catch (error) {
      logger.error('❌ Disable biometric error:', error);
      throw error;
    }
  }

  /**
   * الحصول على بصمة المستخدم
   */
  async getUserBiometric(userId: string): Promise<BiometricEntity | null> {
    try {
      const biometric = await this.biometricRepository.findByUserId(userId);
      if (!biometric) {
        return null;
      }
      return new BiometricEntity(biometric);
    } catch (error) {
      logger.error('❌ Get user biometric error:', error);
      return null;
    }
  }

  /**
   * الحصول على بصمات المستخدم (جميع الأجهزة)
   */
  async getUserBiometrics(userId: string): Promise<BiometricEntity[]> {
    try {
      const biometrics = await this.biometricRepository.findAllByUserId(userId);
      return biometrics.map((b) => new BiometricEntity(b));
    } catch (error) {
      logger.error('❌ Get user biometrics error:', error);
      return [];
    }
  }

  /**
   * تسجيل محاولة فاشلة
   */
  async recordFailedAttempt(userId: string, deviceId: string): Promise<void> {
    try {
      const biometric = await this.biometricRepository.findByUserIdAndDevice(userId, deviceId);
      if (biometric) {
        await this.biometricRepository.incrementFailedAttempts(biometric.id);
      }
    } catch (error) {
      logger.error('❌ Record failed attempt error:', error);
    }
  }

  /**
   * توليد Access Token
   */
  private generateAccessToken(payload: { userId: string; email: string; role: string }): string {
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
}