/**
 * ================================================================
 * 📌 Controller الإشعارات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../../application/services/notification.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  /**
   * 📌 GET /api/notifications
   * الحصول على قائمة الإشعارات
   */
  getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, type, priority, read, delivered, fromDate, toDate } = req.query;

      const result = await this.notificationService.getNotifications(
        {
          type: type as string,
          priority: priority as string,
          read: read === 'true' ? true : read === 'false' ? false : undefined,
          delivered: delivered === 'true' ? true : delivered === 'false' ? false : undefined,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.notifications.map((n) => n.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Notifications retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/notifications/user/:userId
   * الحصول على إشعارات المستخدم
   */
  getUserNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { limit, offset, type, priority, read } = req.query;

      const result = await this.notificationService.getUserNotifications(
        userId,
        {
          type: type as string,
          priority: priority as string,
          read: read === 'true' ? true : read === 'false' ? false : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.notifications.map((n) => n.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'User notifications retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/notifications/user/:userId/unread-count
   * الحصول على عدد الإشعارات غير المقروءة
   */
  getUnreadCount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;

      const count = await this.notificationService.getUnreadCount(userId);

      res.status(HttpStatus.OK).json(
        successResponse({ count }, 'Unread count retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/notifications/:notificationId
   * الحصول على إشعار بواسطة ID
   */
  getNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { notificationId } = req.params;

      const notification = await this.notificationService.getNotificationById(notificationId);

      res.status(HttpStatus.OK).json(
        successResponse(notification.toJSON(), 'Notification retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/notifications
   * إنشاء إشعار جديد (للأدمن)
   */
  createNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId, type, priority, title, message, data, expiresAt, sendEmail } = req.body;

      const notification = await this.notificationService.createNotification({
        userId,
        type,
        priority,
        title,
        message,
        data,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        sendEmail: sendEmail || false,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(notification.toJSON(), 'Notification created successfully')
      );

      logger.info(`📨 Notification created: ${title} by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/notifications/:notificationId
   * تحديث إشعار
   */
  updateNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { notificationId } = req.params;
      const { type, priority, title, message, data, read, delivered } = req.body;

      const notification = await this.notificationService.updateNotification(notificationId, {
        type,
        priority,
        title,
        message,
        data,
        read,
        delivered,
      });

      res.status(HttpStatus.OK).json(
        successResponse(notification.toJSON(), 'Notification updated successfully')
      );

      logger.info(`📝 Notification updated: ${notificationId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/notifications/:notificationId/read
   * تحديد إشعار كمقروء
   */
  markAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { notificationId } = req.params;

      const notification = await this.notificationService.markAsRead(notificationId);

      res.status(HttpStatus.OK).json(
        successResponse(notification.toJSON(), 'Notification marked as read')
      );

      logger.info(`✅ Notification marked as read: ${notificationId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/notifications/user/:userId/read-all
   * تحديد جميع الإشعارات كمقروءة
   */
  markAllAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;

      const count = await this.notificationService.markAllAsRead(userId);

      res.status(HttpStatus.OK).json(
        successResponse({ count }, `${count} notifications marked as read`)
      );

      logger.info(`✅ All notifications marked as read for user ${userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/notifications/:notificationId
   * حذف إشعار
   */
  deleteNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { notificationId } = req.params;

      await this.notificationService.deleteNotification(notificationId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Notification deleted successfully')
      );

      logger.info(`🗑️ Notification deleted: ${notificationId}`);
    } catch (error) {
      next(error);
    }
  };
}