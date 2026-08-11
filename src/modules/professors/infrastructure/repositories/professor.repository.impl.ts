/**
 * ================================================================
 * 📌 تنفيذ مستودع الدكاترة
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { ProfessorModel } from '../models/professor.model';
import { IProfessor } from '../../domain/entities/professor.entity';

export interface ProfessorFilter {
  departmentId?: string;
  status?: string;
  search?: string;
}

export class ProfessorRepositoryImpl {
  async findById(id: string): Promise<IProfessor | null> {
    const doc = await ProfessorModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findByUserId(userId: string): Promise<IProfessor | null> {
    const doc = await ProfessorModel.findOne({ userId });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findByEmployeeId(employeeId: string): Promise<IProfessor | null> {
    const doc = await ProfessorModel.findOne({ employeeId });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: ProfessorFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ professors: IProfessor[]; total: number }> {
    const query: any = {};

    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.status) query.status = filter.status;
    if (filter?.search) {
      query.$or = [
        { firstName: { $regex: filter.search, $options: 'i' } },
        { lastName: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
        { employeeId: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const [docs, total] = await Promise.all([
      ProfessorModel.find(query)
        .skip(offset)
        .limit(limit)
        .sort({ createdAt: -1 }),
      ProfessorModel.countDocuments(query),
    ]);

    return {
      professors: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async create(data: Partial<IProfessor>): Promise<IProfessor> {
    const doc = new ProfessorModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<IProfessor>): Promise<IProfessor> {
    const doc = await ProfessorModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Professor not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await ProfessorModel.findByIdAndUpdate(id, {
      status: 'inactive',
    });
    if (!result) {
      throw new Error('Professor not found');
    }
  }

  async changeStatus(id: string, status: string): Promise<IProfessor> {
    const doc = await ProfessorModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!doc) {
      throw new Error('Professor not found');
    }
    return this.toDomain(doc);
  }

  async count(filter?: ProfessorFilter): Promise<number> {
    const query: any = {};
    if (filter?.departmentId) query.departmentId = filter.departmentId;
    if (filter?.status) query.status = filter.status;
    return ProfessorModel.countDocuments(query);
  }

  async exists(employeeId: string): Promise<boolean> {
    const count = await ProfessorModel.countDocuments({ employeeId });
    return count > 0;
  }

  private toDomain(doc: any): IProfessor {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId || '',
      employeeId: obj.employeeId || '',
      firstName: obj.firstName || '',
      lastName: obj.lastName || '',
      email: obj.email || '',
      phoneNumber: obj.phoneNumber,
      departmentId: obj.departmentId || '',
      departmentName: obj.departmentName || '',
      academicRank: obj.academicRank || 'محاضر',
      specialization: obj.specialization,
      office: obj.office,
      status: obj.status || 'active',
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}