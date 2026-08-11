/**
 * ================================================================
 * 📌 خدمة المحاضرات
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { ILectureRepository, LectureFilter } from '../../domain/repositories/lecture.repository';
import { LectureEntity } from '../../domain/entities/lecture.entity';
import { logger } from '../../../../core/logger';

export interface CreateLectureInput {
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
}

export interface UpdateLectureInput {
  title?: string;
  description?: string;
  date?: Date;
  startTime?: string;
  endTime?: string;
  classroomId?: string;
  classroomName?: string;
  status?: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  isActive?: boolean;
}

export class LectureService {
  constructor(private lectureRepository: ILectureRepository) {}

  async getLectureById(id: string): Promise<LectureEntity> {
    const lecture = await this.lectureRepository.findById(id);
    if (!lecture) {
      throw new Error('Lecture not found');
    }
    return new LectureEntity(lecture);
  }

  async getLectures(
    filter?: LectureFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ lectures: LectureEntity[]; total: number }> {
    const result = await this.lectureRepository.findAll(filter, limit, offset);
    return {
      lectures: result.lectures.map((l) => new LectureEntity(l)),
      total: result.total,
    };
  }

  async getUpcomingLectures(
    filter?: LectureFilter,
    limit: number = 10
  ): Promise<LectureEntity[]> {
    const lectures = await this.lectureRepository.findUpcoming(filter, limit);
    return lectures.map((l) => new LectureEntity(l));
  }

  async getTodayLectures(filter?: LectureFilter): Promise<LectureEntity[]> {
    const lectures = await this.lectureRepository.findToday(filter);
    return lectures.map((l) => new LectureEntity(l));
  }

  async getLecturesByProfessor(
    professorId: string,
    filter?: LectureFilter
  ): Promise<LectureEntity[]> {
    const lectures = await this.lectureRepository.findByProfessor(professorId, filter);
    return lectures.map((l) => new LectureEntity(l));
  }

  async getLecturesByCourse(
    courseId: string,
    filter?: LectureFilter
  ): Promise<LectureEntity[]> {
    const lectures = await this.lectureRepository.findByCourse(courseId, filter);
    return lectures.map((l) => new LectureEntity(l));
  }

  async createLecture(input: CreateLectureInput): Promise<LectureEntity> {
    const lecture = await this.lectureRepository.create({
      courseId: input.courseId,
      courseName: input.courseName,
      courseCode: input.courseCode,
      professorId: input.professorId,
      professorName: input.professorName,
      classroomId: input.classroomId,
      classroomName: input.classroomName,
      title: input.title,
      description: input.description,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      dayOfWeek: input.dayOfWeek,
      semester: input.semester,
      year: input.year,
      status: 'scheduled',
      isActive: true,
    });

    logger.info(`✅ Lecture created: ${input.title} (${input.courseId})`);
    return new LectureEntity(lecture);
  }

  async updateLecture(id: string, input: UpdateLectureInput): Promise<LectureEntity> {
    const lecture = await this.lectureRepository.update(id, {
      title: input.title,
      description: input.description,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      classroomId: input.classroomId,
      classroomName: input.classroomName,
      status: input.status,
      isActive: input.isActive,
    });

    logger.info(`📝 Lecture updated: ${id}`);
    return new LectureEntity(lecture);
  }

  async deleteLecture(id: string): Promise<void> {
    await this.lectureRepository.delete(id);
    logger.info(`🗑️ Lecture deleted: ${id}`);
  }

  async changeLectureStatus(id: string, status: string): Promise<LectureEntity> {
    const lecture = await this.lectureRepository.changeStatus(id, status);
    logger.info(`📌 Lecture status changed: ${id} -> ${status}`);
    return new LectureEntity(lecture);
  }

  async countLectures(filter?: LectureFilter): Promise<number> {
    return this.lectureRepository.count(filter);
  }
}