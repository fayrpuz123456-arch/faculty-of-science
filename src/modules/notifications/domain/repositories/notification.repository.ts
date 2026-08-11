/**
 * ================================================================
 * 📌 واجهة مستودع الإشعارات
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { INotification } from '../entities/notification.entity';

export interface NotificationFilter {
  userId?: string;
  type?: string;
  priority?: string;
  read?: boolean;
  delivered?: boolean;
  fromDate?: Date;
  toDate?: Date;
}

export interface INotificationRepository {
  findById(id: string): Promise<INotification | null>;
  findAll(filter?: NotificationFilter, limit?: number, offset?: number): Promise<{
    notifications: INotification[];
    total: number;
  }>;
  findByUser(userId: string, filter?: NotificationFilter, limit?: number, offset?: number): Promise<{
    notifications: INotification[];
    total: number;
  }>;
  findUnreadByUser(userId: string): Promise<INotification[]>;
  create(data: Partial<INotification>): Promise<INotification>;
  update(id: string, data: Partial<INotification>): Promise<INotification>;
  delete(id: string): Promise<void>;
  markAsRead(id: string): Promise<INotification>;
  markAllAsRead(userId: string): Promise<number>;
  deleteExpired(): Promise<number>;
  countUnread(userId: string): Promise<number>;
  count(filter?: NotificationFilter): Promise<number>;
}