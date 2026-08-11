/**
 * ================================================================
 * 📌 واجهة مستودع المحاضرات
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { ILecture } from '../entities/lecture.entity';

export interface LectureFilter {
  courseId?: string;
  professorId?: string;
  classroomId?: string;
  status?: string;
  fromDate?: Date;
  toDate?: Date;
  semester?: string;
  year?: number;
}

export interface ILectureRepository {
  findById(id: string): Promise<ILecture | null>;
  findAll(filter?: LectureFilter, limit?: number, offset?: number): Promise<{
    lectures: ILecture[];
    total: number;
  }>;
  findByCourse(courseId: string, filter?: LectureFilter): Promise<ILecture[]>;
  findByProfessor(professorId: string, filter?: LectureFilter): Promise<ILecture[]>;
  findByClassroom(classroomId: string, filter?: LectureFilter): Promise<ILecture[]>;
  findUpcoming(filter?: LectureFilter, limit?: number): Promise<ILecture[]>;
  findToday(filter?: LectureFilter): Promise<ILecture[]>;
  create(data: Partial<ILecture>): Promise<ILecture>;
  update(id: string, data: Partial<ILecture>): Promise<ILecture>;
  delete(id: string): Promise<void>;
  changeStatus(id: string, status: string): Promise<ILecture>;
  count(filter?: LectureFilter): Promise<number>;
}