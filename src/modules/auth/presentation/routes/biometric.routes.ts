/**
 * ================================================================
 * 📌 Routes المصادقة البيومترية (Biometric Routes)
 * ================================================================
 * Clean Architecture - Presentation Layer
 * هذا الملف يحتوي على جميع routes الخاصة بالمصادقة البيومترية
 */

import { Router } from 'express';
import { BiometricController } from '../controllers/biometric.controller';
import { BiometricService } from '../../application/services/biometric.service';
import { BiometricRepositoryImpl } from '../../infrastructure/repositories/biometric.repository.impl';
import { UserRepositoryImpl } from '../../../users/infrastructure/repositories/user.repository.impl';
import { authMiddleware } from '../../../../core/middlewares/auth.middleware';
import { validateBiometricRegister, validateBiometricLogin, validateBiometricVerify } from '../validators/biometric.validators';

const router = Router();

// تهيئة الـ Dependencies
const biometricRepository = new BiometricRepositoryImpl();
const userRepository = new UserRepositoryImpl();
const biometricService = new BiometricService(biometricRepository, userRepository);
const biometricController = new BiometricController(biometricService);

// ================================================================
// 📌 Routes (All require authentication)
// ================================================================

/**
 * POST /api/auth/biometric/register
 * تسجيل البصمة أو Face ID
 * 📌 Requires: Authentication
 */
router.post(
  '/register',
  authMiddleware,
  validateBiometricRegister,
  biometricController.registerBiometric
);

/**
 * POST /api/auth/biometric/login
 * تسجيل الدخول باستخدام البصمة أو Face ID
 * 📌 Public (No authentication required)
 */
router.post(
  '/login',
  validateBiometricLogin,
  biometricController.loginWithBiometric
);

/**
 * POST /api/auth/biometric/verify
 * التحقق من صحة البصمة أو Face ID
 * 📌 Requires: Authentication
 */
router.post(
  '/verify',
  authMiddleware,
  validateBiometricVerify,
  biometricController.verifyBiometric
);

/**
 * GET /api/auth/biometric/me
 * الحصول على بيانات البصمة للمستخدم الحالي
 * 📌 Requires: Authentication
 */
router.get(
  '/me',
  authMiddleware,
  biometricController.getMyBiometric
);

/**
 * GET /api/auth/biometric/devices
 * الحصول على جميع أجهزة البصمة للمستخدم
 * 📌 Requires: Authentication
 */
router.get(
  '/devices',
  authMiddleware,
  biometricController.getBiometricDevices
);

/**
 * DELETE /api/auth/biometric/disable
 * تعطيل البصمة (جميع الأجهزة أو جهاز محدد)
 * 📌 Requires: Authentication
 */
router.delete(
  '/disable',
  authMiddleware,
  biometricController.disableBiometric
);

/**
 * DELETE /api/auth/biometric/device/:deviceId
 * حذف جهاز بصمة معين
 * 📌 Requires: Authentication
 */
router.delete(
  '/device/:deviceId',
  authMiddleware,
  biometricController.deleteBiometricDevice
);

/**
 * POST /api/auth/biometric/check
 * التحقق من وجود بصمة للمستخدم (للـ UI)
 * 📌 Requires: Authentication
 */
router.post(
  '/check',
  authMiddleware,
  biometricController.checkBiometricAvailability
);

export default router;