/**
 * ================================================================
 * 📌 Use Case: إنشاء طالب جديد
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { StudentService, CreateStudentInput } from '../services/student.service';
import { StudentEntity } from '../../domain/entities/student.entity';

export interface CreateStudentUseCaseInput extends CreateStudentInput {}

export class CreateStudentUseCase {
  constructor(private studentService: StudentService) {}

  async execute(input: CreateStudentUseCaseInput): Promise<StudentEntity> {
    return this.studentService.createStudent(input);
  }
}