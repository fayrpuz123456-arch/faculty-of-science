/**
 * ================================================================
 * 📌 Use Case: إنشاء مستخدم جديد (للأدمن فقط)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذا الـ Use Case ينفذ إنشاء مستخدم جديد
 */

import { AuthService } from '../services/auth.service';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserRole } from '../../../../core/constants';

export interface RegisterUseCaseInput {
  email: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
  studentId?: string;
  programId?: string;
  departmentId?: string;
  createdBy: string; // ID of admin creating the user
}

export interface RegisterUseCaseOutput {
  user: UserEntity;
  temporaryPassword: string;
}

export class RegisterUseCase {
  constructor(private authService: AuthService) {}

  async execute(input: RegisterUseCaseInput): Promise<RegisterUseCaseOutput> {
    // التحقق من وجود البريد الإلكتروني
    if (!input.email || !input.email.includes('@')) {
      throw new Error('Invalid email format');
    }

    // التحقق من الاسم
    if (!input.firstName || input.firstName.length < 2) {
      throw new Error('First name must be at least 2 characters');
    }

    if (!input.lastName || input.lastName.length < 2) {
      throw new Error('Last name must be at least 2 characters');
    }

    // التحقق من الدور
    const role = input.role || UserRole.STUDENT;

    // إنشاء المستخدم
    const user = await this.authService.createUser({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      role: role,
      studentId: input.studentId,
      programId: input.programId,
      departmentId: input.departmentId,
    });

    // توليد كلمة مرور مؤقتة (ستُرسل بالإيميل)
    // الكلمة المرور تتولد داخل الـ AuthService

    return {
      user,
      temporaryPassword: 'Check your email for temporary password',
    };
  }
}