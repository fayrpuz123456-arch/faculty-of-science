/**
 * ================================================================
 * 📌 Routes المصادقة
 * ================================================================
 * Clean Architecture - Presentation Layer
 * هذا الملف يحتوي على جميع routes الخاصة بالمصادقة
 */

import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../../application/services/auth.service';
import { LoginUseCase } from '../../application/usecases/login.usecase';
import { RegisterUseCase } from '../../application/usecases/register.usecase';
import { RefreshTokenUseCase } from '../../application/usecases/refresh-token.usecase';
import { LogoutUseCase } from '../../application/usecases/logout.usecase';

// Repositories
import { AuthRepositoryImpl } from '../../infrastructure/repositories/auth.repository.impl';
import { RefreshTokenRepositoryImpl } from '../../infrastructure/repositories/refresh-token.repository.impl';

// Validators
import {
  validateLogin,
  validateRegister,
  validateRefreshToken,
  validateChangePassword,
  validateUserStatus,
  validateForgotPassword,      // ✅ NEW
  validateResetPassword,        // ✅ NEW
  validateAdminResetPassword    // ✅ Renamed
} from '../validators/auth.validators';

// Middleware
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

// ✅ استيراد Biometric Routes
import biometricRoutes from './biometric.routes';

/**
 * إنشاء الـ Router
 */
const router = Router();

/**
 * تهيئة الـ Dependencies
 */
// Repositories
const authRepository = new AuthRepositoryImpl();
const refreshTokenRepository = new RefreshTokenRepositoryImpl();

// Services
const authService = new AuthService(authRepository, refreshTokenRepository);

// Use Cases
const loginUseCase = new LoginUseCase(authService);
const registerUseCase = new RegisterUseCase(authService);
const refreshTokenUseCase = new RefreshTokenUseCase(authService);
const logoutUseCase = new LogoutUseCase(authService);

// Controller
const authController = new AuthController(
  authService,
  loginUseCase,
  registerUseCase,
  refreshTokenUseCase,
  logoutUseCase
);

/**
 * 📌 Routes
 */

// ================================================================
// 🔓 Public Routes
// ================================================================

/**
 * POST /api/auth/login
 * تسجيل الدخول
 */
router.post('/login', validateLogin, authController.login);

/**
 * POST /api/auth/refresh
 * تجديد التوكن
 */
router.post('/refresh', validateRefreshToken, authController.refreshToken);

// ================================================================
// 🔓 Forgot Password Routes (NEW) ✅
// ================================================================

/**
 * POST /api/auth/forgot-password
 * طلب استعادة كلمة المرور (إرسال رابط للإيميل)
 */
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);

/**
 * POST /api/auth/reset-password
 * إعادة تعيين كلمة المرور (بعد استلام الرابط)
 */
router.post('/reset-password', validateResetPassword, authController.resetPassword);

// ================================================================
// 🔐 Protected Routes (Requires Authentication)
// ================================================================

/**
 * POST /api/auth/logout
 * تسجيل الخروج
 */
router.post('/logout', authMiddleware, authController.logout);

/**
 * GET /api/auth/me
 * الحصول على المستخدم الحالي
 */
router.get('/me', authMiddleware, authController.getMe);

/**
 * POST /api/auth/change-password
 * تغيير كلمة المرور (للمستخدم المسجل)
 */
router.post('/change-password', authMiddleware, validateChangePassword, authController.changePassword);

// ================================================================
// 🔐 Admin Routes (Requires Admin Role)
// ================================================================

/**
 * POST /api/auth/register
 * إنشاء مستخدم جديد (للأدمن فقط)
 */
router.post(
  '/register',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateRegister,
  authController.register
);

/**
 * POST /api/auth/admin/reset-password
 * إعادة تعيين كلمة المرور (للأدمن) - بدون إيميل
 * ملاحظة: تم تغيير الـ endpoint لتجنب التعارض مع /reset-password العام
 */
router.post(
  '/admin/reset-password',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateAdminResetPassword,
  authController.adminResetPassword
);

/**
 * PATCH /api/auth/users/:userId/status
 * تغيير حالة المستخدم (للأدمن)
 */
router.patch(
  '/users/:userId/status',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateUserStatus,
  authController.changeUserStatus
);

/**
 * GET /api/auth/users
 * قائمة المستخدمين (للأدمن)
 */
router.get(
  '/users',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  authController.getUsers
);

// ================================================================
// 🖐️ Biometric Routes
// ================================================================

/**
 * استخدام Routes المصادقة البيومترية
 */
router.use('/biometric', biometricRoutes);

export default router;