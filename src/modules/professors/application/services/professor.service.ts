/**
 * ================================================================
 * 📌 خدمة الدكاترة
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { ProfessorRepositoryImpl, ProfessorFilter } from '../../infrastructure/repositories/professor.repository.impl';
import { ProfessorEntity } from '../../domain/entities/professor.entity';
import { logger } from '../../../../core/logger';

export interface CreateProfessorInput {
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  departmentId: string;
  departmentName: string;
  academicRank?: string;
  specialization?: string;
  office?: string;
}

export interface UpdateProfessorInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  departmentId?: string;
  departmentName?: string;
  academicRank?: string;
  specialization?: string;
  office?: string;
  status?: 'active' | 'inactive' | 'suspended';
}

export class ProfessorService {
  constructor(private professorRepository: ProfessorRepositoryImpl) {}

  async getProfessorById(id: string): Promise<ProfessorEntity> {
    const professor = await this.professorRepository.findById(id);
    if (!professor) {
      throw new Error('Professor not found');
    }
    return new ProfessorEntity(professor);
  }

  async getProfessorByUserId(userId: string): Promise<ProfessorEntity> {
    const professor = await this.professorRepository.findByUserId(userId);
    if (!professor) {
      throw new Error('Professor not found');
    }
    return new ProfessorEntity(professor);
  }

  async getProfessors(
    filter?: ProfessorFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ professors: ProfessorEntity[]; total: number }> {
    const result = await this.professorRepository.findAll(filter, limit, offset);
    return {
      professors: result.professors.map((p) => new ProfessorEntity(p)),
      total: result.total,
    };
  }

  async createProfessor(input: CreateProfessorInput): Promise<ProfessorEntity> {
    // التحقق من عدم وجود موظف بنفس الرقم
    const exists = await this.professorRepository.exists(input.employeeId);
    if (exists) {
      throw new Error('Employee ID already exists');
    }

    const professor = await this.professorRepository.create({
      userId: input.userId,
      employeeId: input.employeeId,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phoneNumber: input.phoneNumber,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      academicRank: input.academicRank || 'محاضر',
      specialization: input.specialization,
      office: input.office,
      status: 'active',
    });

    logger.info(`✅ Professor created: ${input.employeeId} (${input.firstName} ${input.lastName})`);
    return new ProfessorEntity(professor);
  }

  async updateProfessor(id: string, input: UpdateProfessorInput): Promise<ProfessorEntity> {
    const professor = await this.professorRepository.update(id, {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phoneNumber: input.phoneNumber,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      academicRank: input.academicRank,
      specialization: input.specialization,
      office: input.office,
      status: input.status,
    });

    logger.info(`📝 Professor updated: ${id}`);
    return new ProfessorEntity(professor);
  }

  async deleteProfessor(id: string): Promise<void> {
    await this.professorRepository.delete(id);
    logger.info(`🗑️ Professor deleted: ${id}`);
  }

  async changeProfessorStatus(id: string, status: string): Promise<ProfessorEntity> {
    const professor = await this.professorRepository.changeStatus(id, status);
    logger.info(`📌 Professor status changed: ${id} -> ${status}`);
    return new ProfessorEntity(professor);
  }

  async countProfessors(filter?: ProfessorFilter): Promise<number> {
    return this.professorRepository.count(filter);
  }
}