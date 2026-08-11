/**
 * ================================================================
 * 📌 Use Case: تحديث مقرر
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { CourseService, UpdateCourseInput } from '../services/course.service';
import { CourseEntity } from '../../domain/entities/course.entity';

export interface UpdateCourseUseCaseInput extends UpdateCourseInput {
  courseId: string;
}

export class UpdateCourseUseCase {
  constructor(private courseService: CourseService) {}

  async execute(input: UpdateCourseUseCaseInput): Promise<CourseEntity> {
    const { courseId, ...updateData } = input;
    return this.courseService.updateCourse(courseId, updateData);
  }
}