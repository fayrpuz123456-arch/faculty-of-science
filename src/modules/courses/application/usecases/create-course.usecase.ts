/**
 * ================================================================
 * 📌 Use Case: إنشاء مقرر جديد
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { CourseService, CreateCourseInput } from '../services/course.service';
import { CourseEntity } from '../../domain/entities/course.entity';

export interface CreateCourseUseCaseInput extends CreateCourseInput {}

export class CreateCourseUseCase {
  constructor(private courseService: CourseService) {}

  async execute(input: CreateCourseUseCaseInput): Promise<CourseEntity> {
    return this.courseService.createCourse(input);
  }
}