/**
 * ================================================================
 * 📌 نموذج الحضور (Attendance Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceDocument extends Document {
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  lectureSessionId: string;
  courseOfferingId: string;
  courseName?: string;
  courseCode?: string;
  status: string;
  checkInTime: Date;
  method: string;
  location?: {
    type: string;
    coordinates: [number, number];
  };
  bleSignature?: string;
  isVerified: boolean;
  isOffline: boolean;
  syncedAt?: Date;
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

const AttendanceSchema = new Schema<IAttendanceDocument>(
  {
    studentId: {
      type: String,
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      trim: true,
    },
    studentEmail: {
      type: String,
      trim: true,
    },
    lectureSessionId: {
      type: String,
      required: true,
      index: true,
    },
    courseOfferingId: {
      type: String,
      required: true,
      index: true,
    },
    courseName: {
      type: String,
      trim: true,
    },
    courseCode: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'excused'],
      required: true,
      default: 'present',
      index: true,
    },
    checkInTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    method: {
      type: String,
      enum: ['ble', 'manual', 'qr', 'face', 'sync'],
      required: true,
      default: 'ble',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        index: '2dsphere',
      },
    },
    bleSignature: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    isOffline: {
      type: Boolean,
      default: false,
      index: true,
    },
    syncedAt: {
      type: Date,
    },
    deviceInfo: {
      deviceId: String,
      platform: String,
      appVersion: String,
    },
    metadata: {
      ipAddress: String,
      userAgent: String,
    },
  },
  {
    timestamps: true,
  }
);

AttendanceSchema.index({ studentId: 1, lectureSessionId: 1 }, { unique: true });
AttendanceSchema.index({ studentId: 1, checkInTime: -1 });
AttendanceSchema.index({ courseOfferingId: 1, status: 1 });
AttendanceSchema.index({ isOffline: 1, syncedAt: 1 });

export const AttendanceModel = mongoose.model<IAttendanceDocument>('Attendance', AttendanceSchema);
export default AttendanceModel;