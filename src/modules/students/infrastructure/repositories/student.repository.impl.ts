/**
 * ================================================================
 * 📌 تنفيذ مستودع الطلاب
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IStudentRepository, StudentFilter } from '../../domain/repositories/student.repository';
import { IStudent } from '../../domain/entities/student.entity';
import { StudentModel } from '../models/student.model';

export class StudentRepositoryImpl implements IStudentRepository {
  async findById(id: string): Promise<IStudent | null> {
    const doc = await StudentModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findByStudentId(studentId: string): Promise<IStudent | null> {
    const doc = await StudentModel.findOne({ studentId });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findByUserId(userId: string): Promise<IStudent | null> {
    const doc = await StudentModel.findOne({ userId });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: StudentFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ students: IStudent[]; total: number }> {
    const query: any = {};

    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.programId) query.programId = filter.programId;
    if (filter?.status) query.status = filter.status;

    if (filter?.search) {
      query.$or = [
        { firstName: { $regex: filter.search, $options: 'i' } },
        { lastName: { $regex: filter.search, $options: 'i' } },
        { studentId: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const [docs, total] = await Promise.all([
      StudentModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      StudentModel.countDocuments(query),
    ]);

    return {
      students: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async create(data: Partial<IStudent>): Promise<IStudent> {
    const doc = new StudentModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<IStudent>): Promise<IStudent> {
    const doc = await StudentModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Student not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await StudentModel.findByIdAndUpdate(id, {
      status: 'suspended',
      deletedAt: new Date(),
    });
    if (!result) {
      throw new Error('Student not found');
    }
  }

  async changeStatus(id: string, status: string): Promise<IStudent> {
    const doc = await StudentModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!doc) {
      throw new Error('Student not found');
    }
    return this.toDomain(doc);
  }

  async search(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ students: IStudent[]; total: number }> {
    const searchQuery = {
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { studentId: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    };

    const [docs, total] = await Promise.all([
      StudentModel.find(searchQuery).skip(offset).limit(limit).sort({ createdAt: -1 }),
      StudentModel.countDocuments(searchQuery),
    ]);

    return {
      students: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async count(filter?: StudentFilter): Promise<number> {
    const query: any = {};
    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.programId) query.programId = filter.programId;
    if (filter?.status) query.status = filter.status;
    return StudentModel.countDocuments(query);
  }

  async exists(studentId: string): Promise<boolean> {
    const count = await StudentModel.countDocuments({ studentId });
    return count > 0;
  }

  private toDomain(doc: any): IStudent {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId?.toString() || '',
      studentId: obj.studentId || '',
      firstName: obj.firstName || '',
      lastName: obj.lastName || '',
      email: obj.email || '',
      phoneNumber: obj.phoneNumber,
      programId: obj.programId,
      programName: obj.programName,
      departmentId: obj.departmentId,
      departmentName: obj.departmentName,
      enrollmentDate: obj.enrollmentDate || new Date(),
      status: obj.status || 'active',
      gpa: obj.gpa,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}