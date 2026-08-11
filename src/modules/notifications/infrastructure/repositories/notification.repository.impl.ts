/**
 * ================================================================
 * 📌 تنفيذ مستودع الإشعارات
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { INotificationRepository, NotificationFilter } from '../../domain/repositories/notification.repository';
import { INotification } from '../../domain/entities/notification.entity';
import { NotificationModel } from '../models/notification.model';

export class NotificationRepositoryImpl implements INotificationRepository {
  async findById(id: string): Promise<INotification | null> {
    const doc = await NotificationModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: NotificationFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ notifications: INotification[]; total: number }> {
    const query: any = {};

    if (filter?.userId) query.userId = filter.userId;
    if (filter?.type) query.type = filter.type;
    if (filter?.priority) query.priority = filter.priority;
    if (filter?.read !== undefined) query.read = filter.read;
    if (filter?.delivered !== undefined) query.delivered = filter.delivered;

    if (filter?.fromDate || filter?.toDate) {
      query.createdAt = {};
      if (filter.fromDate) query.createdAt.$gte = filter.fromDate;
      if (filter.toDate) query.createdAt.$lte = filter.toDate;
    }

    const [docs, total] = await Promise.all([
      NotificationModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      NotificationModel.countDocuments(query),
    ]);

    return {
      notifications: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByUser(
    userId: string,
    filter?: NotificationFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ notifications: INotification[]; total: number }> {
    return this.findAll({ ...filter, userId }, limit, offset);
  }

  async findUnreadByUser(userId: string): Promise<INotification[]> {
    const docs = await NotificationModel.find({
      userId,
      read: false,
    }).sort({ createdAt: -1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<INotification>): Promise<INotification> {
    const doc = new NotificationModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<INotification>): Promise<INotification> {
    const doc = await NotificationModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Notification not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await NotificationModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error('Notification not found');
    }
  }

  async markAsRead(id: string): Promise<INotification> {
    const doc = await NotificationModel.findByIdAndUpdate(
      id,
      {
        read: true,
        readAt: new Date(),
      },
      { new: true }
    );
    if (!doc) {
      throw new Error('Notification not found');
    }
    return this.toDomain(doc);
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await NotificationModel.updateMany(
      { userId, read: false },
      {
        read: true,
        readAt: new Date(),
      }
    );
    return result.modifiedCount || 0;
  }

  async deleteExpired(): Promise<number> {
    const result = await NotificationModel.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    return result.deletedCount || 0;
  }

  async countUnread(userId: string): Promise<number> {
    return NotificationModel.countDocuments({
      userId,
      read: false,
    });
  }

  async count(filter?: NotificationFilter): Promise<number> {
    const query: any = {};
    if (filter?.userId) query.userId = filter.userId;
    if (filter?.type) query.type = filter.type;
    if (filter?.read !== undefined) query.read = filter.read;
    return NotificationModel.countDocuments(query);
  }

  private toDomain(doc: any): INotification {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId || '',
      type: obj.type || 'system',
      priority: obj.priority || 'low',
      title: obj.title || '',
      message: obj.message || '',
      data: obj.data,
      read: obj.read || false,
      readAt: obj.readAt,
      delivered: obj.delivered || false,
      deliveredAt: obj.deliveredAt,
      expiresAt: obj.expiresAt,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}