/**
 * ================================================================
 * 📌 واجهة مستودع المستخدمين (User Repository Interface)
 * ================================================================
 * Clean Architecture - Domain Layer
 * هذه الواجهة تحدد كيفية تفاعل التطبيق مع بيانات المستخدمين
 */

import { IUser, UserRole, UserStatus } from '../../../auth/domain/entities/user.entity';

/**
 * فلترة المستخدمين
 */
export interface UserFilter {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  fromDate?: Date;
  toDate?: Date;
}

/**
 * واجهة مستودع المستخدمين
 */
export interface IUserRepository {
  /**
   * الحصول على مستخدم بواسطة ID
   */
  findById(id: string): Promise<IUser | null>;

  /**
   * الحصول على مستخدم بواسطة البريد الإلكتروني
   */
  findByEmail(email: string): Promise<IUser | null>;

  /**
   * الحصول على جميع المستخدمين
   */
  findAll(filter?: UserFilter, limit?: number, offset?: number): Promise<{
    users: IUser[];
    total: number;
  }>;

  /**
   * إنشاء مستخدم جديد
   */
  create(userData: Partial<IUser>): Promise<IUser>;

  /**
   * تحديث مستخدم
   */
  update(id: string, userData: Partial<IUser>): Promise<IUser>;

  /**
   * حذف مستخدم (Soft Delete)
   */
  delete(id: string): Promise<void>;

  /**
   * تغيير حالة المستخدم
   */
  changeStatus(id: string, status: UserStatus): Promise<IUser>;

  /**
   * تغيير دور المستخدم
   */
  changeRole(id: string, role: UserRole): Promise<IUser>;

  /**
   * البحث عن المستخدمين
   */
  search(query: string, limit?: number, offset?: number): Promise<{
    users: IUser[];
    total: number;
  }>;

  /**
   * الحصول على عدد المستخدمين
   */
  count(filter?: UserFilter): Promise<number>;

  /**
   * التحقق من وجود مستخدم
   */
  exists(email: string): Promise<boolean>;

  /**
   * تحديث Refresh Token
   */
  updateRefreshToken(id: string, refreshToken: string | null): Promise<void>;

  /**
   * تحديث آخر تسجيل دخول
   */
  updateLastLogin(id: string): Promise<void>;

  // ================================================================
  // ✅ دوال إضافية لتغيير كلمة المرور (NEW)
  // ================================================================

  /**
   * تحديث كلمة المرور
   */
  updatePassword(userId: string, passwordHash: string): Promise<void>;

  /**
   * إلغاء جميع Refresh Tokens للمستخدم
   */
  revokeAllRefreshTokens(userId: string): Promise<void>;
}