/**
 * ================================================================
 * 📌 Routes الحضور
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller';
import { AttendanceService } from '../../application/services/attendance.service';
import { AttendanceRepositoryImpl } from '../../infrastructure/repositories/attendance.repository.impl';
import { validateMarkAttendance, validateUpdateAttendance, validateAttendanceId, validateStudentId } from '../validators/attendance.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const attendanceRepository = new AttendanceRepositoryImpl();
const attendanceService = new AttendanceService(attendanceRepository);
const attendanceController = new AttendanceController(attendanceService);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/attendance
 * الحصول على قائمة الحضور (للأدمن والمشرفين)
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR]),
  attendanceController.getAttendances
);

// ✅ مهم جداً: الـ Routes الأكثر تحديداً أولاً

/**
 * GET /api/attendance/student/:studentId/stats
 * الحصول على إحصائيات حضور الطالب
 */
router.get(
  '/student/:studentId/stats',
  authMiddleware,
  validateStudentId,
  attendanceController.getStudentStats
);

/**
 * GET /api/attendance/student/:studentId
 * الحصول على سجلات حضور الطالب
 */
router.get(
  '/student/:studentId',
  authMiddleware,
  validateStudentId,
  attendanceController.getStudentAttendances
);

/**
 * GET /api/attendance/:attendanceId
 * الحصول على سجل حضور بواسطة ID
 */
router.get(
  '/:attendanceId',
  authMiddleware,
  validateAttendanceId,
  attendanceController.getAttendance
);

/**
 * POST /api/attendance/mark
 * تسجيل حضور (للطلاب)
 */
router.post(
  '/mark',
  authMiddleware,
  validateMarkAttendance,
  attendanceController.markAttendance
);

/**
 * POST /api/attendance/offline
 * تسجيل حضور غير متصل (للطلاب)
 */
router.post(
  '/offline',
  authMiddleware,
  validateMarkAttendance,
  attendanceController.markOfflineAttendance
);

/**
 * POST /api/attendance/sync
 * مزامنة الحضور غير المتصل (للطلاب)
 */
router.post(
  '/sync',
  authMiddleware,
  attendanceController.syncAttendances
);

/**
 * PUT /api/attendance/:attendanceId
 * تحديث سجل حضور (للأدمن والمشرفين)
 */
router.put(
  '/:attendanceId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR]),
  validateAttendanceId,
  validateUpdateAttendance,
  attendanceController.updateAttendance
);

export default router;