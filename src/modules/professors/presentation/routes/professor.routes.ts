/**
 * ================================================================
 * 📌 Routes الدكاترة
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { ProfessorController } from '../controllers/professor.controller';
import { ProfessorService } from '../../application/services/professor.service';
import { ProfessorRepositoryImpl } from '../../infrastructure/repositories/professor.repository.impl';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const professorRepository = new ProfessorRepositoryImpl();
const professorService = new ProfessorService(professorRepository);
const professorController = new ProfessorController(professorService);

// ================================================================
// 📌 Routes
// ================================================================

/**
 * GET /api/professors
 * الحصول على قائمة الدكاترة
 */
router.get(
  '/',
  authMiddleware,
  professorController.getProfessors
);

/**
 * POST /api/professors
 * إنشاء دكتور جديد (للأدمن)
 */
router.post(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  professorController.createProfessor
);

/**
 * GET /api/professors/:professorId
 * الحصول على دكتور بواسطة ID
 */
router.get(
  '/:professorId',
  authMiddleware,
  professorController.getProfessor
);

/**
 * PUT /api/professors/:professorId
 * تحديث دكتور
 */
router.put(
  '/:professorId',
  authMiddleware,
  professorController.updateProfessor
);

/**
 * DELETE /api/professors/:professorId
 * حذف دكتور (للأدمن)
 */
router.delete(
  '/:professorId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  professorController.deleteProfessor
);

export default router;