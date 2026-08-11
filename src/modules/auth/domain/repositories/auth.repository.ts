/**
 * ================================================================
 * 📌 واجهة مستودع المصادقة (Auth Repository Interface)
 * ================================================================
 * Clean Architecture - Domain Layer
 * هذه الواجهة تحدد كيفية تفاعل التطبيق مع مصدر بيانات المصادقة
 */

import { IUser, ILoginData, IRegisterData, IUpdateUserData } from '../entities/user.entity';
import { ITokens } from '../../../../shared/interfaces';

/**
 * واجهة بيانات Reset Token
 */
export interface IResetTokenData {
  userId: string;
  token: string;
  expiresAt: Date;
}

export interface IAuthRepository {
  /**
   * تسجيل الدخول
   */
  login(loginData: ILoginData): Promise<{ user: IUser; tokens: ITokens }>;

  /**
   * تسجيل الخروج
   */
  logout(userId: string): Promise<void>;

  /**
   * تجديد التوكن
   */
  refreshToken(refreshToken: string): Promise<ITokens>;

  /**
   * الحصول على مستخدم بواسطة البريد الإلكتروني
   */
  findByEmail(email: string): Promise<IUser | null>;

  /**
   * الحصول على مستخدم بواسطة ID
   */
  findById(id: string): Promise<IUser | null>;

  /**
   * إنشاء مستخدم جديد
   */
  createUser(userData: IRegisterData): Promise<IUser>;

  /**
   * تحديث مستخدم
   */
  updateUser(id: string, userData: IUpdateUserData): Promise<IUser>;

  /**
   * تحديث كلمة المرور
   */
  updatePassword(id: string, newPasswordHash: string): Promise<void>;

  /**
   * تعيين كلمة مرور مؤقتة
   */
  setTemporaryPassword(id: string, tempPasswordHash: string): Promise<void>;

  /**
   * التحقق من صحة التوكن
   */
  validateToken(token: string): Promise<{ userId: string; role: string }>;

  /**
   * تغيير كلمة المرور (أول تسجيل دخول)
   */
  forceChangePassword(id: string, newPasswordHash: string): Promise<void>;

  /**
   * تعيين حالة المستخدم
   */
  setUserStatus(id: string, status: string): Promise<void>;

  /**
   * تحديث Refresh Token
   */
  updateRefreshToken(id: string, refreshToken: string | null): Promise<void>;

  /**
   * تسجيل محاولة فاشلة
   */
  recordFailedAttempt(id: string): Promise<void>;

  /**
   * إعادة تعيين محاولات تسجيل الدخول
   */
  resetLoginAttempts(id: string): Promise<void>;

  /**
   * تغيير الباسورد
   */
  changePassword(id: string, oldPassword: string, newPassword: string): Promise<void>;

  // ================================================================
  // ✅ NEW: Forgot & Reset Password Methods
  // ================================================================

  /**
   * ✅ NEW: حفظ توكن إعادة تعيين كلمة المرور
   * @param userId - معرف المستخدم
   * @param token - التوكن العشوائي
   * @param expiresAt - تاريخ انتهاء الصلاحية
   */
  saveResetToken(userId: string, token: string, expiresAt: Date): Promise<void>;

  /**
   * ✅ NEW: البحث عن توكن إعادة تعيين كلمة المرور
   * @param token - التوكن المراد البحث عنه
   * @returns بيانات التوكن أو null
   */
  findResetToken(token: string): Promise<IResetTokenData | null>;

  /**
   * ✅ NEW: حذف توكن إعادة تعيين كلمة المرور
   * @param token - التوكن المراد حذفه
   */
  deleteResetToken(token: string): Promise<void>;

  /**
   * ✅ NEW: حذف جميع توكنات إعادة التعيين لمستخدم
   * @param userId - معرف المستخدم
   */
  deleteAllResetTokens(userId: string): Promise<void>;
}