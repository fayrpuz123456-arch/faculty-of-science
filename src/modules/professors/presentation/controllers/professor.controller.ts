/**
 * ================================================================
 * 📌 Controller الدكاترة
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { ProfessorService } from '../../application/services/professor.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

export class ProfessorController {
  constructor(private professorService: ProfessorService) {}

  /**
   * 📌 GET /api/professors
   * الحصول على قائمة الدكاترة
   */
  getProfessors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, departmentId, status, search } = req.query;

      const result = await this.professorService.getProfessors(
        {
          departmentId: departmentId as string,
          status: status as string,
          search: search as string,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.professors.map((p) => p.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Professors retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/professors/:professorId
   * الحصول على دكتور بواسطة ID
   */
  getProfessor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { professorId } = req.params;

      const professor = await this.professorService.getProfessorById(professorId);

      res.status(HttpStatus.OK).json(
        successResponse(professor.toJSON(), 'Professor retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/professors
   * إنشاء دكتور جديد
   */
  createProfessor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        userId,
        employeeId,
        firstName,
        lastName,
        email,
        phoneNumber,
        departmentId,
        departmentName,
        academicRank,
        specialization,
        office,
      } = req.body;

      const professor = await this.professorService.createProfessor({
        userId,
        employeeId,
        firstName,
        lastName,
        email,
        phoneNumber,
        departmentId,
        departmentName,
        academicRank,
        specialization,
        office,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(professor.toJSON(), 'Professor created successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`✅ Professor created: ${employeeId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/professors/:professorId
   * تحديث دكتور
   */
  updateProfessor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { professorId } = req.params;
      const {
        firstName,
        lastName,
        email,
        phoneNumber,
        departmentId,
        departmentName,
        academicRank,
        specialization,
        office,
        status,
      } = req.body;

      const professor = await this.professorService.updateProfessor(professorId, {
        firstName,
        lastName,
        email,
        phoneNumber,
        departmentId,
        departmentName,
        academicRank,
        specialization,
        office,
        status,
      });

      res.status(HttpStatus.OK).json(
        successResponse(professor.toJSON(), 'Professor updated successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`📝 Professor updated: ${professorId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/professors/:professorId
   * حذف دكتور
   */
  deleteProfessor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { professorId } = req.params;

      await this.professorService.deleteProfessor(professorId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Professor deleted successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`🗑️ Professor deleted: ${professorId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };
}