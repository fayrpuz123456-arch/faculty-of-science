/**
 * ================================================================
 * 📌 خدمة التقارير
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { IReportRepository, ReportFilter } from '../../domain/repositories/report.repository';
import { ReportEntity } from '../../domain/entities/report.entity';
import { logger } from '../../../../core/logger';
import { IAttendanceRepository } from '../../../attendance/domain/repositories/attendance.repository';
import { ICourseRepository } from '../../../courses/domain/repositories/course.repository';
import { IStudentRepository } from '../../../students/domain/repositories/student.repository';

export interface GenerateReportInput {
  type: 'attendance' | 'absence' | 'course' | 'professor' | 'student' | 'daily' | 'weekly' | 'monthly' | 'semester';
  title: string;
  description?: string;
  parameters: {
    courseId?: string;
    professorId?: string;
    studentId?: string;
    departmentId?: string;
    fromDate?: Date;
    toDate?: Date;
    semester?: string;
    year?: number;
  };
  format?: 'pdf' | 'excel' | 'csv' | 'json';
  generatedBy: string;
}

export interface ReportData {
  summary: {
    total: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  };
  details: any[];
  charts?: any;
}

export class ReportService {
  constructor(
    private reportRepository: IReportRepository,
    private attendanceRepository: IAttendanceRepository,
    private courseRepository: ICourseRepository,
    private studentRepository: IStudentRepository
  ) {}

  async getReportById(id: string): Promise<ReportEntity> {
    const report = await this.reportRepository.findById(id);
    if (!report) {
      throw new Error('Report not found');
    }
    return new ReportEntity(report);
  }

  async getReports(
    filter?: ReportFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ reports: ReportEntity[]; total: number }> {
    const result = await this.reportRepository.findAll(filter, limit, offset);
    return {
      reports: result.reports.map((r) => new ReportEntity(r)),
      total: result.total,
    };
  }

  async generateReport(input: GenerateReportInput): Promise<ReportEntity> {
    // إنشاء التقرير
    const report = await this.reportRepository.create({
      type: input.type,
      title: input.title,
      description: input.description,
      generatedBy: input.generatedBy,
      generatedAt: new Date(),
      parameters: input.parameters,
      format: input.format || 'pdf',
      status: 'processing',
    });

    // توليد بيانات التقرير
    let data: ReportData;

    switch (input.type) {
      case 'attendance':
      case 'absence':
        data = await this.generateAttendanceReport(input.parameters);
        break;
      case 'course':
        data = await this.generateCourseReport(input.parameters);
        break;
      case 'student':
        data = await this.generateStudentReport(input.parameters);
        break;
      default:
        data = await this.generateGeneralReport(input.parameters);
    }

    // تحديث التقرير بالبيانات
    const updatedReport = await this.reportRepository.update(report.id, {
      data: data,
      status: 'completed',
    });

    logger.info(`📊 Report generated: ${input.title} by ${input.generatedBy}`);
    return new ReportEntity(updatedReport);
  }

  private async generateAttendanceReport(parameters: any): Promise<ReportData> {
    const { studentId, fromDate, toDate } = parameters;

    const filter: any = {};
    if (studentId) filter.studentId = studentId;
    if (fromDate) filter.fromDate = fromDate;
    if (toDate) filter.toDate = toDate;

    const result = await this.attendanceRepository.findAll(filter);

    const attendances = result.attendances;
    const total = attendances.length;
    const present = attendances.filter((a) => a.status === 'present').length;
    const absent = attendances.filter((a) => a.status === 'absent').length;
    const late = attendances.filter((a) => a.status === 'late').length;
    const excused = attendances.filter((a) => a.status === 'excused').length;
    const percentage = total > 0 ? (present / total * 100) : 0;

    return {
      summary: {
        total,
        present,
        absent,
        late,
        excused,
        percentage,
      },
      details: attendances.map((a) => ({
        studentId: a.studentId,
        status: a.status,
        checkInTime: a.checkInTime,
        method: a.method,
        courseOfferingId: a.courseOfferingId,
      })),
    };
  }

  private async generateCourseReport(_parameters: any): Promise<ReportData> {
    const courses = await this.courseRepository.findAll({ status: 'active' });

    const courseData = courses.courses.map((course) => ({
      code: course.code,
      name: course.name,
      credits: course.credits,
      departmentName: course.departmentName,
      level: course.level,
      status: course.status,
    }));

    return {
      summary: {
        total: courses.total,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        percentage: 0,
      },
      details: courseData,
    };
  }

  private async generateStudentReport(_parameters: any): Promise<ReportData> {
    const students = await this.studentRepository.findAll({ status: 'active' });

    const studentData = students.students.map((student) => ({
      studentId: student.studentId,
      name: `${student.firstName} ${student.lastName}`,
      email: student.email,
      programName: student.programName,
      departmentName: student.departmentName,
      status: student.status,
    }));

    return {
      summary: {
        total: students.total,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        percentage: 0,
      },
      details: studentData,
    };
  }

  private async generateGeneralReport(_parameters: any): Promise<ReportData> {
    // توليد تقرير عام
    const courses = await this.courseRepository.count();
    const students = await this.studentRepository.count();
    const attendances = await this.attendanceRepository.count();

    return {
      summary: {
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        percentage: 0,
      },
      details: [
        { metric: 'المقررات', value: courses },
        { metric: 'الطلاب', value: students },
        { metric: 'سجلات الحضور', value: attendances },
      ],
    };
  }

  async deleteReport(id: string): Promise<void> {
    await this.reportRepository.delete(id);
    logger.info(`🗑️ Report deleted: ${id}`);
  }

  async getReportStatus(id: string): Promise<string> {
    const report = await this.reportRepository.findById(id);
    if (!report) {
      throw new Error('Report not found');
    }
    return report.status;
  }
}