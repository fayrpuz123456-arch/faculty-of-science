/**
 * ================================================================
 * 📌 Use Case: الحصول على قائمة المقررات
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { CourseService } from '../services/course.service';
import { CourseEntity } from '../../domain/entities/course.entity';
import { CourseFilter } from '../../domain/repositories/course.repository';

export interface GetCoursesUseCaseInput {
  filter?: CourseFilter;
  limit?: number;
  offset?: number;
}

export interface GetCoursesUseCaseOutput {
  courses: CourseEntity[];
  total: number;
}

export class GetCoursesUseCase {
  constructor(private courseService: CourseService) {}

  async execute(input: GetCoursesUseCaseInput): Promise<GetCoursesUseCaseOutput> {
    const { filter, limit = 20, offset = 0 } = input;
    return this.courseService.getCourses(filter, limit, offset);
  }
}