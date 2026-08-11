/**
 * ================================================================
 * 📌 كيان الدكتور (Professor Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface IProfessor {
  id: string;
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  departmentId: string;
  departmentName: string;
  academicRank: string;
  specialization?: string;
  office?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

export class ProfessorEntity implements IProfessor {
  id: string;
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  departmentId: string;
  departmentName: string;
  academicRank: string;
  specialization?: string;
  office?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IProfessor>) {
    this.id = data.id || '';
    this.userId = data.userId || '';
    this.employeeId = data.employeeId || '';
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.email = data.email || '';
    this.phoneNumber = data.phoneNumber;
    this.departmentId = data.departmentId || '';
    this.departmentName = data.departmentName || '';
    this.academicRank = data.academicRank || 'محاضر';
    this.specialization = data.specialization;
    this.office = data.office;
    this.status = data.status || 'active';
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
      employeeId: this.employeeId,
      fullName: this.fullName,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      departmentId: this.departmentId,
      departmentName: this.departmentName,
      academicRank: this.academicRank,
      specialization: this.specialization,
      office: this.office,
      status: this.status,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}