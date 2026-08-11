/**
 * ================================================================
 * 📌 Controller المصادقة البيومترية (Biometric Controller)
 * ================================================================
 * Clean Architecture - Presentation Layer
 * هذا الملف يحتوي على جميع endpoints الخاصة بالمصادقة البيومترية
 */

import { Request, Response, NextFunction } from 'express';
import { BiometricService } from '../../application/services/biometric.service';
import { successResponse, errorResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus, ErrorCode } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class BiometricController {
  constructor(private biometricService: BiometricService) {}

  /**
   * 📌 POST /api/auth/biometric/register
   * تسجيل البصمة أو Face ID
   */
  registerBiometric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { biometricType, biometricToken, deviceId, deviceName, platform } = req.body;

      // التحقق من البيانات المطلوبة
      if (!biometricType || !biometricToken || !deviceId) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.MISSING_FIELD,
            'biometricType, biometricToken, and deviceId are required'
          )
        );
        return;
      }

      const biometric = await this.biometricService.registerBiometric({
        userId: authReq.userId,
        biometricType,
        biometricToken,
        deviceId,
        deviceName: deviceName || 'Unknown Device',
        platform: platform || 'android',
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(
          biometric.toJSON(),
          'Biometric registered successfully'
        )
      );

      logger.info(`✅ Biometric registered for user: ${authReq.userId}`);
    } catch (error: any) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/biometric/login
   * تسجيل الدخول باستخدام البصمة أو Face ID
   */
  loginWithBiometric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, biometricToken, deviceId } = req.body;

      // التحقق من البيانات المطلوبة
      if (!userId || !biometricToken) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.MISSING_FIELD,
            'userId and biometricToken are required'
          )
        );
        return;
      }

      const result = await this.biometricService.loginWithBiometric({
        userId,
        biometricToken,
        deviceId: deviceId || 'unknown',
      });

      res.status(HttpStatus.OK).json(
        successResponse(
          {
            user: result.user.toJSON(),
            tokens: result.tokens,
          },
          'Biometric login successful'
        )
      );

      logger.info(`✅ Biometric login successful for user: ${userId}`);
    } catch (error: any) {
      // تسجيل المحاولة الفاشلة إذا كان هناك userId
      if (req.body.userId && req.body.deviceId) {
        try {
          await this.biometricService.recordFailedAttempt(
            req.body.userId,
            req.body.deviceId
          );
        } catch (_) {
          // تجاهل الأخطاء في تسجيل المحاولات الفاشلة
        }
      }
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/biometric/verify
   * التحقق من صحة البصمة أو Face ID
   */
  verifyBiometric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { biometricToken } = req.body;

      if (!biometricToken) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.MISSING_FIELD,
            'biometricToken is required'
          )
        );
        return;
      }

      const isValid = await this.biometricService.verifyBiometric({
        userId: authReq.userId,
        biometricToken,
      });

      res.status(HttpStatus.OK).json(
        successResponse(
          { isValid },
          isValid ? 'Biometric verified successfully' : 'Biometric verification failed'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/auth/biometric/me
   * الحصول على بيانات البصمة للمستخدم الحالي
   */
  getMyBiometric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;

      const biometric = await this.biometricService.getUserBiometric(authReq.userId);

      if (!biometric) {
        res.status(HttpStatus.NOT_FOUND).json(
          errorResponse(
            HttpStatus.NOT_FOUND,
            ErrorCode.USER_NOT_FOUND,
            'No biometric found for this user'
          )
        );
        return;
      }

      res.status(HttpStatus.OK).json(
        successResponse(
          biometric.toJSON(),
          'Biometric retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/auth/biometric/devices
   * الحصول على جميع أجهزة البصمة للمستخدم
   */
  getBiometricDevices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;

      const biometrics = await this.biometricService.getUserBiometrics(authReq.userId);

      res.status(HttpStatus.OK).json(
        successResponse(
          biometrics.map((b) => b.toJSON()),
          'Biometric devices retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/auth/biometric/disable
   * تعطيل البصمة لجهاز معين أو جميع الأجهزة
   */
  disableBiometric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { deviceId } = req.body;

      await this.biometricService.disableBiometric(authReq.userId, deviceId);

      res.status(HttpStatus.OK).json(
        successResponse(
          null,
          deviceId ? 'Biometric disabled for this device' : 'All biometrics disabled successfully'
        )
      );

      logger.info(`🔓 Biometric disabled for user: ${authReq.userId}${deviceId ? ` device: ${deviceId}` : ''}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/auth/biometric/device/:deviceId
   * حذف جهاز بصمة معين
   */
  deleteBiometricDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { deviceId } = req.params;

      if (!deviceId) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.MISSING_FIELD,
            'deviceId is required'
          )
        );
        return;
      }

      // تعطيل البصمة للجهاز المحدد
      await this.biometricService.disableBiometric(authReq.userId, deviceId);

      res.status(HttpStatus.OK).json(
        successResponse(
          null,
          'Biometric device deleted successfully'
        )
      );

      logger.info(`🗑️ Biometric device deleted: ${deviceId} for user: ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/biometric/check
   * التحقق من وجود بصمة للمستخدم (للـ UI)
   */
  checkBiometricAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;

      const biometric = await this.biometricService.getUserBiometric(authReq.userId);

      res.status(HttpStatus.OK).json(
        successResponse(
          {
            hasBiometric: !!biometric,
            isActive: biometric?.isActive || false,
            biometricType: biometric?.biometricType || null,
            deviceName: biometric?.deviceName || null,
          },
          'Biometric availability checked successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };
}