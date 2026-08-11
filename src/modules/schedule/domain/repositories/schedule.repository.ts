/**
 * ================================================================
 * 📌 واجهة مستودع الجدول الدراسي
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { ISchedule } from '../entities/schedule.entity';

export interface ScheduleFilter {
  courseId?: string;
  professorId?: string;
  classroomId?: string;
  semester?: string;
  year?: number;
  dayOfWeek?: number;
  status?: string;
}

export interface IScheduleRepository {
  findById(id: string): Promise<ISchedule | null>;
  findAll(filter?: ScheduleFilter, limit?: number, offset?: number): Promise<{
    schedules: ISchedule[];
    total: number;
  }>;
  findByProfessor(professorId: string, semester?: string, year?: number): Promise<ISchedule[]>;
  findByClassroom(classroomId: string, semester?: string, year?: number): Promise<ISchedule[]>;
  findByCourse(courseId: string, semester?: string, year?: number): Promise<ISchedule[]>;
  findByStudent(studentId: string, semester?: string, year?: number): Promise<ISchedule[]>;

  // ✅ دالة جديدة لجلب الجداول حسب قائمة معرفات المقررات
  findByCourseIds(courseIds: string[], semester?: string, year?: number): Promise<ISchedule[]>;

  create(data: Partial<ISchedule>): Promise<ISchedule>;
  update(id: string, data: Partial<ISchedule>): Promise<ISchedule>;
  delete(id: string): Promise<void>;
  changeStatus(id: string, status: string): Promise<ISchedule>;
  checkConflict(professorId: string, dayOfWeek: number, startTime: string, endTime: string): Promise<boolean>;
  checkClassroomConflict(classroomId: string, dayOfWeek: number, startTime: string, endTime: string): Promise<boolean>;
  count(filter?: ScheduleFilter): Promise<number>;
}