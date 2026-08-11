/**
 * ================================================================
 * 📌 كيان المصادقة البيومترية (Biometric Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 * هذا الكيان يمثل بيانات البصمة أو Face ID للمستخدم
 */

import { Types } from 'mongoose';

/**
 * واجهة بيانات المصادقة البيومترية
 */
export interface IBiometric {
  id: string;
  userId: string;
  biometricType: 'fingerprint' | 'face_id' | 'both';
  biometricToken: string; // مشفر
  deviceId: string;
  deviceName: string;
  platform: 'android' | 'ios' | 'web';
  isActive: boolean;
  lastUsedAt?: Date;
  failedAttempts: number;
  lockedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * كيان المصادقة البيومترية (Domain Entity)
 */
export class BiometricEntity implements IBiometric {
  id: string;
  userId: string;
  biometricType: 'fingerprint' | 'face_id' | 'both';
  biometricToken: string;
  deviceId: string;
  deviceName: string;
  platform: 'android' | 'ios' | 'web';
  isActive: boolean;
  lastUsedAt?: Date;
  failedAttempts: number;
  lockedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IBiometric>) {
    this.id = data.id || new Types.ObjectId().toString();
    this.userId = data.userId || '';
    this.biometricType = data.biometricType || 'fingerprint';
    this.biometricToken = data.biometricToken || '';
    this.deviceId = data.deviceId || '';
    this.deviceName = data.deviceName || '';
    this.platform = data.platform || 'android';
    this.isActive = data.isActive ?? true;
    this.lastUsedAt = data.lastUsedAt;
    this.failedAttempts = data.failedAttempts || 0;
    this.lockedUntil = data.lockedUntil;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * التحقق من أن البصمة مفعلة
   */
  get isActiveBiometric(): boolean {
    return this.isActive;
  }

  /**
   * التحقق من أن البصمة مقفلة
   */
  get isLocked(): boolean {
    if (!this.lockedUntil) return false;
    return new Date() < this.lockedUntil;
  }

  /**
   * التحقق من أن البصمة من نوع بصمة إصبع
   */
  get isFingerprint(): boolean {
    return this.biometricType === 'fingerprint' || this.biometricType === 'both';
  }

  /**
   * التحقق من أن البصمة من نوع Face ID
   */
  get isFaceId(): boolean {
    return this.biometricType === 'face_id' || this.biometricType === 'both';
  }

  /**
   * تسجيل محاولة فاشلة
   */
  recordFailedAttempt(): void {
    this.failedAttempts += 1;
    this.updatedAt = new Date();

    // قفل البصمة بعد 5 محاولات فاشلة
    if (this.failedAttempts >= 5) {
      this.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 دقيقة
    }
  }

  /**
   * إعادة تعيين محاولات الفشل
   */
  resetFailedAttempts(): void {
    this.failedAttempts = 0;
    this.lockedUntil = undefined;
    this.updatedAt = new Date();
  }

  /**
   * تحديث وقت آخر استخدام
   */
  updateLastUsed(): void {
    this.lastUsedAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * تفعيل البصمة
   */
  activate(): void {
    this.isActive = true;
    this.failedAttempts = 0;
    this.lockedUntil = undefined;
    this.updatedAt = new Date();
  }

  /**
   * تعطيل البصمة
   */
  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  /**
   * تحديث التوكن البيومتري
   */
  updateToken(newToken: string): void {
    this.biometricToken = newToken;
    this.updatedAt = new Date();
  }

  /**
   * تحويل إلى JSON للـ API
   */
  toJSON(): Omit<IBiometric, 'biometricToken'> {
    const { biometricToken, ...data } = this;
    return {
      ...data,
      id: this.id,
      userId: this.userId,
      biometricType: this.biometricType,
      deviceId: this.deviceId,
      deviceName: this.deviceName,
      platform: this.platform,
      isActive: this.isActive,
      lastUsedAt: this.lastUsedAt,
      failedAttempts: this.failedAttempts,
      lockedUntil: this.lockedUntil,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * إنشاء كيان من البيانات الخام
   */
  static fromRaw(data: any): BiometricEntity {
    return new BiometricEntity({
      id: data.id || data._id?.toString(),
      userId: data.userId,
      biometricType: data.biometricType,
      biometricToken: data.biometricToken,
      deviceId: data.deviceId,
      deviceName: data.deviceName,
      platform: data.platform,
      isActive: data.isActive,
      lastUsedAt: data.lastUsedAt,
      failedAttempts: data.failedAttempts,
      lockedUntil: data.lockedUntil,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}

/**
 * واجهة بيانات تسجيل البصمة
 */
export interface IRegisterBiometricInput {
  userId: string;
  biometricType: 'fingerprint' | 'face_id' | 'both';
  biometricToken: string;
  deviceId: string;
  deviceName: string;
  platform: 'android' | 'ios' | 'web';
}

/**
 * واجهة بيانات تسجيل الدخول بالبصمة
 */
export interface ILoginWithBiometricInput {
  userId: string;
  biometricToken: string;
  deviceId: string;
}

/**
 * واجهة بيانات التحقق من البصمة
 */
export interface IVerifyBiometricInput {
  userId: string;
  biometricToken: string;
}