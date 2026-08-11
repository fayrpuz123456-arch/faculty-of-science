/**
 * ================================================================
 * 📌 Routes المحاضرات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { LectureController } from '../controllers/lecture.controller';
import { LectureService } from '../../application/services/lecture.service';
import { LectureRepositoryImpl } from '../../infrastructure/repositories/lecture.repository.impl';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const lectureRepository = new LectureRepositoryImpl();
const lectureService = new LectureService(lectureRepository);
const lectureController = new LectureController(lectureService);

// ================================================================
// 📌 Routes
// ================================================================

// ✅ الـ Routes الأكثر تحديداً أولاً

/**
 * GET /api/lectures/upcoming
 * الحصول على المحاضرات القادمة (للجميع)
 */
router.get(
  '/upcoming',
  authMiddleware,
  lectureController.getUpcomingLectures
);

/**
 * GET /api/lectures/today
 * الحصول على محاضرات اليوم (للجميع)
 */
router.get(
  '/today',
  authMiddleware,
  lectureController.getTodayLectures
);

/**
 * GET /api/lectures/professor/:professorId
 * الحصول على محاضرات الدكتور
 */
router.get(
  '/professor/:professorId',
  authMiddleware,
  lectureController.getProfessorLectures
);

/**
 * GET /api/lectures/course/:courseId
 * الحصول على محاضرات المقرر
 */
router.get(
  '/course/:courseId',
  authMiddleware,
  lectureController.getCourseLectures
);

/**
 * GET /api/lectures
 * الحصول على قائمة المحاضرات
 */
router.get(
  '/',
  authMiddleware,
  lectureController.getLectures
);

/**
 * POST /api/lectures
 * إنشاء محاضرة جديدة (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  lectureController.createLecture
);

/**
 * GET /api/lectures/:lectureId
 * الحصول على محاضرة بواسطة ID
 */
router.get(
  '/:lectureId',
  authMiddleware,
  lectureController.getLecture
);

/**
 * PUT /api/lectures/:lectureId
 * تحديث محاضرة
 */
router.put(
  '/:lectureId',
  authMiddleware,
  lectureController.updateLecture
);

/**
 * DELETE /api/lectures/:lectureId
 * حذف محاضرة
 */
router.delete(
  '/:lectureId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  lectureController.deleteLecture
);

/**
 * PATCH /api/lectures/:lectureId/status
 * تغيير حالة المحاضرة
 */
router.patch(
  '/:lectureId/status',
  authMiddleware,
  lectureController.changeLectureStatus
);

export default router;