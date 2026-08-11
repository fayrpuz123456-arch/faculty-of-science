/**
 * ================================================================
 * 📌 خدمة الإشعارات
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { INotificationRepository, NotificationFilter } from '../../domain/repositories/notification.repository';
import { NotificationEntity } from '../../domain/entities/notification.entity';
import { logger } from '../../../../core/logger';

export interface CreateNotificationInput {
  userId: string;
  type: 'system' | 'attendance' | 'account' | 'report' | 'reminder';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  data?: any;
  expiresAt?: Date;
  sendEmail?: boolean;
}

export interface UpdateNotificationInput {
  type?: 'system' | 'attendance' | 'account' | 'report' | 'reminder';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  title?: string;
  message?: string;
  data?: any;
  read?: boolean;
  delivered?: boolean;
}

export class NotificationService {
  constructor(private notificationRepository: INotificationRepository) {}

  async getNotificationById(id: string): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.findById(id);
    if (!notification) {
      throw new Error('Notification not found');
    }
    return new NotificationEntity(notification);
  }

  async getNotifications(
    filter?: NotificationFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ notifications: NotificationEntity[]; total: number }> {
    const result = await this.notificationRepository.findAll(filter, limit, offset);
    return {
      notifications: result.notifications.map((n) => new NotificationEntity(n)),
      total: result.total,
    };
  }

  async getUserNotifications(
    userId: string,
    filter?: NotificationFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ notifications: NotificationEntity[]; total: number }> {
    const result = await this.notificationRepository.findByUser(userId, filter, limit, offset);
    return {
      notifications: result.notifications.map((n) => new NotificationEntity(n)),
      total: result.total,
    };
  }

  async createNotification(input: CreateNotificationInput): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.create({
      userId: input.userId,
      type: input.type,
      priority: input.priority || 'low',
      title: input.title,
      message: input.message,
      data: input.data,
      expiresAt: input.expiresAt,
      read: false,
      delivered: false,
    });

    logger.info(`📨 Notification created: ${input.title} for user ${input.userId}`);

    // TODO: إرسال إيميل إذا كان مطلوباً
    if (input.sendEmail) {
      logger.info(`📧 Email notification would be sent to user ${input.userId}`);
    }

    return new NotificationEntity(notification);
  }

  async updateNotification(id: string, input: UpdateNotificationInput): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.update(id, {
      type: input.type,
      priority: input.priority,
      title: input.title,
      message: input.message,
      data: input.data,
      read: input.read,
      delivered: input.delivered,
    });

    logger.info(`📝 Notification updated: ${id}`);
    return new NotificationEntity(notification);
  }

  async markAsRead(id: string): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.markAsRead(id);
    logger.info(`✅ Notification marked as read: ${id}`);
    return new NotificationEntity(notification);
  }

  async markAllAsRead(userId: string): Promise<number> {
    const count = await this.notificationRepository.markAllAsRead(userId);
    logger.info(`✅ All notifications marked as read for user ${userId}`);
    return count;
  }

  async deleteNotification(id: string): Promise<void> {
    await this.notificationRepository.delete(id);
    logger.info(`🗑️ Notification deleted: ${id}`);
  }

  async deleteExpiredNotifications(): Promise<number> {
    const count = await this.notificationRepository.deleteExpired();
    logger.info(`🗑️ ${count} expired notifications deleted`);
    return count;
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.countUnread(userId);
  }

  async countNotifications(filter?: NotificationFilter): Promise<number> {
    return this.notificationRepository.count(filter);
  }
}