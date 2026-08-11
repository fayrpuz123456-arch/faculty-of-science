/**
 * ================================================================
 * 📌 كيان المحاضرة (Lecture Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface ILecture {
  id: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  professorId: string;
  professorName?: string;
  classroomId: string;
  classroomName?: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ...
  semester: string;
  year: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  qrCode?: string;
  bleToken?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class LectureEntity implements ILecture {
  id: string;
  courseId: string;
  courseName?: string;
  courseCode?: string;
  professorId: string;
  professorName?: string;
  classroomId: string;
  classroomName?: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  dayOfWeek: number;
  semester: string;
  year: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  qrCode?: string;
  bleToken?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<ILecture>) {
    this.id = data.id || '';
    this.courseId = data.courseId || '';
    this.courseName = data.courseName;
    this.courseCode = data.courseCode;
    this.professorId = data.professorId || '';
    this.professorName = data.professorName;
    this.classroomId = data.classroomId || '';
    this.classroomName = data.classroomName;
    this.title = data.title || '';
    this.description = data.description;
    this.date = data.date || new Date();
    this.startTime = data.startTime || '00:00';
    this.endTime = data.endTime || '00:00';
    this.dayOfWeek = data.dayOfWeek ?? new Date().getDay();
    this.semester = data.semester || '';
    this.year = data.year || new Date().getFullYear();
    this.status = data.status || 'scheduled';
    this.qrCode = data.qrCode;
    this.bleToken = data.bleToken;
    this.isActive = data.isActive ?? true;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get statusText(): string {
    switch (this.status) {
      case 'scheduled': return '📅 مجدول';
      case 'ongoing': return '▶️ جاري';
      case 'completed': return '✅ مكتمل';
      case 'cancelled': return '❌ ملغى';
      default: return this.status;
    }
  }

  get isUpcoming(): boolean {
    return this.status === 'scheduled' && this.date > new Date();
  }

  get isOngoing(): boolean {
    return this.status === 'ongoing';
  }

  toJSON() {
    return {
      id: this.id,
      courseId: this.courseId,
      courseName: this.courseName,
      courseCode: this.courseCode,
      professorId: this.professorId,
      professorName: this.professorName,
      classroomId: this.classroomId,
      classroomName: this.classroomName,
      title: this.title,
      description: this.description,
      date: this.date,
      startTime: this.startTime,
      endTime: this.endTime,
      dayOfWeek: this.dayOfWeek,
      semester: this.semester,
      year: this.year,
      status: this.status,
      statusText: this.statusText,
      qrCode: this.qrCode,
      bleToken: this.bleToken,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}