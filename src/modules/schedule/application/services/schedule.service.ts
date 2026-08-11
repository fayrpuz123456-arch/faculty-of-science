/**
 * ================================================================
 * 📌 خدمة الجدول الدراسي
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IScheduleRepository, ScheduleFilter } from '../../domain/repositories/schedule.repository';
import { ScheduleEntity } from '../../domain/entities/schedule.entity';
import { logger } from '../../../../core/logger';
import { CourseRepositoryImpl } from '../../../courses/infrastructure/repositories/course.repository.impl';

export interface CreateScheduleInput {
  courseId: string;
  courseCode: string;
  courseName: string;
  professorId: string;
  professorName: string;
  classroomId: string;
  classroomName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  semester: string;
  year: number;
  color?: string;
}

export interface UpdateScheduleInput {
  courseId?: string;
  courseCode?: string;
  courseName?: string;
  professorId?: string;
  professorName?: string;
  classroomId?: string;
  classroomName?: string;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
  semester?: string;
  year?: number;
  color?: string;
  status?: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

export class ScheduleService {
  constructor(
    private scheduleRepository: IScheduleRepository,
    private courseRepository: CourseRepositoryImpl // ✅ إضافة CourseRepository
  ) {}

  async getScheduleById(id: string): Promise<ScheduleEntity> {
    const schedule = await this.scheduleRepository.findById(id);
    if (!schedule) {
      throw new Error('Schedule not found');
    }
    return new ScheduleEntity(schedule);
  }

  async getSchedules(
    filter?: ScheduleFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ schedules: ScheduleEntity[]; total: number }> {
    const result = await this.scheduleRepository.findAll(filter, limit, offset);
    return {
      schedules: result.schedules.map((s) => new ScheduleEntity(s)),
      total: result.total,
    };
  }

  async getProfessorSchedule(
    professorId: string,
    semester?: string,
    year?: number
  ): Promise<ScheduleEntity[]> {
    const schedules = await this.scheduleRepository.findByProfessor(professorId, semester, year);
    return schedules.map((s) => new ScheduleEntity(s));
  }

  async getClassroomSchedule(
    classroomId: string,
    semester?: string,
    year?: number
  ): Promise<ScheduleEntity[]> {
    const schedules = await this.scheduleRepository.findByClassroom(classroomId, semester, year);
    return schedules.map((s) => new ScheduleEntity(s));
  }

  /**
   * 📌 الحصول على جدول الطالب (المقررات المسجلة فقط)
   */
  async getStudentSchedule(
    studentId: string,
    semester?: string,
    year?: number
  ): Promise<ScheduleEntity[]> {
    try {
      logger.info(`📅 Getting student schedule for: ${studentId}`);

      // ✅ 1. جلب المقررات المسجلة للطالب
      const enrolledCourses = await this.courseRepository.findByStudent(studentId);
      const courseIds = enrolledCourses.map((course) => course.id);

      if (courseIds.length === 0) {
        logger.info(`📅 No enrolled courses found for student: ${studentId}`);
        return [];
      }

      logger.info(`📅 Found ${courseIds.length} enrolled courses for student ${studentId}`);

      // ✅ 2. جلب الجداول لهذه المقررات
      const schedules = await this.scheduleRepository.findByCourseIds(
        courseIds,
        semester,
        year
      );

      logger.info(`📅 Found ${schedules.length} schedules for student ${studentId}`);
      return schedules.map((s) => new ScheduleEntity(s));
    } catch (error) {
      logger.error(`❌ Error getting student schedule: ${error}`);
      throw error;
    }
  }

  /**
   * 📌 جلب الجداول حسب قائمة معرفات المقررات
   */
  async getSchedulesByCourseIds(
    courseIds: string[],
    semester?: string,
    year?: number
  ): Promise<ScheduleEntity[]> {
    try {
      if (!courseIds || courseIds.length === 0) {
        logger.info('📅 No course IDs provided, returning empty array');
        return [];
      }

      logger.info(`📅 Getting schedules for ${courseIds.length} courses`);

      const schedules = await this.scheduleRepository.findByCourseIds(
        courseIds,
        semester,
        year
      );

      logger.info(`📅 Found ${schedules.length} schedules for the given courses`);
      return schedules.map((s) => new ScheduleEntity(s));
    } catch (error) {
      logger.error(`❌ Error getting schedules by course IDs: ${error}`);
      throw error;
    }
  }

  async createSchedule(input: CreateScheduleInput): Promise<ScheduleEntity> {
    // التحقق من وجود تعارض مع الأستاذ
    const professorConflict = await this.scheduleRepository.checkConflict(
      input.professorId,
      input.dayOfWeek,
      input.startTime,
      input.endTime
    );

    if (professorConflict) {
      throw new Error('Professor has a conflict at this time');
    }

    // التحقق من وجود تعارض مع الفصل
    const classroomConflict = await this.scheduleRepository.checkClassroomConflict(
      input.classroomId,
      input.dayOfWeek,
      input.startTime,
      input.endTime
    );

    if (classroomConflict) {
      throw new Error('Classroom is already booked at this time');
    }

    const schedule = await this.scheduleRepository.create({
      courseId: input.courseId,
      courseCode: input.courseCode,
      courseName: input.courseName,
      professorId: input.professorId,
      professorName: input.professorName,
      classroomId: input.classroomId,
      classroomName: input.classroomName,
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      semester: input.semester,
      year: input.year,
      color: input.color,
      status: 'scheduled',
    });

    const dayNames = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
    const dayName = dayNames[input.dayOfWeek] || 'غير معروف';

    logger.info(`✅ Schedule created: ${input.courseCode} - ${dayName}`);
    return new ScheduleEntity(schedule);
  }

  async updateSchedule(id: string, input: UpdateScheduleInput): Promise<ScheduleEntity> {
    if (input.dayOfWeek !== undefined || input.startTime || input.endTime) {
      const schedule = await this.scheduleRepository.findById(id);
      if (schedule) {
        const professorId = input.professorId || schedule.professorId;
        const classroomId = input.classroomId || schedule.classroomId;
        const dayOfWeek = input.dayOfWeek !== undefined ? input.dayOfWeek : schedule.dayOfWeek;
        const startTime = input.startTime || schedule.startTime;
        const endTime = input.endTime || schedule.endTime;

        const professorConflict = await this.scheduleRepository.checkConflict(
          professorId,
          dayOfWeek,
          startTime,
          endTime
        );

        if (professorConflict) {
          throw new Error('Professor has a conflict at this time');
        }

        const classroomConflict = await this.scheduleRepository.checkClassroomConflict(
          classroomId,
          dayOfWeek,
          startTime,
          endTime
        );

        if (classroomConflict) {
          throw new Error('Classroom is already booked at this time');
        }
      }
    }

    const schedule = await this.scheduleRepository.update(id, {
      courseId: input.courseId,
      courseCode: input.courseCode,
      courseName: input.courseName,
      professorId: input.professorId,
      professorName: input.professorName,
      classroomId: input.classroomId,
      classroomName: input.classroomName,
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      semester: input.semester,
      year: input.year,
      color: input.color,
      status: input.status,
    });

    logger.info(`📝 Schedule updated: ${schedule.courseCode}`);
    return new ScheduleEntity(schedule);
  }

  async deleteSchedule(id: string): Promise<void> {
    const schedule = await this.scheduleRepository.findById(id);
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    await this.scheduleRepository.delete(id);
    logger.info(`🗑️ Schedule deleted: ${schedule.courseCode}`);
  }

  async changeScheduleStatus(id: string, status: string): Promise<ScheduleEntity> {
    const schedule = await this.scheduleRepository.changeStatus(id, status);
    logger.info(`📌 Schedule status changed: ${schedule.courseCode} -> ${status}`);
    return new ScheduleEntity(schedule);
  }
}