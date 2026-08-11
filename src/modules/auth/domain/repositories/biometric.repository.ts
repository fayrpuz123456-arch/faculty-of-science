/**
 * ================================================================
 * 📌 واجهة مستودع المصادقة البيومترية (Biometric Repository Interface)
 * ================================================================
 * Clean Architecture - Domain Layer
 * هذه الواجهة تحدد كيفية تفاعل التطبيق مع بيانات البصمة
 */

import { IBiometric } from '../entities/biometric.entity';

/**
 * واجهة مستودع البصمة
 */
export interface IBiometricRepository {
  /**
   * الحصول على بصمة بواسطة ID
   */
  findById(id: string): Promise<IBiometric | null>;

  /**
   * الحصول على بصمة بواسطة التوكن
   */
  findByToken(token: string): Promise<IBiometric | null>;

  /**
   * الحصول على بصمة بواسطة userId
   */
  findByUserId(userId: string): Promise<IBiometric | null>;

  /**
   * الحصول على بصمة بواسطة userId و deviceId
   */
  findByUserIdAndDevice(userId: string, deviceId: string): Promise<IBiometric | null>;

  /**
   * الحصول على جميع بصمات المستخدم
   */
  findAllByUserId(userId: string): Promise<IBiometric[]>;

  /**
   * إنشاء بصمة جديدة
   */
  create(data: Partial<IBiometric>): Promise<IBiometric>;

  /**
   * تحديث بصمة
   */
  update(id: string, data: Partial<IBiometric>): Promise<IBiometric>;

  /**
   * حذف بصمة
   */
  delete(id: string): Promise<void>;

  /**
   * حذف جميع بصمات المستخدم
   */
  deleteByUserId(userId: string): Promise<number>;

  /**
   * تحديث وقت آخر استخدام
   */
  updateLastUsed(id: string): Promise<IBiometric>;

  /**
   * زيادة عدد المحاولات الفاشلة
   */
  incrementFailedAttempts(id: string): Promise<IBiometric>;

  /**
   * إعادة تعيين محاولات الفشل
   */
  resetFailedAttempts(id: string): Promise<IBiometric>;

  /**
   * تعطيل بصمة
   */
  deactivate(id: string): Promise<IBiometric>;

  /**
   * تعطيل بصمة لجهاز معين
   */
  deactivateByDevice(userId: string, deviceId: string): Promise<void>;

  /**
   * تعطيل جميع بصمات المستخدم
   */
  deactivateAll(userId: string): Promise<void>;

  /**
   * التحقق من وجود بصمة للمستخدم
   */
  exists(userId: string): Promise<boolean>;

  /**
   * عدد بصمات المستخدم
   */
  count(userId: string): Promise<number>;
}