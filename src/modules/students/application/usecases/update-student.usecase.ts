/**
 * ================================================================
 * 📌 Use Case: تحديث طالب
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { StudentService, UpdateStudentInput } from '../services/student.service';
import { StudentEntity } from '../../domain/entities/student.entity';

export interface UpdateStudentUseCaseInput extends UpdateStudentInput {
  studentId: string;
}

export class UpdateStudentUseCase {
  constructor(private studentService: StudentService) {}

  async execute(input: UpdateStudentUseCaseInput): Promise<StudentEntity> {
    const { studentId, ...updateData } = input;
    return this.studentService.updateStudent(studentId, updateData);
  }
}