/**
 * ================================================================
 * 📌 Routes التقارير
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { ReportService } from '../../application/services/report.service';
import { ReportRepositoryImpl } from '../../infrastructure/repositories/report.repository.impl';
import { AttendanceRepositoryImpl } from '../../../attendance/infrastructure/repositories/attendance.repository.impl';
import { CourseRepositoryImpl } from '../../../courses/infrastructure/repositories/course.repository.impl';
import { StudentRepositoryImpl } from '../../../students/infrastructure/repositories/student.repository.impl';
import { validateGenerateReport, validateReportId } from '../validators/report.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const reportRepository = new ReportRepositoryImpl();
const attendanceRepository = new AttendanceRepositoryImpl();
const courseRepository = new CourseRepositoryImpl();
const studentRepository = new StudentRepositoryImpl();

const reportService = new ReportService(
  reportRepository,
  attendanceRepository,
  courseRepository,
  studentRepository
);

const reportController = new ReportController(reportService);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/reports
 * الحصول على قائمة التقارير (للأدمن والمشرفين)
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR]),
  reportController.getReports
);

/**
 * GET /api/reports/:reportId
 * الحصول على تقرير بواسطة ID
 */
router.get(
  '/:reportId',
  authMiddleware,
  validateReportId,
  reportController.getReport
);

/**
 * GET /api/reports/:reportId/status
 * الحصول على حالة التقرير
 */
router.get(
  '/:reportId/status',
  authMiddleware,
  validateReportId,
  reportController.getReportStatus
);

/**
 * POST /api/reports/generate
 * إنشاء تقرير جديد (للأدمن والمشرفين)
 */
router.post(
  '/generate',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR]),
  validateGenerateReport,
  reportController.generateReport
);

/**
 * DELETE /api/reports/:reportId
 * حذف تقرير (للأدمن)
 */
router.delete(
  '/:reportId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateReportId,
  reportController.deleteReport
);

export default router;