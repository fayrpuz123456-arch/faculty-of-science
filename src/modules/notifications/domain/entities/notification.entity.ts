/**
 * ================================================================
 * 📌 كيان الإشعار (Notification Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface INotification {
  id: string;
  userId: string;
  type: 'system' | 'attendance' | 'account' | 'report' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  readAt?: Date;
  delivered: boolean;
  deliveredAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class NotificationEntity implements INotification {
  id: string;
  userId: string;
  type: 'system' | 'attendance' | 'account' | 'report' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  readAt?: Date;
  delivered: boolean;
  deliveredAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<INotification>) {
    this.id = data.id || '';
    this.userId = data.userId || '';
    this.type = data.type || 'system';
    this.priority = data.priority || 'low';
    this.title = data.title || '';
    this.message = data.message || '';
    this.data = data.data;
    this.read = data.read || false;
    this.readAt = data.readAt;
    this.delivered = data.delivered || false;
    this.deliveredAt = data.deliveredAt;
    this.expiresAt = data.expiresAt;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get isRead(): boolean {
    return this.read;
  }

  get isDelivered(): boolean {
    return this.delivered;
  }

  get isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
  }

  markAsRead(): void {
    this.read = true;
    this.readAt = new Date();
    this.updatedAt = new Date();
  }

  markAsDelivered(): void {
    this.delivered = true;
    this.deliveredAt = new Date();
    this.updatedAt = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      type: this.type,
      priority: this.priority,
      title: this.title,
      message: this.message,
      data: this.data,
      read: this.read,
      readAt: this.readAt,
      delivered: this.delivered,
      deliveredAt: this.deliveredAt,
      expiresAt: this.expiresAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}