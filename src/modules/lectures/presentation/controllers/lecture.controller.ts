/**
 * ================================================================
 * 📌 Controller المحاضرات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { LectureService } from '../../application/services/lecture.service';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';

export class LectureController {
  constructor(private lectureService: LectureService) {}

  /**
   * 📌 GET /api/lectures
   * الحصول على قائمة المحاضرات
   */
  getLectures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, courseId, professorId, classroomId, status, fromDate, toDate, semester, year } = req.query;

      const result = await this.lectureService.getLectures(
        {
          courseId: courseId as string,
          professorId: professorId as string,
          classroomId: classroomId as string,
          status: status as string,
          semester: semester as string,
          year: year ? parseInt(year as string, 10) : undefined,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        },
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.lectures.map((l) => l.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Lectures retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/lectures/upcoming
   * الحصول على المحاضرات القادمة
   */
  getUpcomingLectures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, courseId, professorId, classroomId } = req.query;

      const lectures = await this.lectureService.getUpcomingLectures(
        {
          courseId: courseId as string,
          professorId: professorId as string,
          classroomId: classroomId as string,
        },
        limit ? parseInt(limit as string, 10) : 10
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          lectures.map((l) => l.toJSON()),
          lectures.length > 0 ? 'Upcoming lectures retrieved successfully' : 'No upcoming lectures found'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/lectures/today
   * الحصول على محاضرات اليوم
   */
  getTodayLectures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId, professorId, classroomId, status } = req.query;

      const lectures = await this.lectureService.getTodayLectures({
        courseId: courseId as string,
        professorId: professorId as string,
        classroomId: classroomId as string,
        status: status as string,
      });

      res.status(HttpStatus.OK).json(
        successResponse(
          lectures.map((l) => l.toJSON()),
          lectures.length > 0 ? 'Today\'s lectures retrieved successfully' : 'No lectures today'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/lectures/professor/:professorId
   * الحصول على محاضرات الدكتور
   */
  getProfessorLectures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { professorId } = req.params;
      const { status, fromDate, toDate } = req.query;

      const lectures = await this.lectureService.getLecturesByProfessor(
        professorId,
        {
          status: status as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        }
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          lectures.map((l) => l.toJSON()),
          'Professor lectures retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/lectures/course/:courseId
   * الحصول على محاضرات المقرر
   */
  getCourseLectures = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const { status, fromDate, toDate } = req.query;

      const lectures = await this.lectureService.getLecturesByCourse(
        courseId,
        {
          status: status as string,
          fromDate: fromDate ? new Date(fromDate as string) : undefined,
          toDate: toDate ? new Date(toDate as string) : undefined,
        }
      );

      res.status(HttpStatus.OK).json(
        successResponse(
          lectures.map((l) => l.toJSON()),
          'Course lectures retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/lectures/:lectureId
   * الحصول على محاضرة بواسطة ID
   */
  getLecture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { lectureId } = req.params;

      const lecture = await this.lectureService.getLectureById(lectureId);

      res.status(HttpStatus.OK).json(
        successResponse(lecture.toJSON(), 'Lecture retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/lectures
   * إنشاء محاضرة جديدة (للأدمن)
   */
  createLecture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        courseId,
        courseName,
        courseCode,
        professorId,
        professorName,
        classroomId,
        classroomName,
        title,
        description,
        date,
        startTime,
        endTime,
        dayOfWeek,
        semester,
        year,
      } = req.body;

      const lecture = await this.lectureService.createLecture({
        courseId,
        courseName,
        courseCode,
        professorId,
        professorName,
        classroomId,
        classroomName,
        title,
        description,
        date: new Date(date),
        startTime,
        endTime,
        dayOfWeek,
        semester,
        year,
      });

      res.status(HttpStatus.CREATED).json(
        successResponse(lecture.toJSON(), 'Lecture created successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`✅ Lecture created: ${title} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/lectures/:lectureId
   * تحديث محاضرة
   */
  updateLecture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { lectureId } = req.params;
      const {
        title,
        description,
        date,
        startTime,
        endTime,
        classroomId,
        classroomName,
        status,
        isActive,
      } = req.body;

      const lecture = await this.lectureService.updateLecture(lectureId, {
        title,
        description,
        date: date ? new Date(date) : undefined,
        startTime,
        endTime,
        classroomId,
        classroomName,
        status,
        isActive,
      });

      res.status(HttpStatus.OK).json(
        successResponse(lecture.toJSON(), 'Lecture updated successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`📝 Lecture updated: ${lectureId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/lectures/:lectureId
   * حذف محاضرة
   */
  deleteLecture = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { lectureId } = req.params;

      await this.lectureService.deleteLecture(lectureId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Lecture deleted successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`🗑️ Lecture deleted: ${lectureId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PATCH /api/lectures/:lectureId/status
   * تغيير حالة المحاضرة
   */
  changeLectureStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { lectureId } = req.params;
      const { status } = req.body;

      if (!status) {
        res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'Status is required',
        });
        return;
      }

      const lecture = await this.lectureService.changeLectureStatus(lectureId, status);

      res.status(HttpStatus.OK).json(
        successResponse(lecture.toJSON(), 'Lecture status changed successfully')
      );

      logger.info(`📌 Lecture status changed: ${lectureId} -> ${status}`);
    } catch (error) {
      next(error);
    }
  };
}