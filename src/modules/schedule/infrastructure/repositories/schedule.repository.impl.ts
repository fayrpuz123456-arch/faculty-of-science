/**
 * ================================================================
 * 📌 تنفيذ مستودع الجدول الدراسي
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IScheduleRepository, ScheduleFilter } from '../../domain/repositories/schedule.repository';
import { ISchedule } from '../../domain/entities/schedule.entity';
import { ScheduleModel } from '../models/schedule.model';

export class ScheduleRepositoryImpl implements IScheduleRepository {
  async findById(id: string): Promise<ISchedule | null> {
    const doc = await ScheduleModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: ScheduleFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ schedules: ISchedule[]; total: number }> {
    const query: any = {};

    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;
    if (filter?.semester) query.semester = filter.semester;
    if (filter?.year) query.year = filter.year;
    if (filter?.dayOfWeek !== undefined) query.dayOfWeek = filter.dayOfWeek;
    if (filter?.status) query.status = filter.status;

    const [docs, total] = await Promise.all([
      ScheduleModel.find(query).skip(offset).limit(limit).sort({ dayOfWeek: 1, startTime: 1 }),
      ScheduleModel.countDocuments(query),
    ]);

    return {
      schedules: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByProfessor(
    professorId: string,
    semester?: string,
    year?: number
  ): Promise<ISchedule[]> {
    const query: any = { professorId };
    if (semester) query.semester = semester;
    if (year) query.year = year;

    const docs = await ScheduleModel.find(query)
      .sort({ dayOfWeek: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByClassroom(
    classroomId: string,
    semester?: string,
    year?: number
  ): Promise<ISchedule[]> {
    const query: any = { classroomId };
    if (semester) query.semester = semester;
    if (year) query.year = year;

    const docs = await ScheduleModel.find(query)
      .sort({ dayOfWeek: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByCourse(
    courseId: string,
    semester?: string,
    year?: number
  ): Promise<ISchedule[]> {
    const query: any = { courseId };
    if (semester) query.semester = semester;
    if (year) query.year = year;

    const docs = await ScheduleModel.find(query)
      .sort({ dayOfWeek: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  // ✅ تم التعديل: استخدام _ قبل المتغيرات غير المستخدمة لتجنب خطأ TypeScript
  async findByStudent(
    _studentId: string,
    _semester?: string,
    _year?: number
  ): Promise<ISchedule[]> {
    // TODO: This should be implemented with proper enrollment logic
    // For now, we return empty array as a placeholder
    // The actual filtering should be done in the service layer
    return [];
  }

  // ✅ دالة جديدة لجلب الجداول حسب قائمة معرفات المقررات
  async findByCourseIds(
    courseIds: string[],
    semester?: string,
    year?: number
  ): Promise<ISchedule[]> {
    // ✅ إذا كانت القائمة فارغة، نرجع مصفوفة فارغة
    if (!courseIds || courseIds.length === 0) {
      return [];
    }

    const query: any = {
      courseId: { $in: courseIds }
    };

    if (semester) query.semester = semester;
    if (year) query.year = year;

    const docs = await ScheduleModel.find(query)
      .sort({ dayOfWeek: 1, startTime: 1 });

    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<ISchedule>): Promise<ISchedule> {
    const doc = new ScheduleModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<ISchedule>): Promise<ISchedule> {
    const doc = await ScheduleModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Schedule not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await ScheduleModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error('Schedule not found');
    }
  }

  async changeStatus(id: string, status: string): Promise<ISchedule> {
    const doc = await ScheduleModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!doc) {
      throw new Error('Schedule not found');
    }
    return this.toDomain(doc);
  }

  async checkConflict(
    professorId: string,
    dayOfWeek: number,
    startTime: string,
    endTime: string
  ): Promise<boolean> {
    const count = await ScheduleModel.countDocuments({
      professorId,
      dayOfWeek,
      status: { $ne: 'cancelled' },
      $or: [
        { startTime: { $lt: endTime, $gte: startTime } },
        { endTime: { $gt: startTime, $lte: endTime } },
      ],
    });
    return count > 0;
  }

  async checkClassroomConflict(
    classroomId: string,
    dayOfWeek: number,
    startTime: string,
    endTime: string
  ): Promise<boolean> {
    const count = await ScheduleModel.countDocuments({
      classroomId,
      dayOfWeek,
      status: { $ne: 'cancelled' },
      $or: [
        { startTime: { $lt: endTime, $gte: startTime } },
        { endTime: { $gt: startTime, $lte: endTime } },
      ],
    });
    return count > 0;
  }

  async count(filter?: ScheduleFilter): Promise<number> {
    const query: any = {};
    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;
    if (filter?.semester) query.semester = filter.semester;
    if (filter?.year) query.year = filter.year;
    return ScheduleModel.countDocuments(query);
  }

  private toDomain(doc: any): ISchedule {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      courseId: obj.courseId || '',
      courseCode: obj.courseCode || '',
      courseName: obj.courseName || '',
      professorId: obj.professorId || '',
      professorName: obj.professorName || '',
      classroomId: obj.classroomId || '',
      classroomName: obj.classroomName || '',
      dayOfWeek: obj.dayOfWeek || 0,
      startTime: obj.startTime || '09:00',
      endTime: obj.endTime || '10:30',
      semester: obj.semester || '',
      year: obj.year || new Date().getFullYear(),
      color: obj.color || '#2196F3',
      status: obj.status || 'scheduled',
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}