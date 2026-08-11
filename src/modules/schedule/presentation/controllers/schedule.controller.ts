/**
 * ================================================================
 * 📌 Controller الجدول الدراسي
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { ScheduleService } from '../../application/services/schedule.service';
import { GetSchedulesUseCase } from '../../application/usecases/get-schedules.usecase';
import { CreateScheduleUseCase } from '../../application/usecases/create-schedule.usecase';
import { UpdateScheduleUseCase } from '../../application/usecases/update-schedule.usecase';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

/**
 * واجهة الـ Request مع userId
 */
interface AuthRequest extends Request {
  userId: string;
}

export class ScheduleController {
  constructor(
    private scheduleService: ScheduleService,
    private getSchedulesUseCase: GetSchedulesUseCase,
    private createScheduleUseCase: CreateScheduleUseCase,
    private updateScheduleUseCase: UpdateScheduleUseCase
  ) {}

  /**
   * 📌 GET /api/schedule
   * الحصول على قائمة الجدول
   */
  getSchedules = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, courseId, professorId, classroomId, semester, year, dayOfWeek, status } = req.query;

      const result = await this.getSchedulesUseCase.execute({
        filter: {
          courseId: courseId as string,
          professorId: professorId as string,
          classroomId: classroomId as string,
          semester: semester as string,
          year: year ? parseInt(year as string, 10) : undefined,
          dayOfWeek: dayOfWeek ? parseInt(dayOfWeek as string, 10) : undefined,
          status: status as string,
        },
        limit: limit ? parseInt(limit as string, 10) : 20,
        offset: offset ? parseInt(offset as string, 10) : 0,
      });

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.schedules.map((s) => s.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Schedules retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/schedule/:scheduleId
   * الحصول على جدول بواسطة ID
   */
  getSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { scheduleId } = req.params;

      const schedule = await this.scheduleService.getScheduleById(scheduleId);

      res.status(HttpStatus.OK).json(
        successResponse(schedule.toJSON(), 'Schedule retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/schedule/professor/:professorId
   * الحصول على جدول الأستاذ
   */
  getProfessorSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { professorId } = req.params;
      const { semester, year } = req.query;

      const schedules = await this.scheduleService.getProfessorSchedule(
        professorId,
        semester as string,
        year ? parseInt(year as string, 10) : undefined
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          schedules.map((s) => s.toJSON()),
          'Professor schedule retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/schedule/classroom/:classroomId
   * الحصول على جدول الفصل
   */
  getClassroomSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { classroomId } = req.params;
      const { semester, year } = req.query;

      const schedules = await this.scheduleService.getClassroomSchedule(
        classroomId,
        semester as string,
        year ? parseInt(year as string, 10) : undefined
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          schedules.map((s) => s.toJSON()),
          'Classroom schedule retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/schedule/student/:studentId
   * الحصول على جدول الطالب
   */
  getStudentSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { studentId } = req.params;
      const { semester, year } = req.query;

      const schedules = await this.scheduleService.getStudentSchedule(
        studentId,
        semester as string,
        year ? parseInt(year as string, 10) : undefined
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          schedules.map((s) => s.toJSON()),
          'Student schedule retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/schedule
   * إنشاء جدول جديد (للأدمن)
   */
  createSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const {
        courseId,
        courseCode,
        courseName,
        professorId,
        professorName,
        classroomId,
        classroomName,
        dayOfWeek,
        startTime,
        endTime,
        semester,
        year,
        color,
      } = req.body;

      const schedule = await this.createScheduleUseCase.execute({
        courseId,
        courseCode,
        courseName,
        professorId,
        professorName,
        classroomId,
        classroomName,
        dayOfWeek,
        startTime,
        endTime,
        semester,
        year,
        color,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(schedule.toJSON(), 'Schedule created successfully')
      );

      logger.info(`✅ Schedule created by admin ${authReq.userId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/schedule/:scheduleId
   * تحديث جدول
   */
  updateSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { scheduleId } = req.params;
      const {
        courseId,
        courseCode,
        courseName,
        professorId,
        professorName,
        classroomId,
        classroomName,
        dayOfWeek,
        startTime,
        endTime,
        semester,
        year,
        color,
        status,
      } = req.body;

      const schedule = await this.updateScheduleUseCase.execute({
        scheduleId,
        courseId,
        courseCode,
        courseName,
        professorId,
        professorName,
        classroomId,
        classroomName,
        dayOfWeek,
        startTime,
        endTime,
        semester,
        year,
        color,
        status,
      });

      res.status(HttpStatus.OK).json(
        successResponse(schedule.toJSON(), 'Schedule updated successfully')
      );

      logger.info(`📝 Schedule updated: ${scheduleId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/schedule/:scheduleId
   * حذف جدول (للأدمن)
   */
  deleteSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { scheduleId } = req.params;

      await this.scheduleService.deleteSchedule(scheduleId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Schedule deleted successfully')
      );

      logger.info(`🗑️ Schedule deleted: ${scheduleId}`);
    } catch (error) {
      next(error);
    }
  };
}