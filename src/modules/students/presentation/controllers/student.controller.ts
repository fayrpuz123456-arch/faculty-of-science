/**
 * ================================================================
 * 📌 Controller الطلاب
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { StudentService } from '../../application/services/student.service';
import { GetStudentsUseCase } from '../../application/usecases/get-students.usecase';
import { CreateStudentUseCase } from '../../application/usecases/create-student.usecase';
import { UpdateStudentUseCase } from '../../application/usecases/update-student.usecase';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class StudentController {
  constructor(
    private studentService: StudentService,
    private getStudentsUseCase: GetStudentsUseCase,
    private createStudentUseCase: CreateStudentUseCase,
    private updateStudentUseCase: UpdateStudentUseCase
  ) {}

  /**
   * 📌 GET /api/students
   * الحصول على قائمة الطلاب
   */
  getStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, departmentId, programId, status, search } = req.query;

      const result = await this.getStudentsUseCase.execute({
        filter: {
          departmentId: departmentId as string,
          programId: programId as string,
          status: status as string,
          search: search as string,
        },
        limit: limit ? parseInt(limit as string, 10) : 20,
        offset: offset ? parseInt(offset as string, 10) : 0,
      });

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.students.map((s) => s.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Students retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/students/:studentId
   * الحصول على طالب بواسطة ID
   */
  getStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;

      const student = await this.studentService.getStudentById(studentId);

      res.status(HttpStatus.OK).json(
        successResponse(student.toJSON(), 'Student retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/students
   * إنشاء طالب جديد (للأدمن)
   */
  createStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const {
        email,
        firstName,
        lastName,
        studentId,
        phoneNumber,
        programId,
        programName,
        departmentId,
        departmentName,
        password,
      } = req.body;

      const student = await this.createStudentUseCase.execute({
        email,
        firstName,
        lastName,
        studentId,
        phoneNumber,
        programId,
        programName,
        departmentId,
        departmentName,
        password,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(
          student.toJSON(),
          'Student created successfully'
        )
      );

      logger.info(`✅ Student created: ${studentId} by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/students/:studentId
   * تحديث طالب
   */
  updateStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;
      const { firstName, lastName, phoneNumber, programId, programName, departmentId, departmentName, status, gpa } = req.body;

      const student = await this.updateStudentUseCase.execute({
        studentId,
        firstName,
        lastName,
        phoneNumber,
        programId,
        programName,
        departmentId,
        departmentName,
        status,
        gpa,
      });

      res.status(HttpStatus.OK).json(
        successResponse(student.toJSON(), 'Student updated successfully')
      );

      logger.info(`📝 Student updated: ${studentId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/students/:studentId
   * حذف طالب (للأدمن)
   */
  deleteStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;

      await this.studentService.deleteStudent(studentId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Student deleted successfully')
      );

      logger.info(`🗑️ Student deleted: ${studentId}`);
    } catch (error) {
      next(error);
    }
  };
}