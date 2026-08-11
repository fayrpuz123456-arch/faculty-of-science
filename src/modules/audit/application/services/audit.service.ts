/**
 * ================================================================
 * 📌 خدمة سجلات التدقيق (Audit Service)
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IAuditLogRepository, AuditFilter } from '../../domain/repositories/audit-log.repository';
import { AuditLogEntity } from '../../domain/entities/audit-log.entity';
import { logger } from '../../../../core/logger';

export interface CreateAuditLogInput {
  userId: string | null;
  userEmail?: string;
  userRole?: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout' | 'export' | 'import' | 'sync' | 'approve' | 'reject';
  resource: string;
  resourceId?: string;
  resourceName?: string;
  changes?: {
    before?: any;
    after?: any;
  };
  ipAddress?: string;
  userAgent?: string;
  success?: boolean;
  errorMessage?: string;
  duration?: number;
  metadata?: any;
}

export class AuditService {
  constructor(private auditLogRepository: IAuditLogRepository) {}

  async getLogById(id: string): Promise<AuditLogEntity> {
    const log = await this.auditLogRepository.findById(id);
    if (!log) {
      throw new Error('Audit log not found');
    }
    return new AuditLogEntity(log);
  }

  async getLogs(
    filter?: AuditFilter,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ logs: AuditLogEntity[]; total: number }> {
    const result = await this.auditLogRepository.findAll(filter, limit, offset);
    return {
      logs: result.logs.map((l) => new AuditLogEntity(l)),
      total: result.total,
    };
  }

  async getUserLogs(
    userId: string,
    filter?: AuditFilter,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ logs: AuditLogEntity[]; total: number }> {
    const result = await this.auditLogRepository.findByUser(userId, filter, limit, offset);
    return {
      logs: result.logs.map((l) => new AuditLogEntity(l)),
      total: result.total,
    };
  }

  async logAction(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    const log = await this.auditLogRepository.create({
      userId: input.userId,
      userEmail: input.userEmail,
      userRole: input.userRole,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      resourceName: input.resourceName,
      changes: input.changes,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      success: input.success ?? true,
      errorMessage: input.errorMessage,
      duration: input.duration,
      metadata: input.metadata,
    });

    // تسجيل في الـ Logger (مستوى info)
    const logMessage = `🔒 ${input.action.toUpperCase()} ${input.resource}${input.resourceId ? `:${input.resourceId}` : ''} by ${input.userId || 'system'} ${input.success ? '✅' : '❌'}`;
    logger.info(logMessage);

    return new AuditLogEntity(log);
  }

  async logSuccess(
    userId: string | null,
    action: string,
    resource: string,
    resourceId?: string,
    resourceName?: string,
    changes?: any,
    metadata?: any
  ): Promise<void> {
    await this.logAction({
      userId,
      action: action as any,
      resource,
      resourceId,
      resourceName,
      changes,
      metadata,
      success: true,
    });
  }

  async logError(
    userId: string | null,
    action: string,
    resource: string,
    resourceId?: string,
    errorMessage?: string,
    metadata?: any
  ): Promise<void> {
    await this.logAction({
      userId,
      action: action as any,
      resource,
      resourceId,
      errorMessage,
      metadata,
      success: false,
    });
  }

  async logLogin(
    userId: string,
    userEmail: string,
    userRole: string,
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    await this.logAction({
      userId: success ? userId : null,
      userEmail,
      userRole,
      action: 'login',
      resource: 'auth',
      resourceName: 'Login',
      success,
      errorMessage,
    });
  }

  async logLogout(userId: string, userEmail: string, userRole: string): Promise<void> {
    await this.logAction({
      userId,
      userEmail,
      userRole,
      action: 'logout',
      resource: 'auth',
      resourceName: 'Logout',
      success: true,
    });
  }

  async getActionsStats(): Promise<{ action: string; count: number }[]> {
    return this.auditLogRepository.getActionsStats();
  }

  async getResourcesStats(): Promise<{ resource: string; count: number }[]> {
    return this.auditLogRepository.getResourcesStats();
  }

  async countLogs(filter?: AuditFilter): Promise<number> {
    return this.auditLogRepository.count(filter);
  }
}