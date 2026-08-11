/**
 * ================================================================
 * 📌 كيان المستخدم (User Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 * هذا الكيان يمثل المستخدم في قلب النظام
 */

import { Types } from 'mongoose';
import { UserRole, UserStatus } from '../../../../core/constants';

/**
 * واجهة المستخدم الأساسية
 */
export interface IUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  phoneNumber?: string;
  profilePhoto?: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLogin?: Date;
  refreshToken?: string;
  temporaryPassword?: string;
  passwordChanged: boolean;
  passwordExpiresAt?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * كيان المستخدم (Domain Entity)
 */
export class UserEntity implements IUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  phoneNumber?: string;
  profilePhoto?: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLogin?: Date;
  refreshToken?: string;
  temporaryPassword?: string;
  passwordChanged: boolean;
  passwordExpiresAt?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IUser>) {
    this.id = data.id || new Types.ObjectId().toString();
    this.email = data.email || '';
    this.passwordHash = data.passwordHash || '';
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.middleName = data.middleName;
    this.phoneNumber = data.phoneNumber;
    this.profilePhoto = data.profilePhoto;
    this.role = data.role || UserRole.STUDENT;
    this.status = data.status || UserStatus.PENDING;
    this.emailVerified = data.emailVerified || false;
    this.phoneVerified = data.phoneVerified || false;
    this.lastLogin = data.lastLogin;
    this.refreshToken = data.refreshToken;
    this.temporaryPassword = data.temporaryPassword;
    this.passwordChanged = data.passwordChanged || false;
    this.passwordExpiresAt = data.passwordExpiresAt;
    this.loginAttempts = data.loginAttempts || 0;
    this.lockUntil = data.lockUntil;
    this.createdBy = data.createdBy;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * التحقق من أن المستخدم نشط
   */
  get isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  /**
   * التحقق من أن المستخدم معلق
   */
  get isSuspended(): boolean {
    return this.status === UserStatus.SUSPENDED;
  }

  /**
   * التحقق من أن المستخدم في انتظار التفعيل
   */
  get isPending(): boolean {
    return this.status === UserStatus.PENDING;
  }

  /**
   * التحقق من أن المستخدم مقفل
   */
  get isLocked(): boolean {
    if (!this.lockUntil) return false;
    return new Date() < this.lockUntil;
  }

  /**
   * التحقق من أن كلمة المرور بحاجة تغيير
   */
  get mustChangePassword(): boolean {
    if (this.passwordChanged) return false;
    if (!this.passwordExpiresAt) return false;
    return new Date() > this.passwordExpiresAt;
  }

  /**
   * التحقق من الدور
   */
  isRole(role: UserRole): boolean {
    return this.role === role;
  }

  /**
   * التحقق من أن الدور يسمح بصلاحية معينة
   */
  hasPermission(requiredRoles: UserRole[]): boolean {
    return requiredRoles.includes(this.role);
  }

  /**
   * الحصول على الاسم الكامل
   */
  get fullName(): string {
    return this.middleName
      ? `${this.firstName} ${this.middleName} ${this.lastName}`
      : `${this.firstName} ${this.lastName}`;
  }

  /**
   * تحديث آخر تسجيل دخول
   */
  updateLastLogin(): void {
    this.lastLogin = new Date();
    this.updatedAt = new Date();
  }

  /**
   * زيادة محاولات تسجيل الدخول
   */
  incrementLoginAttempts(): void {
    this.loginAttempts += 1;
    this.updatedAt = new Date();

    // قفل الحساب بعد 5 محاولات فاشلة
    if (this.loginAttempts >= 5) {
      this.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 دقيقة
    }
  }

  /**
   * إعادة تعيين محاولات تسجيل الدخول
   */
  resetLoginAttempts(): void {
    this.loginAttempts = 0;
    this.lockUntil = undefined;
    this.updatedAt = new Date();
  }

  /**
   * تغيير كلمة المرور
   */
  changePassword(newPasswordHash: string): void {
    this.passwordHash = newPasswordHash;
    this.passwordChanged = true;
    this.temporaryPassword = undefined;
    this.passwordExpiresAt = undefined;
    this.updatedAt = new Date();
  }

  /**
   * تعيين كلمة مرور مؤقتة
   */
  setTemporaryPassword(tempPasswordHash: string): void {
    this.temporaryPassword = tempPasswordHash;
    this.passwordChanged = false;
    // صلاحية كلمة المرور المؤقتة 7 أيام
    this.passwordExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    this.updatedAt = new Date();
  }

  /**
   * تفعيل المستخدم
   */
  activate(): void {
    this.status = UserStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  /**
   * تعليق المستخدم
   */
  suspend(): void {
    this.status = UserStatus.SUSPENDED;
    this.updatedAt = new Date();
  }

  /**
   * إلغاء تفعيل المستخدم
   */
  deactivate(): void {
    this.status = UserStatus.INACTIVE;
    this.updatedAt = new Date();
  }

  /**
   * تحويل إلى JSON للـ API
   */
  toJSON(): Omit<IUser, 'passwordHash' | 'refreshToken' | 'temporaryPassword'> {
    const { passwordHash, refreshToken, temporaryPassword, ...user } = this;
    return {
      ...user,
      id: this.id,
      fullName: this.fullName,
      isActive: this.isActive,
      isLocked: this.isLocked,
      mustChangePassword: this.mustChangePassword,
    };
  }
}

/**
 * واجهة بيانات تسجيل الدخول
 */
export interface ILoginData {
  email: string;
  password: string;
}

/**
 * واجهة بيانات التسجيل (للمستخدمين)
 */
export interface IRegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

/**
 * واجهة بيانات تحديث المستخدم
 */
export interface IUpdateUserData {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  phoneNumber?: string;
  profilePhoto?: string;
  status?: UserStatus;
}