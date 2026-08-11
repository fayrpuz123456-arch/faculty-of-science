/**
 * ================================================================
 * 📌 تنفيذ مستودع المصادقة البيومترية (Biometric Repository Implementation)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 * هذا الملف ينفذ واجهة IBiometricRepository باستخدام Mongoose
 */

import { IBiometricRepository } from '../../domain/repositories/biometric.repository';
import { IBiometric } from '../../domain/entities/biometric.entity';
import { BiometricModel, IBiometricDocument } from '../models/biometric.model';
import { Types } from 'mongoose';

export class BiometricRepositoryImpl implements IBiometricRepository {
  /**
   * الحصول على بصمة بواسطة ID
   */
  async findById(id: string): Promise<IBiometric | null> {
    const doc = await BiometricModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على بصمة بواسطة التوكن
   */
  async findByToken(token: string): Promise<IBiometric | null> {
    const doc = await BiometricModel.findByToken(token);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على بصمة بواسطة userId
   */
  async findByUserId(userId: string): Promise<IBiometric | null> {
    const doc = await BiometricModel.findByUserId(userId);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على بصمة بواسطة userId و deviceId
   */
  async findByUserIdAndDevice(userId: string, deviceId: string): Promise<IBiometric | null> {
    const doc = await BiometricModel.findOne({
      userId: new Types.ObjectId(userId),
      deviceId,
    });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على جميع بصمات المستخدم
   */
  async findAllByUserId(userId: string): Promise<IBiometric[]> {
    const docs = await BiometricModel.find({
      userId: new Types.ObjectId(userId),
    }).sort({ createdAt: -1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * إنشاء بصمة جديدة
   */
  async create(data: Partial<IBiometric>): Promise<IBiometric> {
    const doc = new BiometricModel({
      userId: new Types.ObjectId(data.userId),
      biometricType: data.biometricType,
      biometricToken: data.biometricToken,
      deviceId: data.deviceId,
      deviceName: data.deviceName,
      platform: data.platform,
      isActive: data.isActive ?? true,
      failedAttempts: data.failedAttempts ?? 0,
    });
    await doc.save();
    return this.toDomain(doc);
  }

  /**
   * تحديث بصمة
   */
  async update(id: string, data: Partial<IBiometric>): Promise<IBiometric> {
    const doc = await BiometricModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(data.biometricType && { biometricType: data.biometricType }),
          ...(data.biometricToken && { biometricToken: data.biometricToken }),
          ...(data.deviceName && { deviceName: data.deviceName }),
          ...(data.platform && { platform: data.platform }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.failedAttempts !== undefined && { failedAttempts: data.failedAttempts }),
          ...(data.lockedUntil !== undefined && { lockedUntil: data.lockedUntil }),
        },
        updatedAt: new Date(),
      },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Biometric not found');
    }
    return this.toDomain(doc);
  }

  /**
   * حذف بصمة
   */
  async delete(id: string): Promise<void> {
    const result = await BiometricModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error('Biometric not found');
    }
  }

  /**
   * حذف جميع بصمات المستخدم
   */
  async deleteByUserId(userId: string): Promise<number> {
    return BiometricModel.deleteByUserId(userId);
  }

  /**
   * تحديث وقت آخر استخدام
   */
  async updateLastUsed(id: string): Promise<IBiometric> {
    const doc = await BiometricModel.findByIdAndUpdate(
      id,
      {
        $set: {
          lastUsedAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!doc) {
      throw new Error('Biometric not found');
    }
    return this.toDomain(doc);
  }

  /**
   * زيادة عدد المحاولات الفاشلة
   */
  async incrementFailedAttempts(id: string): Promise<IBiometric> {
    const doc = await BiometricModel.findById(id);
    if (!doc) {
      throw new Error('Biometric not found');
    }

    doc.failedAttempts += 1;
    if (doc.failedAttempts >= 5) {
      doc.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 دقيقة
    }
    await doc.save();

    return this.toDomain(doc);
  }

  /**
   * إعادة تعيين محاولات الفشل
   */
  async resetFailedAttempts(id: string): Promise<IBiometric> {
    const doc = await BiometricModel.findByIdAndUpdate(
      id,
      {
        $set: {
          failedAttempts: 0,
          lockedUntil: null,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!doc) {
      throw new Error('Biometric not found');
    }
    return this.toDomain(doc);
  }

  /**
   * تعطيل بصمة
   */
  async deactivate(id: string): Promise<IBiometric> {
    const doc = await BiometricModel.findByIdAndUpdate(
      id,
      {
        $set: {
          isActive: false,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!doc) {
      throw new Error('Biometric not found');
    }
    return this.toDomain(doc);
  }

  /**
   * تعطيل بصمة لجهاز معين
   */
  async deactivateByDevice(userId: string, deviceId: string): Promise<void> {
    await BiometricModel.updateMany(
      {
        userId: new Types.ObjectId(userId),
        deviceId,
      },
      {
        $set: {
          isActive: false,
          updatedAt: new Date(),
        },
      }
    );
  }

  /**
   * تعطيل جميع بصمات المستخدم
   */
  async deactivateAll(userId: string): Promise<void> {
    await BiometricModel.updateMany(
      {
        userId: new Types.ObjectId(userId),
      },
      {
        $set: {
          isActive: false,
          updatedAt: new Date(),
        },
      }
    );
  }

  /**
   * التحقق من وجود بصمة للمستخدم
   */
  async exists(userId: string): Promise<boolean> {
    const count = await BiometricModel.countDocuments({
      userId: new Types.ObjectId(userId),
      isActive: true,
    });
    return count > 0;
  }

  /**
   * عدد بصمات المستخدم
   */
  async count(userId: string): Promise<number> {
    return BiometricModel.countDocuments({
      userId: new Types.ObjectId(userId),
      isActive: true,
    });
  }

  /**
   * تحويل Mongoose Document إلى Domain Entity
   */
  private toDomain(doc: IBiometricDocument): IBiometric {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      userId: obj.userId.toString(),
      biometricType: obj.biometricType as 'fingerprint' | 'face_id' | 'both',
      biometricToken: obj.biometricToken,
      deviceId: obj.deviceId,
      deviceName: obj.deviceName,
      platform: obj.platform as 'android' | 'ios' | 'web',
      isActive: obj.isActive,
      lastUsedAt: obj.lastUsedAt,
      failedAttempts: obj.failedAttempts,
      lockedUntil: obj.lockedUntil,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}