/**
 * ================================================================
 * 📌 Controller المصادقة
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/auth.service';
import { LoginUseCase } from '../../application/usecases/login.usecase';
import { RegisterUseCase } from '../../application/usecases/register.usecase';
import { RefreshTokenUseCase } from '../../application/usecases/refresh-token.usecase';
import { LogoutUseCase } from '../../application/usecases/logout.usecase';
import { successResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class AuthController {
  constructor(
    private authService: AuthService,
    private loginUseCase: LoginUseCase,
    private registerUseCase: RegisterUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private logoutUseCase: LogoutUseCase
  ) {}

  /**
   * 📌 POST /api/auth/login
   * تسجيل الدخول
   */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;

      const result = await this.loginUseCase.execute({ email, password });

      res.status(HttpStatus.OK).json(
        successResponse(
          {
            user: result.user.toJSON(),
            tokens: result.tokens,
          },
          'Login successful'
        )
      );

      logger.info(`✅ Login successful: ${email}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/register
   * إنشاء مستخدم جديد (للأدمن فقط)
   */
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { email, firstName, lastName, role, studentId, programId, departmentId } = req.body;

      const result = await this.registerUseCase.execute({
        email,
        firstName,
        lastName,
        role,
        studentId,
        programId,
        departmentId,
        createdBy: authReq.userId,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(
          {
            user: result.user.toJSON(),
            message: 'Check your email for temporary password',
          },
          'User created successfully'
        )
      );

      logger.info(`✅ User registered: ${email} by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/refresh
   * تجديد التوكن
   */
  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      const tokens = await this.refreshTokenUseCase.execute({ refreshToken });

      res.status(HttpStatus.OK).json(
        successResponse(
          { tokens },
          'Token refreshed successfully'
        )
      );

      logger.info('🔄 Token refreshed');
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/logout
   * تسجيل الخروج
   */
  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const userId = authReq.userId;

      await this.logoutUseCase.execute({ userId });

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Logged out successfully')
      );

      logger.info(`🔓 User logged out: ${userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/auth/me
   * الحصول على المستخدم الحالي
   */
  getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const userId = authReq.userId;

      const user = await this.authService.getCurrentUser(userId);

      res.status(HttpStatus.OK).json(
        successResponse(
          user.toJSON(),
          'User retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/change-password
   * تغيير كلمة المرور
   */
  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const userId = authReq.userId;
      const { currentPassword, newPassword } = req.body;

      await this.authService.changePassword(userId, {
        currentPassword,
        newPassword,
      });

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Password changed successfully')
      );

      logger.info(`🔑 Password changed for user: ${userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * ✅ NEW: 📌 POST /api/auth/forgot-password
   * طلب استعادة كلمة المرور (إرسال رابط للإيميل)
   */
  forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email } = req.body;

      await this.authService.forgotPassword(email);

      // ✅ نرجع نجاح حتى لو الإيميل مش موجود (لحماية من Enumeration)
      res.status(HttpStatus.OK).json(
        successResponse(
          null,
          'If your email is registered, you will receive a password reset link'
        )
      );

      logger.info(`📧 Password reset requested for email: ${email}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * ✅ NEW: 📌 POST /api/auth/reset-password
   * إعادة تعيين كلمة المرور (بعد استلام الرابط)
   */
  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token, newPassword } = req.body;

      await this.authService.resetPassword(token, newPassword);

      res.status(HttpStatus.OK).json(
        successResponse(
          null,
          'Password reset successfully'
        )
      );

      logger.info(`🔑 Password reset successfully with token: ${token.substring(0, 20)}...`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/auth/admin/reset-password/:userId
   * إعادة تعيين كلمة المرور (للأدمن)
   * ملاحظة: تم تغيير الاسم لتجنب التعارض مع resetPassword العام
   */
  adminResetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;

      // ✅ إعادة تعيين كلمة المرور بواسطة الأدمن
      await this.authService.resetPasswordByAdmin(userId);

      res.status(HttpStatus.OK).json(
        successResponse(
          {
            message: 'New temporary password sent to email',
          },
          'Password reset successfully'
        )
      );

      const authReq = req as AuthRequest;
      logger.info(`🔄 Password reset by admin for user: ${userId} by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PATCH /api/auth/users/:userId/status
   * تغيير حالة المستخدم (للأدمن)
   */
  changeUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { status } = req.body;

      const user = await this.authService.changeUserStatus(userId, status);

      res.status(HttpStatus.OK).json(
        successResponse(
          user.toJSON(),
          `User status changed to ${status}`
        )
      );

      const authReq = req as AuthRequest;
      logger.info(`📌 User status changed: ${userId} -> ${status} by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/auth/users
   * الحصول على قائمة المستخدمين (للأدمن)
   */
  getUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // TODO: Implement get users with pagination
      res.status(HttpStatus.OK).json(
        successResponse(
          { message: 'Users list endpoint' },
          'Users retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };
}