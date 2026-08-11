/**
 * ================================================================
 * 📌 كيان سجل التدقيق (Audit Log Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface IAuditLog {
  id: string;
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
    diff?: any;
  };
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
  duration?: number;
  metadata?: any;
  createdAt: Date;
}

export class AuditLogEntity implements IAuditLog {
  id: string;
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
    diff?: any;
  };
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
  duration?: number;
  metadata?: any;
  createdAt: Date;

  constructor(data: Partial<IAuditLog>) {
    this.id = data.id || '';
    this.userId = data.userId || null;
    this.userEmail = data.userEmail;
    this.userRole = data.userRole;
    this.action = data.action || 'read';
    this.resource = data.resource || '';
    this.resourceId = data.resourceId;
    this.resourceName = data.resourceName;
    this.changes = data.changes;
    this.ipAddress = data.ipAddress;
    this.userAgent = data.userAgent;
    this.success = data.success ?? true;
    this.errorMessage = data.errorMessage;
    this.duration = data.duration;
    this.metadata = data.metadata;
    this.createdAt = data.createdAt || new Date();
  }

  get isSuccess(): boolean {
    return this.success;
  }

  get isError(): boolean {
    return !this.success;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      userEmail: this.userEmail,
      userRole: this.userRole,
      action: this.action,
      resource: this.resource,
      resourceId: this.resourceId,
      resourceName: this.resourceName,
      changes: this.changes,
      ipAddress: this.ipAddress,
      userAgent: this.userAgent,
      success: this.success,
      errorMessage: this.errorMessage,
      duration: this.duration,
      metadata: this.metadata,
      createdAt: this.createdAt,
    };
  }
}