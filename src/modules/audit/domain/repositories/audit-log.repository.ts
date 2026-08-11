/**
 * ================================================================
 * 📌 واجهة مستودع سجلات التدقيق
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { IAuditLog } from '../entities/audit-log.entity';

export interface AuditFilter {
  userId?: string;
  action?: string;
  resource?: string;
  success?: boolean;
  fromDate?: Date;
  toDate?: Date;
  search?: string;
}

export interface IAuditLogRepository {
  findById(id: string): Promise<IAuditLog | null>;
  findAll(filter?: AuditFilter, limit?: number, offset?: number): Promise<{
    logs: IAuditLog[];
    total: number;
  }>;
  findByUser(userId: string, filter?: AuditFilter, limit?: number, offset?: number): Promise<{
    logs: IAuditLog[];
    total: number;
  }>;
  findByResource(resource: string, resourceId?: string): Promise<IAuditLog[]>;
  create(data: Partial<IAuditLog>): Promise<IAuditLog>;
  count(filter?: AuditFilter): Promise<number>;
  getActionsStats(): Promise<{
    action: string;
    count: number;
  }[]>;
  getResourcesStats(): Promise<{
    resource: string;
    count: number;
  }[]>;
}