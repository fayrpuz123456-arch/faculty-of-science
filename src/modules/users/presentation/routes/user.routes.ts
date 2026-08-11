/**
 * ================================================================
 * 📌 Routes المستخدمين
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../../application/services/user.service';
import { GetUsersUseCase } from '../../application/usecases/get-users.usecase';
import { GetUserUseCase } from '../../application/usecases/get-user.usecase';
import { UpdateUserUseCase } from '../../application/usecases/update-user.usecase';
import { DeleteUserUseCase } from '../../application/usecases/delete-user.usecase';
import { UserRepositoryImpl } from '../../infrastructure/repositories/user.repository.impl';
import { validateUpdateUser, validateUserId } from '../validators/user.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const userRepository = new UserRepositoryImpl();
const userService = new UserService(userRepository);
const getUsersUseCase = new GetUsersUseCase(userService);
const getUserUseCase = new GetUserUseCase(userService);
const updateUserUseCase = new UpdateUserUseCase(userService);
const deleteUserUseCase = new DeleteUserUseCase(userService);

const userController = new UserController(
  userService,
  getUsersUseCase,
  getUserUseCase,
  updateUserUseCase,
  deleteUserUseCase
);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/users
 * الحصول على قائمة المستخدمين (للأدمن)
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  userController.getUsers
);

/**
 * GET /api/users/:userId
 * الحصول على مستخدم بواسطة ID
 */
router.get(
  '/:userId',
  authMiddleware,
  validateUserId,
  userController.getUser
);

/**
 * PUT /api/users/:userId
 * تحديث مستخدم
 */
router.put(
  '/:userId',
  authMiddleware,
  validateUserId,
  validateUpdateUser,
  userController.updateUser
);

/**
 * DELETE /api/users/:userId
 * حذف مستخدم (للأدمن)
 */
router.delete(
  '/:userId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateUserId,
  userController.deleteUser
);

// ================================================================
// ✅ Route تغيير كلمة المرور (NEW)
// ================================================================

/**
 * POST /api/users/:userId/change-password
 * تغيير كلمة المرور
 */
router.post(
  '/:userId/change-password',
  authMiddleware,
  validateUserId,
  userController.changePassword
);

export default router;