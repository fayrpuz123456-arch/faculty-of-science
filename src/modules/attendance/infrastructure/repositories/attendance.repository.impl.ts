/**
 * ================================================================
 * 📌 تنفيذ مستودع الحضور
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IAttendanceRepository, AttendanceFilter, AttendanceStats } from '../../domain/repositories/attendance.repository';
import { IAttendance } from '../../domain/entities/attendance.entity';
import { AttendanceModel } from '../models/attendance.model';

export class AttendanceRepositoryImpl implements IAttendanceRepository {
  async findById(id: string): Promise<IAttendance | null> {
    const doc = await AttendanceModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: AttendanceFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ attendances: IAttendance[]; total: number }> {
    const query: any = {};

    if (filter?.studentId) query.studentId = filter.studentId;
    if (filter?.courseOfferingId) query.courseOfferingId = filter.courseOfferingId;
    if (filter?.lectureSessionId) query.lectureSessionId = filter.lectureSessionId;
    if (filter?.status) query.status = filter.status;
    if (filter?.method) query.method = filter.method;
    if (filter?.isVerified !== undefined) query.isVerified = filter.isVerified;
    if (filter?.isOffline !== undefined) query.isOffline = filter.isOffline;

    if (filter?.fromDate || filter?.toDate) {
      query.checkInTime = {};
      if (filter.fromDate) query.checkInTime.$gte = filter.fromDate;
      if (filter.toDate) query.checkInTime.$lte = filter.toDate;
    }

    const [docs, total] = await Promise.all([
      AttendanceModel.find(query).skip(offset).limit(limit).sort({ checkInTime: -1 }),
      AttendanceModel.countDocuments(query),
    ]);

    return {
      attendances: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByStudent(
    studentId: string,
    filter?: AttendanceFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ attendances: IAttendance[]; total: number }> {
    return this.findAll({ ...filter, studentId }, limit, offset);
  }

  async findByCourse(
    courseOfferingId: string,
    filter?: AttendanceFilter
  ): Promise<IAttendance[]> {
    const query: any = { courseOfferingId };
    if (filter?.status) query.status = filter.status;
    if (filter?.fromDate || filter?.toDate) {
      query.checkInTime = {};
      if (filter.fromDate) query.checkInTime.$gte = filter.fromDate;
      if (filter.toDate) query.checkInTime.$lte = filter.toDate;
    }

    const docs = await AttendanceModel.find(query).sort({ checkInTime: -1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByLectureSession(lectureSessionId: string): Promise<IAttendance[]> {
    const docs = await AttendanceModel.find({ lectureSessionId });
    return docs.map((doc) => this.toDomain(doc));
  }

  async findOffline(): Promise<IAttendance[]> {
    const docs = await AttendanceModel.find({
      isOffline: true,
      syncedAt: null,
    });
    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<IAttendance>): Promise<IAttendance> {
    const doc = new AttendanceModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<IAttendance>): Promise<IAttendance> {
    const doc = await AttendanceModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Attendance not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await AttendanceModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error('Attendance not found');
    }
  }

  async getStats(studentId: string, courseOfferingId?: string): Promise<AttendanceStats> {
    const query: any = { studentId };
    if (courseOfferingId) query.courseOfferingId = courseOfferingId;

    const [total, present, absent, late, excused] = await Promise.all([
      AttendanceModel.countDocuments(query),
      AttendanceModel.countDocuments({ ...query, status: 'present' }),
      AttendanceModel.countDocuments({ ...query, status: 'absent' }),
      AttendanceModel.countDocuments({ ...query, status: 'late' }),
      AttendanceModel.countDocuments({ ...query, status: 'excused' }),
    ]);

    const percentage = total > 0 ? (present / total * 100) : 0;

    return {
      total,
      present,
      absent,
      late,
      excused,
      percentage,
    };
  }

  async count(filter?: AttendanceFilter): Promise<number> {
    const query: any = {};
    if (filter?.studentId) query.studentId = filter.studentId;
    if (filter?.courseOfferingId) query.courseOfferingId = filter.courseOfferingId;
    if (filter?.status) query.status = filter.status;
    return AttendanceModel.countDocuments(query);
  }

  async checkExists(studentId: string, lectureSessionId: string): Promise<boolean> {
    const count = await AttendanceModel.countDocuments({
      studentId,
      lectureSessionId,
    });
    return count > 0;
  }

  async markAttendance(data: Partial<IAttendance>): Promise<IAttendance> {
    return this.create(data);
  }

  async syncOffline(attendanceId: string): Promise<IAttendance> {
    const doc = await AttendanceModel.findByIdAndUpdate(
      attendanceId,
      {
        isOffline: false,
        isVerified: true,
        syncedAt: new Date(),
      },
      { new: true }
    );
    if (!doc) {
      throw new Error('Attendance not found');
    }
    return this.toDomain(doc);
  }

  private toDomain(doc: any): IAttendance {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      studentId: obj.studentId || '',
      studentName: obj.studentName,
      studentEmail: obj.studentEmail,
      lectureSessionId: obj.lectureSessionId || '',
      courseOfferingId: obj.courseOfferingId || '',
      courseName: obj.courseName,
      courseCode: obj.courseCode,
      status: obj.status || 'present',
      checkInTime: obj.checkInTime || new Date(),
      method: obj.method || 'ble',
      location: obj.location,
      bleSignature: obj.bleSignature,
      isVerified: obj.isVerified ?? true,
      isOffline: obj.isOffline ?? false,
      syncedAt: obj.syncedAt,
      deviceInfo: obj.deviceInfo,
      metadata: obj.metadata,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}