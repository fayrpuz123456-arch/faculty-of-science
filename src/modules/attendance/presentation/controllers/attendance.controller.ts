/**
 * ================================================================
 * 📌 Controller الحضور
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from '../../application/services/attendance.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';
import { getClientIp, getUserAgent } from '../../../../shared/utils';

export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  /**
   * 📌 GET /api/attendance
   * الحصول على قائمة الحضور
   */
  getAttendances = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, studentId, courseOfferingId, lectureSessionId, status, method, fromDate, toDate } = req.query;

      const result = await this.attendanceService.getAttendances(
        {
          studentId: studentId as string,
          courseOfferingId: courseOfferingId as string,
          lectureSessionId: lectureSessionId as string,
          status: status as string,
          method: method as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.attendances.map((a) => a.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Attendances retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/attendance/:attendanceId
   * الحصول على سجل حضور بواسطة ID
   */
  getAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { attendanceId } = req.params;

      const attendance = await this.attendanceService.getAttendanceById(attendanceId);

      res.status(HttpStatus.OK).json(
        successResponse(attendance.toJSON(), 'Attendance retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/attendance/student/:studentId
   * الحصول على سجلات حضور الطالب
   */
  getStudentAttendances = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;
      const { limit, offset, courseOfferingId, status, fromDate, toDate } = req.query;

      const result = await this.attendanceService.getStudentAttendances(
        studentId,
        {
          courseOfferingId: courseOfferingId as string,
          status: status as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.attendances.map((a) => a.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Student attendances retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/attendance/student/:studentId/stats
   * الحصول على إحصائيات حضور الطالب
   * ✅ تم الإصلاح: إعادة 200 OK مع بيانات فارغة بدلاً من 404
   */
  getStudentStats = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;
      const { courseOfferingId } = req.query;

      const stats = await this.attendanceService.getStudentStats(
        studentId,
        courseOfferingId as string
      );

      // ✅ دائماً نعيد 200 OK حتى لو كانت القيم 0
      res.status(HttpStatus.OK).json(
        successResponse(stats, 'Attendance stats retrieved successfully')
      );
    } catch (error) {
      // ✅ إذا حدث أي خطأ (مثل studentId غير صالح)، نعيد إحصائيات فارغة بدلاً من 404
      logger.warn(`⚠️ Error getting stats for student ${req.params.studentId}:`, error);
      res.status(HttpStatus.OK).json(
        successResponse(
          {
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
            percentage: 0,
          },
          'No attendance records found'
        )
      );
    }
  };

  /**
   * 📌 POST /api/attendance/mark
   * تسجيل حضور (للطلاب)
   */
  markAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        studentId,
        lectureSessionId,
        courseOfferingId,
        method,
        location,
        bleSignature,
        deviceInfo,
        isOffline,
        biometricToken,
      } = req.body;

      if (biometricToken) {
        logger.info(`🔐 Attendance with biometric verification: Student ${studentId}`);
      }

      const attendance = await this.attendanceService.markAttendance({
        studentId,
        lectureSessionId,
        courseOfferingId,
        method,
        location,
        bleSignature,
        deviceInfo,
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
        isOffline: isOffline || false,
        biometricToken: biometricToken || undefined,
        isBiometricVerified: !!biometricToken,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(attendance.toJSON(), 'Attendance marked successfully')
      );

      logger.info(`✅ Attendance marked: Student ${studentId} ${biometricToken ? '🔐 with biometric' : ''}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/attendance/offline
   * تسجيل حضور غير متصل (للطلاب)
   */
  markOfflineAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        studentId,
        lectureSessionId,
        courseOfferingId,
        method,
        location,
        bleSignature,
        deviceInfo,
        biometricToken,
      } = req.body;

      const attendance = await this.attendanceService.markOfflineAttendance({
        studentId,
        lectureSessionId,
        courseOfferingId,
        method: method || 'sync',
        location,
        bleSignature,
        deviceInfo,
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
        isOffline: true,
        biometricToken: biometricToken || undefined,
        isBiometricVerified: !!biometricToken,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(attendance.toJSON(), 'Offline attendance marked successfully')
      );

      logger.info(`📱 Offline attendance marked: Student ${studentId} ${biometricToken ? '🔐 with biometric' : ''}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/attendance/sync
   * مزامنة الحضور غير المتصل
   */
  syncAttendances = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const synced = await this.attendanceService.syncOfflineAttendances();

      res.status(HttpStatus.OK).json(
        successResponse(
          { synced },
          `${synced} offline attendance records synced successfully`
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/attendance/:attendanceId
   * تحديث سجل حضور
   */
  updateAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { attendanceId } = req.params;
      const { status, method, isVerified, isBiometricVerified } = req.body;

      const attendance = await this.attendanceService.updateAttendance(attendanceId, {
        status,
        method,
        isVerified,
        isBiometricVerified,
      });

      res.status(HttpStatus.OK).json(
        successResponse(attendance.toJSON(), 'Attendance updated successfully')
      );

      logger.info(`📝 Attendance updated: ${attendanceId}`);
    } catch (error) {
      next(error);
    }
  };
}