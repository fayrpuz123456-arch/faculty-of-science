/**
 * ================================================================
 * 📌 Controller المستخدمين
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { UserService } from '../../application/services/user.service';
import { GetUsersUseCase } from '../../application/usecases/get-users.usecase';
import { GetUserUseCase } from '../../application/usecases/get-user.usecase';
import { UpdateUserUseCase } from '../../application/usecases/update-user.usecase';
import { DeleteUserUseCase } from '../../application/usecases/delete-user.usecase';
import { successResponse, paginatedResponse, errorResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';
import { ErrorCode } from '../../../../core/constants';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class UserController {
  constructor(
    private userService: UserService, // ✅ اجعلها private
    private getUsersUseCase: GetUsersUseCase,
    private getUserUseCase: GetUserUseCase,
    private updateUserUseCase: UpdateUserUseCase,
    private deleteUserUseCase: DeleteUserUseCase
  ) {}

  /**
   * 📌 GET /api/users
   * الحصول على قائمة المستخدمين
   */
  getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, role, status, search } = req.query;

      const result = await this.getUsersUseCase.execute({
        filter: {
          role: role as any,
          status: status as any,
          search: search as string,
        },
        limit: limit ? parseInt(limit as string, 10) : 20,
        offset: offset ? parseInt(offset as string, 10) : 0,
      });

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.users.map((u) => u.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Users retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/users/:userId
   * الحصول على مستخدم بواسطة ID
   */
  getUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;

      const user = await this.getUserUseCase.execute({ userId });

      res.status(HttpStatus.OK).json(
        successResponse(user.toJSON(), 'User retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/users/:userId
   * تحديث مستخدم
   */
  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { firstName, lastName, middleName, phoneNumber, profilePhoto } = req.body;

      const user = await this.updateUserUseCase.execute({
        userId,
        firstName,
        lastName,
        middleName,
        phoneNumber,
        profilePhoto,
      });

      res.status(HttpStatus.OK).json(
        successResponse(user.toJSON(), 'User updated successfully')
      );

      logger.info(`📝 User updated: ${userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/users/:userId
   * حذف مستخدم
   */
  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;

      await this.deleteUserUseCase.execute({ userId });

      res.status(HttpStatus.OK).json(
        successResponse(null, 'User deleted successfully')
      );

      logger.info(`🗑️ User deleted: ${userId}`);
    } catch (error) {
      next(error);
    }
  };

  // ================================================================
  // ✅ تغيير كلمة المرور (NEW)
  // ================================================================

  /**
   * 📌 POST /api/users/:userId/change-password
   * تغيير كلمة المرور
   */
  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { currentPassword, newPassword } = req.body;

      // ✅ التحقق من صحة البيانات
      if (!currentPassword || !newPassword) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.VALIDATION_ERROR,
            'Current password and new password are required'
          )
        );
        return;
      }

      if (newPassword.length < 8) {
        res.status(HttpStatus.BAD_REQUEST).json(
          errorResponse(
            HttpStatus.BAD_REQUEST,
            ErrorCode.VALIDATION_ERROR,
            'New password must be at least 8 characters'
          )
        );
        return;
      }

      // ✅ التحقق من صلاحيات المستخدم (يمكن فقط تغيير كلمة المرور الخاصة به)
      const authReq = req as AuthRequest;
      if (authReq.userId !== userId) {
        res.status(HttpStatus.FORBIDDEN).json(
          errorResponse(
            HttpStatus.FORBIDDEN,
            ErrorCode.INSUFFICIENT_PERMISSIONS,
            'You can only change your own password'
          )
        );
        return;
      }

      // ✅ تغيير كلمة المرور
      await this.userService.changePassword(userId, currentPassword, newPassword);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Password changed successfully')
      );

      logger.info(`🔑 Password changed for user: ${userId}`);
    } catch (error) {
      next(error);
    }
  };
}