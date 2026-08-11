/**
 * ================================================================
 * 📌 خدمة المقررات
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { ICourseRepository, CourseFilter } from '../../domain/repositories/course.repository';
import { CourseEntity } from '../../domain/entities/course.entity';
import { logger } from '../../../../core/logger';

export interface CreateCourseInput {
  code: string;
  name: string;
  description?: string;
  credits: number;
  departmentId: string;
  departmentName: string;
  level?: 'undergraduate' | 'graduate' | 'phd';
  prerequisites?: string[];
  learningOutcomes?: string[];
  syllabus?: string;
}

export interface UpdateCourseInput {
  name?: string;
  description?: string;
  credits?: number;
  departmentId?: string;
  departmentName?: string;
  level?: 'undergraduate' | 'graduate' | 'phd';
  prerequisites?: string[];
  learningOutcomes?: string[];
  syllabus?: string;
  status?: 'active' | 'inactive' | 'archived';
}

export class CourseService {
  constructor(private courseRepository: ICourseRepository) {}

  async getCourseById(id: string): Promise<CourseEntity> {
    const course = await this.courseRepository.findById(id);
    if (!course) {
      throw new Error('Course not found');
    }
    return new CourseEntity(course);
  }

  async getCourseByCode(code: string): Promise<CourseEntity> {
    const course = await this.courseRepository.findByCode(code);
    if (!course) {
      throw new Error('Course not found');
    }
    return new CourseEntity(course);
  }

  async getCourses(
    filter?: CourseFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ courses: CourseEntity[]; total: number }> {
    const result = await this.courseRepository.findAll(filter, limit, offset);
    return {
      courses: result.courses.map((c) => new CourseEntity(c)),
      total: result.total,
    };
  }

  async createCourse(input: CreateCourseInput): Promise<CourseEntity> {
    // التحقق من وجود المقرر
    const exists = await this.courseRepository.exists(input.code);
    if (exists) {
      throw new Error('Course code already exists');
    }

    const course = await this.courseRepository.create({
      code: input.code,
      name: input.name,
      description: input.description,
      credits: input.credits,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      level: input.level || 'undergraduate',
      prerequisites: input.prerequisites,
      learningOutcomes: input.learningOutcomes,
      syllabus: input.syllabus,
      status: 'active',
    });

    logger.info(`✅ Course created: ${input.code} (${input.name})`);
    return new CourseEntity(course);
  }

  async updateCourse(id: string, input: UpdateCourseInput): Promise<CourseEntity> {
    const course = await this.courseRepository.update(id, {
      name: input.name,
      description: input.description,
      credits: input.credits,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      level: input.level,
      prerequisites: input.prerequisites,
      learningOutcomes: input.learningOutcomes,
      syllabus: input.syllabus,
      status: input.status,
    });

    logger.info(`📝 Course updated: ${course.code}`);
    return new CourseEntity(course);
  }

  async deleteCourse(id: string): Promise<void> {
    const course = await this.courseRepository.findById(id);
    if (!course) {
      throw new Error('Course not found');
    }

    await this.courseRepository.delete(id);
    logger.info(`🗑️ Course deleted: ${course.code}`);
  }

  async changeCourseStatus(id: string, status: string): Promise<CourseEntity> {
    const course = await this.courseRepository.changeStatus(id, status);
    logger.info(`📌 Course status changed: ${course.code} -> ${status}`);
    return new CourseEntity(course);
  }

  async searchCourses(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ courses: CourseEntity[]; total: number }> {
    const result = await this.courseRepository.search(query, limit, offset);
    return {
      courses: result.courses.map((c) => new CourseEntity(c)),
      total: result.total,
    };
  }

  async countCourses(filter?: CourseFilter): Promise<number> {
    return this.courseRepository.count(filter);
  }

  // ================================================================
  // ✅ دوال تسجيل المقررات (NEW)
  // ================================================================

  /**
   * ✅ تسجيل طالب في مقرر
   */
  async registerCourse(courseId: string, studentId: string): Promise<void> {
    // التحقق من وجود المقرر
    const course = await this.courseRepository.findById(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    // التحقق من التسجيل المسبق
    const isRegistered = await this.courseRepository.isStudentRegistered(courseId, studentId);
    if (isRegistered) {
      throw new Error('Student already registered in this course');
    }

    await this.courseRepository.registerCourse(courseId, studentId);
    logger.info(`✅ Student ${studentId} registered to course ${courseId} (${course.code})`);
  }

  /**
   * ✅ إلغاء تسجيل طالب من مقرر
   */
  async unregisterCourse(courseId: string, studentId: string): Promise<void> {
    // التحقق من التسجيل
    const isRegistered = await this.courseRepository.isStudentRegistered(courseId, studentId);
    if (!isRegistered) {
      throw new Error('Student is not registered in this course');
    }

    await this.courseRepository.unregisterCourse(courseId, studentId);
    logger.info(`✅ Student ${studentId} unregistered from course ${courseId}`);
  }

  /**
   * ✅ التحقق من تسجيل طالب في مقرر
   */
  async isStudentRegistered(courseId: string, studentId: string): Promise<boolean> {
    return this.courseRepository.isStudentRegistered(courseId, studentId);
  }

  // ================================================================
  // ✅ جلب مقررات الطالب المسجلة (NEW)
  // ================================================================

  /**
   * ✅ جلب مقررات الطالب المسجلة
   */
  async getStudentCourses(studentId: string): Promise<CourseEntity[]> {
    // جلب معرفات المقررات المسجلة من الـ Repository
    const courseIds = await this.courseRepository.getStudentCourseIds(studentId);

    // جلب تفاصيل كل مقرر
    const courses: CourseEntity[] = [];
    for (const id of courseIds) {
      const course = await this.courseRepository.findById(id);
      if (course) {
        courses.push(new CourseEntity(course));
      }
    }

    logger.info(`✅ Retrieved ${courses.length} registered courses for student ${studentId}`);
    return courses;
  }
}