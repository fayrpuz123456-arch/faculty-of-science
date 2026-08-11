/**
 * ================================================================
 * 📌 Routes الطلاب
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { StudentService } from '../../application/services/student.service';
import { GetStudentsUseCase } from '../../application/usecases/get-students.usecase';
import { CreateStudentUseCase } from '../../application/usecases/create-student.usecase';
import { UpdateStudentUseCase } from '../../application/usecases/update-student.usecase';
import { StudentRepositoryImpl } from '../../infrastructure/repositories/student.repository.impl';
import { UserService } from '../../../users/application/services/user.service';
import { UserRepositoryImpl } from '../../../users/infrastructure/repositories/user.repository.impl';
import { validateCreateStudent, validateUpdateStudent, validateStudentId } from '../validators/student.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const userRepository = new UserRepositoryImpl();
const userService = new UserService(userRepository);
const studentRepository = new StudentRepositoryImpl();
const studentService = new StudentService(studentRepository, userService);

const getStudentsUseCase = new GetStudentsUseCase(studentService);
const createStudentUseCase = new CreateStudentUseCase(studentService);
const updateStudentUseCase = new UpdateStudentUseCase(studentService);

const studentController = new StudentController(
  studentService,
  getStudentsUseCase,
  createStudentUseCase,
  updateStudentUseCase
);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/students
 * الحصول على قائمة الطلاب
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.PROFESSOR]),
  studentController.getStudents
);

/**
 * GET /api/students/:studentId
 * الحصول على طالب بواسطة ID
 */
router.get(
  '/:studentId',
  authMiddleware,
  validateStudentId,
  studentController.getStudent
);

/**
 * POST /api/students
 * إنشاء طالب جديد (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateCreateStudent,
  studentController.createStudent
);

/**
 * PUT /api/students/:studentId
 * تحديث طالب
 */
router.put(
  '/:studentId',
  authMiddleware,
  validateStudentId,
  validateUpdateStudent,
  studentController.updateStudent
);

/**
 * DELETE /api/students/:studentId
 * حذف طالب (للأدمن)
 */
router.delete(
  '/:studentId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateStudentId,
  studentController.deleteStudent
);

export default router;