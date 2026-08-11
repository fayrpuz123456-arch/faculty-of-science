/**
 * ================================================================
 * 📌 Use Case: الحصول على قائمة الطلاب
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { StudentService } from '../services/student.service';
import { StudentEntity } from '../../domain/entities/student.entity';
import { StudentFilter } from '../../domain/repositories/student.repository';

export interface GetStudentsUseCaseInput {
  filter?: StudentFilter;
  limit?: number;
  offset?: number;
}

export interface GetStudentsUseCaseOutput {
  students: StudentEntity[];
  total: number;
}

export class GetStudentsUseCase {
  constructor(private studentService: StudentService) {}

  async execute(input: GetStudentsUseCaseInput): Promise<GetStudentsUseCaseOutput> {
    const { filter, limit = 20, offset = 0 } = input;
    return this.studentService.getStudents(filter, limit, offset);
  }
}