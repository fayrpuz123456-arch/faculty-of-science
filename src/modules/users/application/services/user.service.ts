/**
 * ================================================================
 * 📌 خدمة المستخدمين (User Service)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذه الخدمة تحتوي على منطق الأعمال الخاص بالمستخدمين
 */

import { IUserRepository, UserFilter } from '../../domain/repositories/user.repository';
import { UserRole, UserStatus } from '../../../../core/constants';
import { UserEntity } from '../../../auth/domain/entities/user.entity';
import { logger } from '../../../../core/logger';
import { hashPassword, generateRandomPassword, comparePassword } from '../../../../shared/utils';
import { emailService } from '../../../../infrastructure/email';

/**
 * واجهة بيانات إنشاء مستخدم
 */
export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
  status?: UserStatus;
  password?: string;
}

/**
 * واجهة بيانات تحديث مستخدم
 */
export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  phoneNumber?: string;
  profilePhoto?: string;
}

/**
 * خدمة المستخدمين
 */
export class UserService {
  constructor(private userRepository: IUserRepository) {}

  /**
   * الحصول على مستخدم بواسطة ID
   */
  async getUserById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return new UserEntity(user);
  }

  /**
   * الحصول على جميع المستخدمين
   */
  async getUsers(
    filter?: UserFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ users: UserEntity[]; total: number }> {
    const result = await this.userRepository.findAll(filter, limit, offset);
    return {
      users: result.users.map((u) => new UserEntity(u)),
      total: result.total,
    };
  }

  /**
   * إنشاء مستخدم جديد
   */
  async createUser(input: CreateUserInput): Promise<UserEntity> {
    // التحقق من وجود المستخدم
    const exists = await this.userRepository.exists(input.email);
    if (exists) {
      throw new Error('User already exists');
    }

    // توليد كلمة مرور إذا لم تكن موجودة
    const password = input.password || generateRandomPassword(12, true);
    const hashedPassword = await hashPassword(password);

    // إنشاء المستخدم
    const user = await this.userRepository.create({
      email: input.email,
      passwordHash: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role || UserRole.STUDENT,
      status: input.status || UserStatus.PENDING,
    });

    // إرسال إيميل إذا كان المستخدم جديداً ولم يتم تحديد كلمة مرور
    if (!input.password) {
      await emailService.sendCredentialsEmail({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        temporaryPassword: password,
        role: user.role,
      });
    }

    logger.info(`✅ User created: ${user.email} (${user.role})`);

    return new UserEntity(user);
  }

  /**
   * تحديث مستخدم
   */
  async updateUser(id: string, input: UpdateUserInput): Promise<UserEntity> {
    const user = await this.userRepository.update(id, input);
    logger.info(`📝 User updated: ${user.email}`);
    return new UserEntity(user);
  }

  /**
   * حذف مستخدم (Soft Delete)
   */
  async deleteUser(id: string): Promise<void> {
    await this.userRepository.delete(id);
    logger.info(`🗑️ User deleted: ${id}`);
  }

  /**
   * تغيير حالة المستخدم
   */
  async changeUserStatus(id: string, status: UserStatus): Promise<UserEntity> {
    const user = await this.userRepository.changeStatus(id, status);
    logger.info(`📌 User status changed: ${user.email} -> ${status}`);
    return new UserEntity(user);
  }

  /**
   * تغيير دور المستخدم
   */
  async changeUserRole(id: string, role: UserRole): Promise<UserEntity> {
    const user = await this.userRepository.changeRole(id, role);
    logger.info(`👤 User role changed: ${user.email} -> ${role}`);
    return new UserEntity(user);
  }

  /**
   * البحث عن المستخدمين
   */
  async searchUsers(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ users: UserEntity[]; total: number }> {
    const result = await this.userRepository.search(query, limit, offset);
    return {
      users: result.users.map((u) => new UserEntity(u)),
      total: result.total,
    };
  }

  /**
   * الحصول على عدد المستخدمين
   */
  async countUsers(filter?: UserFilter): Promise<number> {
    return this.userRepository.count(filter);
  }

  // ================================================================
  // ✅ تغيير كلمة المرور (NEW)
  // ================================================================

  /**
   * تغيير كلمة المرور
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    // ✅ التحقق من وجود المستخدم
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // ✅ التحقق من كلمة المرور الحالية
    const isPasswordValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('كلمة المرور الحالية غير صحيحة');
    }

    // ✅ التحقق من قوة كلمة المرور الجديدة
    if (newPassword.length < 8) {
      throw new Error('كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل');
    }

    // ✅ تحديث كلمة المرور
    const newPasswordHash = await hashPassword(newPassword);
    await this.userRepository.updatePassword(userId, newPasswordHash);

    // ✅ إلغاء جميع Refresh Tokens (تسجيل الخروج من جميع الأجهزة)
    await this.userRepository.revokeAllRefreshTokens(userId);

    logger.info(`🔑 Password changed for user: ${user.email}`);
  }
}