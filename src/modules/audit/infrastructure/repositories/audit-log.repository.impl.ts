/**
 * ================================================================
 * 📌 تنفيذ مستودع سجلات التدقيق
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IAuditLogRepository, AuditFilter } from '../../domain/repositories/audit-log.repository';
import { IAuditLog } from '../../domain/entities/audit-log.entity';
import { AuditLogModel } from '../models/audit-log.model';

export class AuditLogRepositoryImpl implements IAuditLogRepository {
  async findById(id: string): Promise<IAuditLog | null> {
    const doc = await AuditLogModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: AuditFilter,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ logs: IAuditLog[]; total: number }> {
    const query: any = {};

    if (filter?.userId) query.userId = filter.userId;
    if (filter?.action) query.action = filter.action;
    if (filter?.resource) query.resource = filter.resource;
    if (filter?.success !== undefined) query.success = filter.success;

    if (filter?.fromDate || filter?.toDate) {
      query.createdAt = {};
      if (filter.fromDate) query.createdAt.$gte = filter.fromDate;
      if (filter.toDate) query.createdAt.$lte = filter.toDate;
    }

    if (filter?.search) {
      query.$or = [
        { userEmail: { $regex: filter.search, $options: 'i' } },
        { resource: { $regex: filter.search, $options: 'i' } },
        { resourceName: { $regex: filter.search, $options: 'i' } },
        { resourceId: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const [docs, total] = await Promise.all([
      AuditLogModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      AuditLogModel.countDocuments(query),
    ]);

    return {
      logs: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByUser(
    userId: string,
    filter?: AuditFilter,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ logs: IAuditLog[]; total: number }> {
    return this.findAll({ ...filter, userId }, limit, offset);
  }

  async findByResource(
    resource: string,
    resourceId?: string
  ): Promise<IAuditLog[]> {
    const query: any = { resource };
    if (resourceId) query.resourceId = resourceId;

    const docs = await AuditLogModel.find(query).sort({ createdAt: -1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<IAuditLog>): Promise<IAuditLog> {
    const doc = new AuditLogModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async count(filter?: AuditFilter): Promise<number> {
    const query: any = {};
    if (filter?.userId) query.userId = filter.userId;
    if (filter?.action) query.action = filter.action;
    if (filter?.resource) query.resource = filter.resource;
    if (filter?.success !== undefined) query.success = filter.success;
    return AuditLogModel.countDocuments(query);
  }

  async getActionsStats(): Promise<{ action: string; count: number }[]> {
    const stats = await AuditLogModel.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $project: {
          action: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);

    return stats;
  }

  async getResourcesStats(): Promise<{ resource: string; count: number }[]> {
    const stats = await AuditLogModel.aggregate([
      {
        $group: {
          _id: '$resource',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $project: {
          resource: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);

    return stats;
  }

  private toDomain(doc: any): IAuditLog {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId || null,
      userEmail: obj.userEmail,
      userRole: obj.userRole,
      action: obj.action || 'read',
      resource: obj.resource || '',
      resourceId: obj.resourceId,
      resourceName: obj.resourceName,
      changes: obj.changes,
      ipAddress: obj.ipAddress,
      userAgent: obj.userAgent,
      success: obj.success ?? true,
      errorMessage: obj.errorMessage,
      duration: obj.duration,
      metadata: obj.metadata,
      createdAt: obj.createdAt,
    };
  }
}