/**
 * ================================================================
 * 📌 كيان الطالب (Student Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface IStudent {
  id: string;
  userId: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  programId?: string;
  programName?: string;
  departmentId?: string;
  departmentName?: string;
  enrollmentDate: Date;
  status: 'active' | 'graduated' | 'suspended';
  gpa?: number;
  createdAt: Date;
  updatedAt: Date;
}

export class StudentEntity implements IStudent {
  id: string;
  userId: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  programId?: string;
  programName?: string;
  departmentId?: string;
  departmentName?: string;
  enrollmentDate: Date;
  status: 'active' | 'graduated' | 'suspended';
  gpa?: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IStudent>) {
    this.id = data.id || '';
    this.userId = data.userId || '';
    this.studentId = data.studentId || '';
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.email = data.email || '';
    this.phoneNumber = data.phoneNumber;
    this.programId = data.programId;
    this.programName = data.programName;
    this.departmentId = data.departmentId;
    this.departmentName = data.departmentName;
    this.enrollmentDate = data.enrollmentDate || new Date();
    this.status = data.status || 'active';
    this.gpa = data.gpa;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get isActive(): boolean {
    return this.status === 'active';
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      studentId: this.studentId,
      fullName: this.fullName,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      programId: this.programId,
      programName: this.programName,
      departmentId: this.departmentId,
      departmentName: this.departmentName,
      enrollmentDate: this.enrollmentDate,
      status: this.status,
      gpa: this.gpa,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}