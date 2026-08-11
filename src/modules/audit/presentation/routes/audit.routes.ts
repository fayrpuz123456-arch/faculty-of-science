/**
 * ================================================================
 * 📌 Routes سجلات التدقيق
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Router } from 'express';
import { AuditController } from '../controllers/audit.controller';
import { AuditService } from '../../application/services/audit.service';
import { AuditLogRepositoryImpl } from '../../infrastructure/repositories/audit-log.repository.impl';
import { validateLogId, validateUserId } from '../validators/audit.validators';
import { authMiddleware, checkRole } from '../../../../core/middlewares/auth.middleware';
import { UserRole } from '../../../../core/constants';

const router = Router();

// تهيئة الـ Dependencies
const auditLogRepository = new AuditLogRepositoryImpl();
const auditService = new AuditService(auditLogRepository);
const auditController = new AuditController(auditService);

// ================================================================
// 📌 Routes (Admin Only)
// ================================================================

/**
 * GET /api/audit
 * الحصول على قائمة سجلات التدقيق (للأدمن فقط)
 */
router.get(
  '/',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  auditController.getLogs
);

/**
 * GET /api/audit/stats/actions
 * الحصول على إحصائيات الإجراءات (للأدمن فقط)
 */
router.get(
  '/stats/actions',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  auditController.getActionsStats
);

/**
 * GET /api/audit/stats/resources
 * الحصول على إحصائيات الموارد (للأدمن فقط)
 */
router.get(
  '/stats/resources',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  auditController.getResourcesStats
);

/**
 * GET /api/audit/user/:userId
 * الحصول على سجلات التدقيق لمستخدم (للأدمن فقط)
 */
router.get(
  '/user/:userId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateUserId,
  auditController.getUserLogs
);

/**
 * GET /api/audit/:logId
 * الحصول على سجل تدقيق بواسطة ID (للأدمن فقط)
 */
router.get(
  '/:logId',
  authMiddleware,
  checkRole([UserRole.SUPER_ADMIN, UserRole.ADMIN]),
  validateLogId,
  auditController.getLog
);

export default router;