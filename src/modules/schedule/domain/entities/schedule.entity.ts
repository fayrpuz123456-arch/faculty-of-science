/**
 * ================================================================
 * 📌 كيان الجدول الدراسي (Schedule Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface ISchedule {
  id: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  professorId: string;
  professorName: string;
  classroomId: string;
  classroomName: string;
  dayOfWeek: number; // 0 = Monday, 6 = Sunday
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  semester: string;
  year: number;
  color?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export class ScheduleEntity implements ISchedule {
  id: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  professorId: string;
  professorName: string;
  classroomId: string;
  classroomName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  semester: string;
  year: number;
  color?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<ISchedule>) {
    this.id = data.id || '';
    this.courseId = data.courseId || '';
    this.courseCode = data.courseCode || '';
    this.courseName = data.courseName || '';
    this.professorId = data.professorId || '';
    this.professorName = data.professorName || '';
    this.classroomId = data.classroomId || '';
    this.classroomName = data.classroomName || '';
    this.dayOfWeek = data.dayOfWeek ?? 0;
    this.startTime = data.startTime || '09:00';
    this.endTime = data.endTime || '10:30';
    this.semester = data.semester || '';
    this.year = data.year || new Date().getFullYear();
    this.color = data.color || '#2196F3';
    this.status = data.status || 'scheduled';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get dayName(): string {
    const days = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
    return days[this.dayOfWeek] || 'غير معروف';
  }

  get timeRange(): string {
    return `${this.startTime} - ${this.endTime}`;
  }

  get isActive(): boolean {
    return this.status === 'scheduled' || this.status === 'ongoing';
  }

  toJSON() {
    return {
      id: this.id,
      courseId: this.courseId,
      courseCode: this.courseCode,
      courseName: this.courseName,
      professorId: this.professorId,
      professorName: this.professorName,
      classroomId: this.classroomId,
      classroomName: this.classroomName,
      dayOfWeek: this.dayOfWeek,
      dayName: this.dayName,
      startTime: this.startTime,
      endTime: this.endTime,
      timeRange: this.timeRange,
      semester: this.semester,
      year: this.year,
      color: this.color,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}