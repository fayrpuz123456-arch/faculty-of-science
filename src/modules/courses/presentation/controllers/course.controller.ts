/**
 * ================================================================
 * 📌 Controller المقررات
 * ================================================================
 * Clean Architecture - Presentation Layer
 */

import { Request, Response, NextFunction } from 'express';
import { CourseService } from '../../application/services/course.service';
import { GetCoursesUseCase } from '../../application/usecases/get-courses.usecase';
import { CreateCourseUseCase } from '../../application/usecases/create-course.usecase';
import { UpdateCourseUseCase } from '../../application/usecases/update-course.usecase';
import { successResponse, paginatedResponse } from '../../../../shared/dto/api-response.dto';
import { HttpStatus } from '../../../../core/constants';
import { logger } from '../../../../core/logger';
import { UserRole } from '../../../../core/constants';

export class CourseController {
  constructor(
    private courseService: CourseService,
    private getCoursesUseCase: GetCoursesUseCase,
    private createCourseUseCase: CreateCourseUseCase,
    private updateCourseUseCase: UpdateCourseUseCase
  ) {}

  /**
   * 📌 GET /api/courses
   * الحصول على قائمة المقررات
   * ✅ يدعم studentId لإضافة isRegistered
   */
  getCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset, departmentId, level, status, search, studentId } = req.query;

      let courses: any[];
      let total: number;

      // ✅ إذا تم تمرير studentId، جلب المقررات مع حالة التسجيل
      if (studentId) {
        // جلب جميع المقررات
        const allCourses = await this.getCoursesUseCase.execute({
          filter: {
            departmentId: departmentId as string,
            level: level as string,
            status: status as string,
            search: search as string,
          },
          limit: limit ? parseInt(limit as string, 10) : 20,
          offset: offset ? parseInt(offset as string, 10) : 0,
        });

        // ✅ جلب مقررات الطالب المسجلة
        const registeredCourses = await this.courseService.getStudentCourses(studentId as string);
        const registeredIds = new Set(registeredCourses.map(c => c.id));

        // ✅ إضافة isRegistered إلى كل مقرر
        courses = allCourses.courses.map(course => {
          const courseData = course.toJSON();
          return {
            ...courseData,
            isRegistered: registeredIds.has(course.id),
          };
        });

        total = allCourses.total;
      } else {
        // ✅ بدون studentId، جلب المقررات بدون isRegistered
        const result = await this.getCoursesUseCase.execute({
          filter: {
            departmentId: departmentId as string,
            level: level as string,
            status: status as string,
            search: search as string,
          },
          limit: limit ? parseInt(limit as string, 10) : 20,
          offset: offset ? parseInt(offset as string, 10) : 0,
        });

        courses = result.courses.map(c => c.toJSON());
        total = result.total;
      }

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          courses,
          total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Courses retrieved successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/courses/:courseId
   * الحصول على مقرر بواسطة ID
   */
  getCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;

      const course = await this.courseService.getCourseById(courseId);

      res.status(HttpStatus.OK).json(
        successResponse(course.toJSON(), 'Course retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/courses/code/:code
   * الحصول على مقرر بواسطة الكود
   */
  getCourseByCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { code } = req.params;

      const course = await this.courseService.getCourseByCode(code);

      res.status(HttpStatus.OK).json(
        successResponse(course.toJSON(), 'Course retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 POST /api/courses
   * إنشاء مقرر جديد (للأدمن)
   */
  createCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        code,
        name,
        description,
        credits,
        departmentId,
        departmentName,
        level,
        prerequisites,
        learningOutcomes,
        syllabus,
      } = req.body;

      const course = await this.createCourseUseCase.execute({
        code,
        name,
        description,
        credits,
        departmentId,
        departmentName,
        level,
        prerequisites,
        learningOutcomes,
        syllabus,
      });

      const adminId = (req as any).userId || 'unknown';

      res.status(HttpStatus.CREATED).json(
        successResponse(course.toJSON(), 'Course created successfully')
      );

      logger.info(`✅ Course created: ${code} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 PUT /api/courses/:courseId
   * تحديث مقرر
   */
  updateCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const {
        name,
        description,
        credits,
        departmentId,
        departmentName,
        level,
        prerequisites,
        learningOutcomes,
        syllabus,
        status,
      } = req.body;

      const course = await this.updateCourseUseCase.execute({
        courseId,
        name,
        description,
        credits,
        departmentId,
        departmentName,
        level,
        prerequisites,
        learningOutcomes,
        syllabus,
        status,
      });

      res.status(HttpStatus.OK).json(
        successResponse(course.toJSON(), 'Course updated successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`📝 Course updated: ${courseId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 DELETE /api/courses/:courseId
   * حذف مقرر (للأدمن)
   */
  deleteCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;

      await this.courseService.deleteCourse(courseId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Course deleted successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`🗑️ Course deleted: ${courseId} by admin ${adminId}`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * 📌 GET /api/courses/search
   * البحث عن مقررات
   */
  searchCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q, limit, offset } = req.query;

      const result = await this.courseService.searchCourses(
        q as string,
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0
      );

      res.status(HttpStatus.OK).json(
        paginatedResponse(
          result.courses.map((c) => c.toJSON()),
          result.total,
          parseInt(limit as string) || 20,
          parseInt(offset as string) || 0,
          'Courses found successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  // ================================================================
  // ✅ دوال تسجيل المقررات (NEW)
  // ================================================================

  /**
   * ✅ POST /api/courses/:courseId/register
   * تسجيل طالب في مقرر (لأدمن والدكاترة والمشرفين فقط)
   */
  registerCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const { studentId } = req.body;

      // ✅ التحقق من صلاحية المستخدم
      const userRole = (req as any).role;
      const allowedRoles = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PROFESSOR, UserRole.SUPERVISOR];

      if (!allowedRoles.includes(userRole as UserRole)) {
        res.status(HttpStatus.FORBIDDEN).json({
          status: HttpStatus.FORBIDDEN,
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: 'Only admins, professors, and supervisors can register students',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      await this.courseService.registerCourse(courseId, studentId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Student registered to course successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`✅ Student ${studentId} registered to course ${courseId} by ${adminId} (${userRole})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * ✅ DELETE /api/courses/:courseId/register
   * إلغاء تسجيل طالب من مقرر (لأدمن والدكاترة والمشرفين فقط)
   */
  unregisterCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const { studentId } = req.body;

      // ✅ التحقق من صلاحية المستخدم
      const userRole = (req as any).role;
      const allowedRoles = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PROFESSOR, UserRole.SUPERVISOR];

      if (!allowedRoles.includes(userRole as UserRole)) {
        res.status(HttpStatus.FORBIDDEN).json({
          status: HttpStatus.FORBIDDEN,
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: 'Only admins, professors, and supervisors can unregister students',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      await this.courseService.unregisterCourse(courseId, studentId);

      res.status(HttpStatus.OK).json(
        successResponse(null, 'Student unregistered from course successfully')
      );

      const adminId = (req as any).userId || 'unknown';
      logger.info(`✅ Student ${studentId} unregistered from course ${courseId} by ${adminId} (${userRole})`);
    } catch (error) {
      next(error);
    }
  };

  /**
   * ✅ GET /api/courses/:courseId/registered/:studentId
   * التحقق من تسجيل طالب في مقرر
   */
  isStudentRegistered = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId, studentId } = req.params;

      const isRegistered = await this.courseService.isStudentRegistered(courseId, studentId);

      res.status(HttpStatus.OK).json(
        successResponse({ isRegistered }, 'Student registration status retrieved')
      );
    } catch (error) {
      next(error);
    }
  };
}