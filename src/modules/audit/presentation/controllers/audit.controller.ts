/**
 * ================================================================
 * 📌 Controller سجلات التدقيق
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../../application/services/audit.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class AuditController {
  constructor(private auditService: AuditService) {}

  /**
   * 📌 GET /api/audit
   * الحصول على قائمة سجلات التدقيق
   */
  getLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { limit, offset, userId, action, resource, success, fromDate, toDate, search } = req.query;

      const result = await this.auditService.getLogs(
        {
          userId: userId as string,
          action: action as string,
          resource: resource as string,
          success: success === 'true' ? true : success === 'false' ? false : undefined,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
          search: search as string,
        },
        limit ? parseInt(limit as string, 10) : 50,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.logs.map((l) => l.toJSON()),
          result.total,
          parseInt(limit as string) || 50,
          parseInt(offset as string) || 0,
          'Audit logs retrieved successfully'
        )
      );

      logger.info(`📋 Audit logs retrieved: ${result.logs.length}/${result.total} (by admin ${authReq.userId ?? 'unknown'})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/audit/user/:userId
   * الحصول على سجلات التدقيق لمستخدم
   */
  getUserLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId } = req.params;
      const { limit, offset, action, resource, fromDate, toDate } = req.query;

      const result = await this.auditService.getUserLogs(
        userId,
        {
          action: action as string,
          resource: resource as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 50,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.logs.map((l) => l.toJSON()),
          result.total,
          parseInt(limit as string) || 50,
          parseInt(offset as string) || 0,
          'User audit logs retrieved successfully'
        )
      );

      logger.info(`📋 Audit logs for user ${userId} retrieved: ${result.logs.length}/${result.total} (by admin ${authReq.userId ?? 'unknown'})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/audit/:logId
   * الحصول على سجل تدقيق بواسطة ID
   */
  getLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { logId } = req.params;

      const log = await this.auditService.getLogById(logId);

      res.status(HttpStatus.OK).json(
        successResponse(log.toJSON(), 'Audit log retrieved successfully')
      );

      logger.info(`📋 Audit log ${logId} retrieved (by admin ${authReq.userId ?? 'unknown'})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/audit/stats/actions
   * الحصول على إحصائيات الإجراءات
   */
  getActionsStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const stats = await this.auditService.getActionsStats();

      res.status(HttpStatus.OK).json(
        successResponse(stats, 'Actions stats retrieved successfully')
      );

      logger.info(`📊 Actions stats retrieved (by admin ${authReq.userId ?? 'unknown'})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/audit/stats/resources
   * الحصول على إحصائيات الموارد
   */
  getResourcesStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const stats = await this.auditService.getResourcesStats();

      res.status(HttpStatus.OK).json(
        successResponse(stats, 'Resources stats retrieved successfully')
      );

      logger.info(`📊 Resources stats retrieved (by admin ${authReq.userId ?? 'unknown'})`);
    } catch (error) {
      next(error);
    }
  };
}