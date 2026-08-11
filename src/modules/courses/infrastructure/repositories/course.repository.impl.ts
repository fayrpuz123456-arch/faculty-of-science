/**
 * ================================================================
 * 📌 تنفيذ مستودع المقررات
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { ICourseRepository, CourseFilter } from '../../domain/repositories/course.repository';
import { ICourse } from '../../domain/entities/course.entity';
import { CourseModel } from '../models/course.model';
import { logger } from '../../../../core/logger';

export class CourseRepositoryImpl implements ICourseRepository {
  async findById(id: string): Promise<ICourse | null> {
    const doc = await CourseModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findByCode(code: string): Promise<ICourse | null> {
    const doc = await CourseModel.findOne({ code });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: CourseFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ courses: ICourse[]; total: number }> {
    const query: any = {};

    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.level) query.level = filter.level;
    if (filter?.status) query.status = filter.status;

    if (filter?.search) {
      query.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { code: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const [docs, total] = await Promise.all([
      CourseModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      CourseModel.countDocuments(query),
    ]);

    return {
      courses: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async create(data: Partial<ICourse>): Promise<ICourse> {
    const doc = new CourseModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<ICourse>): Promise<ICourse> {
    const doc = await CourseModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Course not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await CourseModel.findByIdAndUpdate(id, {
      status: 'archived',
      deletedAt: new Date(),
    });
    if (!result) {
      throw new Error('Course not found');
    }
  }

  async changeStatus(id: string, status: string): Promise<ICourse> {
    const doc = await CourseModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!doc) {
      throw new Error('Course not found');
    }
    return this.toDomain(doc);
  }

  async search(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ courses: ICourse[]; total: number }> {
    const searchQuery = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { code: { $regex: query, $options: 'i' } },
      ],
    };

    const [docs, total] = await Promise.all([
      CourseModel.find(searchQuery).skip(offset).limit(limit).sort({ createdAt: -1 }),
      CourseModel.countDocuments(searchQuery),
    ]);

    return {
      courses: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async count(filter?: CourseFilter): Promise<number> {
    const query: any = {};
    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.level) query.level = filter.level;
    if (filter?.status) query.status = filter.status;
    return CourseModel.countDocuments(query);
  }

  async exists(code: string): Promise<boolean> {
    const count = await CourseModel.countDocuments({ code });
    return count > 0;
  }

  // ================================================================
  // ✅ دوال تسجيل المقررات (باستخدام Database)
  // ================================================================

  /**
   * ✅ تسجيل طالب في مقرر
   */
  async registerCourse(courseId: string, studentId: string): Promise<void> {
    // ✅ التحقق من وجود المقرر
    const course = await CourseModel.findById(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    // ✅ التحقق من عدم وجود تسجيل مسبق
    const existing = await CourseModel.findOne({
      _id: courseId,
      students: studentId
    });

    if (existing) {
      throw new Error('Student already registered in this course');
    }

    // ✅ إضافة الطالب إلى قائمة students في المقرر
    await CourseModel.findByIdAndUpdate(courseId, {
      $addToSet: { students: studentId }
    });

    logger.info(`✅ Student ${studentId} registered to course ${courseId}`);
  }

  /**
   * ✅ إلغاء تسجيل طالب من مقرر
   */
  async unregisterCourse(courseId: string, studentId: string): Promise<void> {
    const result = await CourseModel.findByIdAndUpdate(courseId, {
      $pull: { students: studentId }
    });

    if (!result) {
      throw new Error('Course not found');
    }

    logger.info(`✅ Student ${studentId} unregistered from course ${courseId}`);
  }

  /**
   * ✅ التحقق من تسجيل طالب في مقرر
   */
  async isStudentRegistered(courseId: string, studentId: string): Promise<boolean> {
    const course = await CourseModel.findOne({
      _id: courseId,
      students: studentId
    });
    return !!course;
  }

  // ================================================================
  // ✅ دوال جلب المقررات المسجلة للطالب
  // ================================================================

  /**
   * ✅ جلب معرفات المقررات المسجلة للطالب
   */
  async getStudentCourseIds(studentId: string): Promise<string[]> {
    const courses = await CourseModel.find({
      students: studentId
    });
    return courses.map((course) => course._id.toString());
  }

  /**
   * ✅ جلب المقررات المسجلة للطالب (كائنات كاملة)
   */
  async findByStudent(studentId: string): Promise<ICourse[]> {
    const docs = await CourseModel.find({
      students: studentId
    });
    return docs.map((doc) => this.toDomain(doc));
  }

  private toDomain(doc: any): ICourse {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      code: obj.code || '',
      name: obj.name || '',
      description: obj.description,
      credits: obj.credits || 3,
      departmentId: obj.departmentId || '',
      departmentName: obj.departmentName || '',
      level: obj.level || 'undergraduate',
      prerequisites: obj.prerequisites || [],
      learningOutcomes: obj.learningOutcomes || [],
      syllabus: obj.syllabus,
      status: obj.status || 'active',
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}