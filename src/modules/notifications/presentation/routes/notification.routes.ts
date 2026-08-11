/**
 * ================================================================
 * 📌 Routes الإشعارات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { NotificationService } from '../../application/services/notification.service';
import { NotificationRepositoryImpl } from '../../infrastructure/repositories/notification.repository.impl';
import { validateCreateNotification, validateUpdateNotification, validateNotificationId, validateUserId } from '../validators/notification.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const notificationRepository = new NotificationRepositoryImpl();
// ✅ NotificationService الآن يأخذ معامل واحد فقط
const notificationService = new NotificationService(notificationRepository);
const notificationController = new NotificationController(notificationService);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/notifications
 * الحصول على قائمة الإشعارات (للأدمن)
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  notificationController.getNotifications
);

/**
 * GET /api/notifications/user/:userId
 * الحصول على إشعارات المستخدم
 */
router.get(
  '/user/:userId',
  authMiddleware,
  validateUserId,
  notificationController.getUserNotifications
);

/**
 * GET /api/notifications/user/:userId/unread-count
 * الحصول على عدد الإشعارات غير المقروءة
 */
router.get(
  '/user/:userId/unread-count',
  authMiddleware,
  validateUserId,
  notificationController.getUnreadCount
);

/**
 * GET /api/notifications/:notificationId
 * الحصول على إشعار بواسطة ID
 */
router.get(
  '/:notificationId',
  authMiddleware,
  validateNotificationId,
  notificationController.getNotification
);

/**
 * POST /api/notifications
 * إنشاء إشعار جديد (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateCreateNotification,
  notificationController.createNotification
);

/**
 * PUT /api/notifications/:notificationId
 * تحديث إشعار (للأدمن)
 */
router.put(
  '/:notificationId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateNotificationId,
  validateUpdateNotification,
  notificationController.updateNotification
);

/**
 * POST /api/notifications/:notificationId/read
 * تحديد إشعار كمقروء
 */
router.post(
  '/:notificationId/read',
  authMiddleware,
  validateNotificationId,
  notificationController.markAsRead
);

/**
 * POST /api/notifications/user/:userId/read-all
 * تحديد جميع الإشعارات كمقروءة
 */
router.post(
  '/user/:userId/read-all',
  authMiddleware,
  validateUserId,
  notificationController.markAllAsRead
);

/**
 * DELETE /api/notifications/:notificationId
 * حذف إشعار (للأدمن)
 */
router.delete(
  '/:notificationId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateNotificationId,
  notificationController.deleteNotification
);

export default router;