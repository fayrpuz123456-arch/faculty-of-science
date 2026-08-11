/**
 * ================================================================
 * 📌 تنفيذ مستودع المستخدمين
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IUserRepository, UserFilter } from '../../domain/repositories/user.repository';
import { IUser } from '../../../auth/domain/entities/user.entity';
import { UserRole, UserStatus } from '../../../../core/constants';
import { UserModel, IUserDocument } from '../../../auth/infrastructure/models/user.model';
import { RefreshTokenModel } from '../../../auth/infrastructure/models/refresh-token.model';

/**
 * تنفيذ مستودع المستخدمين
 */
export class UserRepositoryImpl implements IUserRepository {
  /**
   * الحصول على مستخدم بواسطة ID
   */
  async findById(id: string): Promise<IUser | null> {
    const doc = await UserModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على مستخدم بواسطة البريد الإلكتروني
   */
  async findByEmail(email: string): Promise<IUser | null> {
    const doc = await UserModel.findOne({ email });
    if (!doc) return null;
    return this.toDomain(doc);
  }

  /**
   * الحصول على جميع المستخدمين
   */
  async findAll(
    filter?: UserFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ users: IUser[]; total: number }> {
    const query: any = {};

    if (filter?.role) query.role = filter.role;
    if (filter?.status) query.status = filter.status;

    if (filter?.search) {
      query.$or = [
        { firstName: { $regex: filter.search, $options: 'i' } },
        { lastName: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
      ];
    }

    if (filter?.fromDate || filter?.toDate) {
      query.createdAt = {};
      if (filter.fromDate) query.createdAt.$gte = filter.fromDate;
      if (filter.toDate) query.createdAt.$lte = filter.toDate;
    }

    const [docs, total] = await Promise.all([
      UserModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      UserModel.countDocuments(query),
    ]);

    return {
      users: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  /**
   * إنشاء مستخدم جديد
   */
  async create(userData: Partial<IUser>): Promise<IUser> {
    const doc = new UserModel({
      email: userData.email,
      passwordHash: userData.passwordHash,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role || UserRole.STUDENT,
      status: userData.status || UserStatus.PENDING,
    });

    await doc.save();
    return this.toDomain(doc);
  }

  /**
   * تحديث مستخدم
   */
  async update(id: string, userData: Partial<IUser>): Promise<IUser> {
    const doc = await UserModel.findByIdAndUpdate(
      id,
      {
        $set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          middleName: userData.middleName,
          phoneNumber: userData.phoneNumber,
          profilePhoto: userData.profilePhoto,
        },
      },
      { new: true, runValidators: true }
    );

    if (!doc) {
      throw new Error('User not found');
    }

    return this.toDomain(doc);
  }

  /**
   * حذف مستخدم (Soft Delete)
   */
  async delete(id: string): Promise<void> {
    const result = await UserModel.findByIdAndUpdate(id, {
      status: UserStatus.INACTIVE,
      deletedAt: new Date(),
    });

    if (!result) {
      throw new Error('User not found');
    }
  }

  /**
   * تغيير حالة المستخدم
   */
  async changeStatus(id: string, status: UserStatus): Promise<IUser> {
    const doc = await UserModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!doc) {
      throw new Error('User not found');
    }

    return this.toDomain(doc);
  }

  /**
   * تغيير دور المستخدم
   */
  async changeRole(id: string, role: UserRole): Promise<IUser> {
    const doc = await UserModel.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    );

    if (!doc) {
      throw new Error('User not found');
    }

    return this.toDomain(doc);
  }

  /**
   * البحث عن المستخدمين
   */
  async search(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ users: IUser[]; total: number }> {
    const searchQuery = {
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    };

    const [docs, total] = await Promise.all([
      UserModel.find(searchQuery).skip(offset).limit(limit).sort({ createdAt: -1 }),
      UserModel.countDocuments(searchQuery),
    ]);

    return {
      users: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  /**
   * الحصول على عدد المستخدمين
   */
  async count(filter?: UserFilter): Promise<number> {
    const query: any = {};

    if (filter?.role) query.role = filter.role;
    if (filter?.status) query.status = filter.status;

    return UserModel.countDocuments(query);
  }

  /**
   * التحقق من وجود مستخدم
   */
  async exists(email: string): Promise<boolean> {
    const count = await UserModel.countDocuments({ email });
    return count > 0;
  }

  /**
   * تحديث Refresh Token
   */
  async updateRefreshToken(id: string, refreshToken: string | null): Promise<void> {
    const result = await UserModel.findByIdAndUpdate(id, {
      $set: { refreshToken },
    });

    if (!result) {
      throw new Error('User not found');
    }
  }

  /**
   * تحديث آخر تسجيل دخول
   */
  async updateLastLogin(id: string): Promise<void> {
    const result = await UserModel.findByIdAndUpdate(id, {
      $set: { lastLogin: new Date() },
    });

    if (!result) {
      throw new Error('User not found');
    }
  }

  // ================================================================
  // ✅ دوال إضافية لتغيير كلمة المرور (NEW)
  // ================================================================

  /**
   * تحديث كلمة المرور
   */
  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    const result = await UserModel.findByIdAndUpdate(userId, {
      $set: {
        passwordHash: passwordHash,
        passwordChanged: true,
        temporaryPassword: null,
        passwordExpiresAt: null,
      },
    });

    if (!result) {
      throw new Error('User not found');
    }
  }

  /**
   * إلغاء جميع Refresh Tokens للمستخدم
   */
  async revokeAllRefreshTokens(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId },
      { isRevoked: true }
    );
  }

  /**
   * تحويل Mongoose Document إلى Domain Entity
   */
  private toDomain(doc: IUserDocument): IUser {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      email: obj.email,
      passwordHash: obj.passwordHash,
      firstName: obj.firstName,
      lastName: obj.lastName,
      middleName: obj.middleName,
      phoneNumber: obj.phoneNumber,
      profilePhoto: obj.profilePhoto,
      role: obj.role as UserRole,
      status: obj.status as UserStatus,
      emailVerified: obj.emailVerified,
      phoneVerified: obj.phoneVerified,
      lastLogin: obj.lastLogin,
      refreshToken: obj.refreshToken,
      temporaryPassword: obj.temporaryPassword,
      passwordChanged: obj.passwordChanged,
      passwordExpiresAt: obj.passwordExpiresAt,
      loginAttempts: obj.loginAttempts,
      lockUntil: obj.lockUntil,
      createdBy: obj.createdBy?.toString(),
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}