/**
 * ================================================================
 * 📌 واجهة مستودع الحضور
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { IAttendance } from '../entities/attendance.entity';

export interface AttendanceFilter {
  studentId?: string;
  courseOfferingId?: string;
  lectureSessionId?: string;
  status?: string;
  method?: string;
  fromDate?: Date;
  toDate?: Date;
  isVerified?: boolean;
  isOffline?: boolean;
}

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface IAttendanceRepository {
  findById(id: string): Promise<IAttendance | null>;
  findAll(filter?: AttendanceFilter, limit?: number, offset?: number): Promise<{
    attendances: IAttendance[];
    total: number;
  }>;
  findByStudent(studentId: string, filter?: AttendanceFilter, limit?: number, offset?: number): Promise<{
    attendances: IAttendance[];
    total: number;
  }>;
  findByCourse(courseOfferingId: string, filter?: AttendanceFilter): Promise<IAttendance[]>;
  findByLectureSession(lectureSessionId: string): Promise<IAttendance[]>;
  findOffline(): Promise<IAttendance[]>;
  create(data: Partial<IAttendance>): Promise<IAttendance>;
  update(id: string, data: Partial<IAttendance>): Promise<IAttendance>;
  delete(id: string): Promise<void>;
  getStats(studentId: string, courseOfferingId?: string): Promise<AttendanceStats>;
  count(filter?: AttendanceFilter): Promise<number>;
  checkExists(studentId: string, lectureSessionId: string): Promise<boolean>;
  markAttendance(data: Partial<IAttendance>): Promise<IAttendance>;
  syncOffline(attendanceId: string): Promise<IAttendance>;
}