/**
 * ================================================================
 * 📌 خدمة الحضور
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IAttendanceRepository, AttendanceFilter, AttendanceStats } from '../../domain/repositories/attendance.repository';
import { AttendanceEntity } from '../../domain/entities/attendance.entity';
import { logger } from '../../../../core/logger';

export interface MarkAttendanceInput {
  studentId: string;
  lectureSessionId: string;
  courseOfferingId: string;
  method?: 'ble' | 'manual' | 'qr' | 'face' | 'sync';
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  bleSignature?: string;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    appVersion: string;
  };
  ipAddress?: string;
  userAgent?: string;
  isOffline?: boolean;
  biometricToken?: string;
  isBiometricVerified?: boolean;
}

export interface UpdateAttendanceInput {
  status?: 'present' | 'absent' | 'late' | 'excused';
  method?: 'ble' | 'manual' | 'qr' | 'face' | 'sync';
  isVerified?: boolean;
  isOffline?: boolean;
  isBiometricVerified?: boolean;
}

export class AttendanceService {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async getAttendanceById(id: string): Promise<AttendanceEntity> {
    const attendance = await this.attendanceRepository.findById(id);
    if (!attendance) {
      throw new Error('Attendance record not found');
    }
    return new AttendanceEntity(attendance);
  }

  async getAttendances(
    filter?: AttendanceFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ attendances: AttendanceEntity[]; total: number }> {
    const result = await this.attendanceRepository.findAll(filter, limit, offset);
    return {
      attendances: result.attendances.map((a) => new AttendanceEntity(a)),
      total: result.total,
    };
  }

  async getStudentAttendances(
    studentId: string,
    filter?: AttendanceFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ attendances: AttendanceEntity[]; total: number }> {
    const result = await this.attendanceRepository.findByStudent(studentId, filter, limit, offset);
    return {
      attendances: result.attendances.map((a) => new AttendanceEntity(a)),
      total: result.total,
    };
  }

  async getStudentStats(studentId: string, courseOfferingId?: string): Promise<AttendanceStats> {
    return this.attendanceRepository.getStats(studentId, courseOfferingId);
  }

  async markAttendance(input: MarkAttendanceInput): Promise<AttendanceEntity> {
    // التحقق من عدم وجود تكرار
    const exists = await this.attendanceRepository.checkExists(
      input.studentId,
      input.lectureSessionId
    );

    if (exists) {
      throw new Error('Attendance already recorded for this session');
    }

    const attendance = await this.attendanceRepository.markAttendance({
      studentId: input.studentId,
      lectureSessionId: input.lectureSessionId,
      courseOfferingId: input.courseOfferingId,
      method: input.method || 'ble',
      status: 'present',
      checkInTime: new Date(),
      location: input.location,
      bleSignature: input.bleSignature,
      isVerified: true,
      isOffline: input.isOffline || false,
      biometricToken: input.biometricToken,
      isBiometricVerified: input.isBiometricVerified || false,
      deviceInfo: input.deviceInfo,
      metadata: {
        ipAddress: input.ipAddress || '',
        userAgent: input.userAgent || '',
      },
    });

    logger.info(`✅ Attendance marked: Student ${input.studentId} - Session ${input.lectureSessionId}`);
    return new AttendanceEntity(attendance);
  }

  async markOfflineAttendance(input: MarkAttendanceInput): Promise<AttendanceEntity> {
    const attendance = await this.attendanceRepository.markAttendance({
      studentId: input.studentId,
      lectureSessionId: input.lectureSessionId,
      courseOfferingId: input.courseOfferingId,
      method: input.method || 'sync',
      status: 'present',
      checkInTime: new Date(),
      location: input.location,
      bleSignature: input.bleSignature,
      isVerified: false,
      isOffline: true,
      biometricToken: input.biometricToken,
      isBiometricVerified: input.isBiometricVerified || false,
      deviceInfo: input.deviceInfo,
      metadata: {
        ipAddress: input.ipAddress || '',
        userAgent: input.userAgent || '',
      },
    });

    logger.info(`📱 Offline attendance marked: Student ${input.studentId}`);
    return new AttendanceEntity(attendance);
  }

  async updateAttendance(id: string, input: UpdateAttendanceInput): Promise<AttendanceEntity> {
    const attendance = await this.attendanceRepository.update(id, {
      status: input.status,
      method: input.method,
      isVerified: input.isVerified,
      isOffline: input.isOffline,
      isBiometricVerified: input.isBiometricVerified,
    });

    logger.info(`📝 Attendance updated: ${id}`);
    return new AttendanceEntity(attendance);
  }

  async syncOfflineAttendances(): Promise<number> {
    const offlineAttendances = await this.attendanceRepository.findOffline();
    let synced = 0;

    for (const attendance of offlineAttendances) {
      try {
        await this.attendanceRepository.syncOffline(attendance.id);
        synced++;
      } catch (error) {
        logger.error(`❌ Failed to sync attendance ${attendance.id}:`, error);
      }
    }

    logger.info(`🔄 Synced ${synced} offline attendance records`);
    return synced;
  }

  async deleteAttendance(id: string): Promise<void> {
    await this.attendanceRepository.delete(id);
    logger.info(`🗑️ Attendance deleted: ${id}`);
  }

  async getAttendanceStats(studentId: string, courseOfferingId?: string): Promise<AttendanceStats> {
    return this.attendanceRepository.getStats(studentId, courseOfferingId);
  }

  async countAttendances(filter?: AttendanceFilter): Promise<number> {
    return this.attendanceRepository.count(filter);
  }
}