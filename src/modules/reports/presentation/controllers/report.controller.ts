/**
 * ================================================================
 * 📌 Controller التقارير
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../../application/services/report.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class ReportController {
  constructor(private reportService: ReportService) {}

  /**
   * 📌 GET /api/reports
   * الحصول على قائمة التقارير
   */
  getReports = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, type, status, generatedBy, fromDate, toDate } = req.query;

      const result = await this.reportService.getReports(
        {
          type: type as string,
          status: status as string,
          generatedBy: generatedBy as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.reports.map((r) => r.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Reports retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/reports/:reportId
   * الحصول على تقرير بواسطة ID
   */
  getReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { reportId } = req.params;

      const report = await this.reportService.getReportById(reportId);

      res.status(HttpStatus.OK).json(
        successResponse(report.toJSON(), 'Report retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/reports/:reportId/status
   * الحصول على حالة التقرير
   */
  getReportStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { reportId } = req.params;

      const status = await this.reportService.getReportStatus(reportId);

      res.status(HttpStatus.OK).json(
        successResponse({ status }, 'Report status retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/reports/generate
   * إنشاء تقرير جديد
   */
  generateReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { type, title, description, parameters, format } = req.body;

      const report = await this.reportService.generateReport({
        type,
        title,
        description,
        parameters,
        format,
        generatedBy: authReq.userId,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(report.toJSON(), 'Report generated successfully')
      );

      logger.info(`📊 Report generated: ${title} by ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/reports/:reportId
   * حذف تقرير
   */
  deleteReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { reportId } = req.params;

      await this.reportService.deleteReport(reportId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Report deleted successfully')
      );

      logger.info(`🗑️ Report deleted: ${reportId}`);
    } catch (error) {
      next(error);
    }
  };
}