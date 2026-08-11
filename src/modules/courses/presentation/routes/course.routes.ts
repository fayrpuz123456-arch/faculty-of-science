/**
 * ================================================================
 * 📌 Routes المقررات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { CourseController } from '../controllers/course.controller';
import { CourseService } from '../../application/services/course.service';
import { GetCoursesUseCase } from '../../application/usecases/get-courses.usecase';
import { CreateCourseUseCase } from '../../application/usecases/create-course.usecase';
import { UpdateCourseUseCase } from '../../application/usecases/update-course.usecase';
import { CourseRepositoryImpl } from '../../infrastructure/repositories/course.repository.impl';
import {
  validateCreateCourse,
  validateUpdateCourse,
  validateCourseId,
  validateRegisterCourse,
  validateUnregisterCourse
} from '../validators/course.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const courseRepository = new CourseRepositoryImpl();
const courseService = new CourseService(courseRepository);

const getCoursesUseCase = new GetCoursesUseCase(courseService);
const createCourseUseCase = new CreateCourseUseCase(courseService);
const updateCourseUseCase = new UpdateCourseUseCase(courseService);

const courseController = new CourseController(
  courseService,
  getCoursesUseCase,
  createCourseUseCase,
  updateCourseUseCase
);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/courses
 * الحصول على قائمة المقررات
 */
router.get(
  '/',
  authMiddleware,
  courseController.getCourses
);

/**
 * GET /api/courses/search
 * البحث عن مقررات
 */
router.get(
  '/search',
  authMiddleware,
  courseController.searchCourses
);

/**
 * GET /api/courses/code/:code
 * الحصول على مقرر بواسطة الكود
 */
router.get(
  '/code/:code',
  authMiddleware,
  courseController.getCourseByCode
);

/**
 * GET /api/courses/:courseId
 * الحصول على مقرر بواسطة ID
 */
router.get(
  '/:courseId',
  authMiddleware,
  validateCourseId,
  courseController.getCourse
);

/**
 * POST /api/courses
 * إنشاء مقرر جديد (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateCreateCourse,
  courseController.createCourse
);

// ✅ NEW: تسجيل طالب في مقرر
/**
 * POST /api/courses/:courseId/register
 * تسجيل طالب في مقرر
 */
router.post(
  '/:courseId/register',
  authMiddleware,
  validateCourseId,
  validateRegisterCourse,
  courseController.registerCourse
);

// ✅ NEW: إلغاء تسجيل طالب من مقرر
/**
 * DELETE /api/courses/:courseId/register
 * إلغاء تسجيل طالب من مقرر
 */
router.delete(
  '/:courseId/register',
  authMiddleware,
  validateCourseId,
  validateUnregisterCourse,
  courseController.unregisterCourse
);

// ✅ NEW: التحقق من تسجيل طالب في مقرر
/**
 * GET /api/courses/:courseId/registered/:studentId
 * التحقق من تسجيل طالب في مقرر
 */
router.get(
  '/:courseId/registered/:studentId',
  authMiddleware,
  validateCourseId,
  courseController.isStudentRegistered
);

/**
 * PUT /api/courses/:courseId
 * تحديث مقرر
 */
router.put(
  '/:courseId',
  authMiddleware,
  validateCourseId,
  validateUpdateCourse,
  courseController.updateCourse
);

/**
 * DELETE /api/courses/:courseId
 * حذف مقرر (للأدمن)
 */
router.delete(
  '/:courseId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateCourseId,
  courseController.deleteCourse
);

export default router;