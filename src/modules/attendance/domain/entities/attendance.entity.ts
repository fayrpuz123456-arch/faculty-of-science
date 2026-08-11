/**
 * ================================================================
 * 📌 كيان الحضور (Attendance Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface IAttendance {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  lectureSessionId: string;
  courseOfferingId: string;
  courseName?: string;
  courseCode?: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  checkInTime: Date;
  method: 'ble' | 'manual' | 'qr' | 'face' | 'sync';
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  bleSignature?: string;
  isVerified: boolean;
  isOffline: boolean;
  syncedAt?: Date;
  biometricToken?: string;
  isBiometricVerified?: boolean;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    appVersion: string;
  };
  metadata?: {
    ipAddress: string;
    userAgent: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export class AttendanceEntity implements IAttendance {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  lectureSessionId: string;
  courseOfferingId: string;
  courseName?: string;
  courseCode?: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  checkInTime: Date;
  method: 'ble' | 'manual' | 'qr' | 'face' | 'sync';
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  bleSignature?: string;
  isVerified: boolean;
  isOffline: boolean;
  syncedAt?: Date;
  biometricToken?: string;
  isBiometricVerified?: boolean;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    appVersion: string;
  };
  metadata?: {
    ipAddress: string;
    userAgent: string;
  };
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IAttendance>) {
    this.id = data.id || '';
    this.studentId = data.studentId || '';
    this.studentName = data.studentName;
    this.studentEmail = data.studentEmail;
    this.lectureSessionId = data.lectureSessionId || '';
    this.courseOfferingId = data.courseOfferingId || '';
    this.courseName = data.courseName;
    this.courseCode = data.courseCode;
    this.status = data.status || 'present';
    this.checkInTime = data.checkInTime || new Date();
    this.method = data.method || 'ble';
    this.location = data.location;
    this.bleSignature = data.bleSignature;
    this.isVerified = data.isVerified ?? true;
    this.isOffline = data.isOffline ?? false;
    this.syncedAt = data.syncedAt;
    this.biometricToken = data.biometricToken;
    this.isBiometricVerified = data.isBiometricVerified ?? false;
    this.deviceInfo = data.deviceInfo;
    this.metadata = data.metadata;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get statusText(): string {
    switch (this.status) {
      case 'present': return '✅ حاضر';
      case 'absent': return '❌ غائب';
      case 'late': return '⏰ متأخر';
      case 'excused': return '📝 معذور';
      default: return this.status;
    }
  }

  get isPresent(): boolean {
    return this.status === 'present' || this.status === 'late';
  }

  get isExcused(): boolean {
    return this.status === 'excused';
  }

  toJSON() {
    return {
      id: this.id,
      studentId: this.studentId,
      studentName: this.studentName,
      studentEmail: this.studentEmail,
      lectureSessionId: this.lectureSessionId,
      courseOfferingId: this.courseOfferingId,
      courseName: this.courseName,
      courseCode: this.courseCode,
      status: this.status,
      statusText: this.statusText,
      checkInTime: this.checkInTime,
      method: this.method,
      location: this.location,
      bleSignature: this.bleSignature,
      isVerified: this.isVerified,
      isOffline: this.isOffline,
      syncedAt: this.syncedAt,
      isBiometricVerified: this.isBiometricVerified,
      deviceInfo: this.deviceInfo,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}