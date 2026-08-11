/**
 * ================================================================
 * 📌 خدمة الطلاب
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IStudentRepository, StudentFilter } from '../../domain/repositories/student.repository';
import { StudentEntity } from '../../domain/entities/student.entity';
import { logger } from '../../../../core/logger';
import { UserService } from '../../../users/application/services/user.service';
import { UserRole, UserStatus } from '../../../../core/constants';

export interface CreateStudentInput {
  email: string;
  firstName: string;
  lastName: string;
  studentId: string;
  phoneNumber?: string;
  programId?: string;
  programName?: string;
  departmentId?: string;
  departmentName?: string;
  password?: string;
}

export interface UpdateStudentInput {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  programId?: string;
  programName?: string;
  departmentId?: string;
  departmentName?: string;
  status?: 'active' | 'graduated' | 'suspended';
  gpa?: number;
}

export class StudentService {
  constructor(
    private studentRepository: IStudentRepository,
    private userService: UserService
  ) {}

  async getStudentById(id: string): Promise<StudentEntity> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new Error('Student not found');
    }
    return new StudentEntity(student);
  }

  async getStudentByStudentId(studentId: string): Promise<StudentEntity> {
    const student = await this.studentRepository.findByStudentId(studentId);
    if (!student) {
      throw new Error('Student not found');
    }
    return new StudentEntity(student);
  }

  async getStudents(
    filter?: StudentFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ students: StudentEntity[]; total: number }> {
    const result = await this.studentRepository.findAll(filter, limit, offset);
    return {
      students: result.students.map((s) => new StudentEntity(s)),
      total: result.total,
    };
  }

  async createStudent(input: CreateStudentInput): Promise<StudentEntity> {
    // التحقق من وجود الطالب
    const exists = await this.studentRepository.exists(input.studentId);
    if (exists) {
      throw new Error('Student ID already exists');
    }

    // إنشاء حساب المستخدم
    const user = await this.userService.createUser({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      role: UserRole.STUDENT,
      status: UserStatus.ACTIVE,
      password: input.password,
    });

    // إنشاء الطالب
    const student = await this.studentRepository.create({
      userId: user.id,
      studentId: input.studentId,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phoneNumber: input.phoneNumber,
      programId: input.programId,
      programName: input.programName,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      status: 'active',
    });

    logger.info(`✅ Student created: ${input.studentId} (${input.email})`);

    return new StudentEntity(student);
  }

  async updateStudent(id: string, input: UpdateStudentInput): Promise<StudentEntity> {
    // تحديث بيانات المستخدم إذا لزم الأمر
    if (input.firstName || input.lastName || input.phoneNumber) {
      const student = await this.studentRepository.findById(id);
      if (student) {
        await this.userService.updateUser(student.userId, {
          firstName: input.firstName,
          lastName: input.lastName,
          phoneNumber: input.phoneNumber,
        });
      }
    }

    // تحديث بيانات الطالب
    const student = await this.studentRepository.update(id, {
      programId: input.programId,
      programName: input.programName,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      status: input.status,
      gpa: input.gpa,
    });

    logger.info(`📝 Student updated: ${student.studentId}`);
    return new StudentEntity(student);
  }

  async deleteStudent(id: string): Promise<void> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new Error('Student not found');
    }

    // حذف الطالب
    await this.studentRepository.delete(id);

    // حذف المستخدم (Soft Delete)
    await this.userService.deleteUser(student.userId);

    logger.info(`🗑️ Student deleted: ${student.studentId}`);
  }

  async changeStudentStatus(id: string, status: string): Promise<StudentEntity> {
    const student = await this.studentRepository.changeStatus(id, status);
    logger.info(`📌 Student status changed: ${student.studentId} -> ${status}`);
    return new StudentEntity(student);
  }

  async searchStudents(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ students: StudentEntity[]; total: number }> {
    const result = await this.studentRepository.search(query, limit, offset);
    return {
      students: result.students.map((s) => new StudentEntity(s)),
      total: result.total,
    };
  }

  async countStudents(filter?: StudentFilter): Promise<number> {
    return this.studentRepository.count(filter);
  }

  async getStudentByUserId(userId: string): Promise<StudentEntity | null> {
    const student = await this.studentRepository.findByUserId(userId);
    if (!student) return null;
    return new StudentEntity(student);
  }
}