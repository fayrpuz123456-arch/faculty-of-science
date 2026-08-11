/**
 * ================================================================
 * 📌 تنفيذ مستودع المحاضرات
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { ILectureRepository, LectureFilter } from '../../domain/repositories/lecture.repository';
import { ILecture } from '../../domain/entities/lecture.entity';
import { LectureModel } from '../models/lecture.model';

export class LectureRepositoryImpl implements ILectureRepository {
  async findById(id: string): Promise<ILecture | null> {
    const doc = await LectureModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: LectureFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ lectures: ILecture[]; total: number }> {
    const query: any = {};

    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;
    if (filter?.status) query.status = filter.status;
    if (filter?.semester) query.semester = filter.semester;
    if (filter?.year) query.year = filter.year;

    if (filter?.fromDate || filter?.toDate) {
      query.date = {};
      if (filter.fromDate) query.date.$gte = filter.fromDate;
      if (filter.toDate) query.date.$lte = filter.toDate;
    }

    const [docs, total] = await Promise.all([
      LectureModel.find(query)
        .skip(offset)
        .limit(limit)
        .sort({ date: 1, startTime: 1 }),
      LectureModel.countDocuments(query),
    ]);

    return {
      lectures: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByCourse(
    courseId: string,
    filter?: LectureFilter
  ): Promise<ILecture[]> {
    const query: any = { courseId };
    if (filter?.status) query.status = filter.status;
    if (filter?.fromDate || filter?.toDate) {
      query.date = {};
      if (filter.fromDate) query.date.$gte = filter.fromDate;
      if (filter.toDate) query.date.$lte = filter.toDate;
    }

    const docs = await LectureModel.find(query)
      .sort({ date: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByProfessor(
    professorId: string,
    filter?: LectureFilter
  ): Promise<ILecture[]> {
    const query: any = { professorId };
    if (filter?.status) query.status = filter.status;
    if (filter?.fromDate || filter?.toDate) {
      query.date = {};
      if (filter.fromDate) query.date.$gte = filter.fromDate;
      if (filter.toDate) query.date.$lte = filter.toDate;
    }

    const docs = await LectureModel.find(query)
      .sort({ date: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByClassroom(
    classroomId: string,
    filter?: LectureFilter
  ): Promise<ILecture[]> {
    const query: any = { classroomId };
    if (filter?.status) query.status = filter.status;
    if (filter?.fromDate || filter?.toDate) {
      query.date = {};
      if (filter.fromDate) query.date.$gte = filter.fromDate;
      if (filter.toDate) query.date.$lte = filter.toDate;
    }

    const docs = await LectureModel.find(query)
      .sort({ date: 1, startTime: 1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findUpcoming(
    filter?: LectureFilter,
    limit: number = 10
  ): Promise<ILecture[]> {
    const now = new Date();
    const query: any = {
      date: { $gte: now },
      status: { $in: ['scheduled', 'ongoing'] },
      isActive: true,
    };

    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;

    const docs = await LectureModel.find(query)
      .sort({ date: 1, startTime: 1 })
      .limit(limit);

    return docs.map((doc) => this.toDomain(doc));
  }

  async findToday(filter?: LectureFilter): Promise<ILecture[]> {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const query: any = {
      date: { $gte: startOfDay, $lte: endOfDay },
      isActive: true,
    };

    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;
    if (filter?.status) query.status = filter.status;

    const docs = await LectureModel.find(query)
      .sort({ startTime: 1 });

    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<ILecture>): Promise<ILecture> {
    const doc = new LectureModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<ILecture>): Promise<ILecture> {
    const doc = await LectureModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Lecture not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await LectureModel.findByIdAndUpdate(id, {
      isActive: false,
      status: 'cancelled',
    });
    if (!result) {
      throw new Error('Lecture not found');
    }
  }

  async changeStatus(id: string, status: string): Promise<ILecture> {
    const doc = await LectureModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!doc) {
      throw new Error('Lecture not found');
    }
    return this.toDomain(doc);
  }

  async count(filter?: LectureFilter): Promise<number> {
    const query: any = {};
    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.professorId) query.professorId = filter.professorId;
    if (filter?.classroomId) query.classroomId = filter.classroomId;
    if (filter?.status) query.status = filter.status;
    if (filter?.semester) query.semester = filter.semester;
    if (filter?.year) query.year = filter.year;
    return LectureModel.countDocuments(query);
  }

  private toDomain(doc: any): ILecture {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      courseId: obj.courseId || '',
      courseName: obj.courseName,
      courseCode: obj.courseCode,
      professorId: obj.professorId || '',
      professorName: obj.professorName,
      classroomId: obj.classroomId || '',
      classroomName: obj.classroomName,
      title: obj.title || '',
      description: obj.description,
      date: obj.date || new Date(),
      startTime: obj.startTime || '00:00',
      endTime: obj.endTime || '00:00',
      dayOfWeek: obj.dayOfWeek ?? 0,
      semester: obj.semester || '',
      year: obj.year || new Date().getFullYear(),
      status: obj.status || 'scheduled',
      qrCode: obj.qrCode,
      bleToken: obj.bleToken,
      isActive: obj.isActive ?? true,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}