/**
 * ================================================================
 * 📌 Routes الجدول الدراسي
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { ScheduleController } from '../controllers/schedule.controller';
import { ScheduleService } from '../../application/services/schedule.service';
import { GetSchedulesUseCase } from '../../application/usecases/get-schedules.usecase';
import { CreateScheduleUseCase } from '../../application/usecases/create-schedule.usecase';
import { UpdateScheduleUseCase } from '../../application/usecases/update-schedule.usecase';
import { ScheduleRepositoryImpl } from '../../infrastructure/repositories/schedule.repository.impl';
import { CourseRepositoryImpl } from '../../../courses/infrastructure/repositories/course.repository.impl'; // ✅ إضافة هذا
import { validateCreateSchedule, validateUpdateSchedule, validateScheduleId } from '../validators/schedule.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const scheduleRepository = new ScheduleRepositoryImpl();
const courseRepository = new CourseRepositoryImpl(); // ✅ إضافة هذا
const scheduleService = new ScheduleService(scheduleRepository, courseRepository); // ✅ تعديل هذا

const getSchedulesUseCase = new GetSchedulesUseCase(scheduleService);
const createScheduleUseCase = new CreateScheduleUseCase(scheduleService);
const updateScheduleUseCase = new UpdateScheduleUseCase(scheduleService);

const scheduleController = new ScheduleController(
  scheduleService,
  getSchedulesUseCase,
  createScheduleUseCase,
  updateScheduleUseCase
);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/schedule
 * الحصول على قائمة الجدول
 */
router.get(
  '/',
  authMiddleware,
  scheduleController.getSchedules
);

/**
 * GET /api/schedule/professor/:professorId
 * الحصول على جدول الأستاذ
 */
router.get(
  '/professor/:professorId',
  authMiddleware,
  scheduleController.getProfessorSchedule
);

/**
 * GET /api/schedule/classroom/:classroomId
 * الحصول على جدول الفصل
 */
router.get(
  '/classroom/:classroomId',
  authMiddleware,
  scheduleController.getClassroomSchedule
);

/**
 * GET /api/schedule/student/:studentId
 * الحصول على جدول الطالب
 */
router.get(
  '/student/:studentId',
  authMiddleware,
  scheduleController.getStudentSchedule
);

/**
 * GET /api/schedule/:scheduleId
 * الحصول على جدول بواسطة ID
 */
router.get(
  '/:scheduleId',
  authMiddleware,
  validateScheduleId,
  scheduleController.getSchedule
);

/**
 * POST /api/schedule
 * إنشاء جدول جديد (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateCreateSchedule,
  scheduleController.createSchedule
);

/**
 * PUT /api/schedule/:scheduleId
 * تحديث جدول
 */
router.put(
  '/:scheduleId',
  authMiddleware,
  validateScheduleId,
  validateUpdateSchedule,
  scheduleController.updateSchedule
);

/**
 * DELETE /api/schedule/:scheduleId
 * حذف جدول (للأدمن)
 */
router.delete(
  '/:scheduleId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateScheduleId,
  scheduleController.deleteSchedule
);

export default router;