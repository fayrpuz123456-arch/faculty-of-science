/**
 * ================================================================
 * 📌 واجهة مستودع الطلاب
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { IStudent } from '../entities/student.entity';

export interface StudentFilter {
  departmentId?: string;
  programId?: string;
  status?: string;
  search?: string;
}

export interface IStudentRepository {
  findById(id: string): Promise<IStudent | null>;
  findByStudentId(studentId: string): Promise<IStudent | null>;
  findByUserId(userId: string): Promise<IStudent | null>;
  findAll(filter?: StudentFilter, limit?: number, offset?: number): Promise<{
    students: IStudent[];
    total: number;
  }>;
  create(data: Partial<IStudent>): Promise<IStudent>;
  update(id: string, data: Partial<IStudent>): Promise<IStudent>;
  delete(id: string): Promise<void>;
  changeStatus(id: string, status: string): Promise<IStudent>;
  search(query: string, limit?: number, offset?: number): Promise<{
    students: IStudent[];
    total: number;
  }>;
  count(filter?: StudentFilter): Promise<number>;
  exists(studentId: string): Promise<boolean>;
}