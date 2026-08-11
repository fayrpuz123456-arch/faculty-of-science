/**
 * ================================================================
 * 📌 واجهة مستودع المقررات
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { ICourse } from '../entities/course.entity';

export interface CourseFilter {
  departmentId?: string;
  level?: string;
  status?: string;
  search?: string;
}

export interface ICourseRepository {
  findById(id: string): Promise<ICourse | null>;
  findByCode(code: string): Promise<ICourse | null>;
  findAll(filter?: CourseFilter, limit?: number, offset?: number): Promise<{
    courses: ICourse[];
    total: number;
  }>;
  create(data: Partial<ICourse>): Promise<ICourse>;
  update(id: string, data: Partial<ICourse>): Promise<ICourse>;
  delete(id: string): Promise<void>;
  changeStatus(id: string, status: string): Promise<ICourse>;
  search(query: string, limit?: number, offset?: number): Promise<{
    courses: ICourse[];
    total: number;
  }>;
  count(filter?: CourseFilter): Promise<number>;
  exists(code: string): Promise<boolean>;

  // ================================================================
  // ✅ دوال تسجيل المقررات (NEW)
  // ================================================================

  /**
   * ✅ تسجيل طالب في مقرر
   * @param courseId - معرف المقرر
   * @param studentId - معرف الطالب
   */
  registerCourse(courseId: string, studentId: string): Promise<void>;

  /**
   * ✅ إلغاء تسجيل طالب من مقرر
   * @param courseId - معرف المقرر
   * @param studentId - معرف الطالب
   */
  unregisterCourse(courseId: string, studentId: string): Promise<void>;

  /**
   * ✅ التحقق من تسجيل طالب في مقرر
   * @param courseId - معرف المقرر
   * @param studentId - معرف الطالب
   * @returns true إذا كان الطالب مسجلاً، false إذا لم يكن
   */
  isStudentRegistered(courseId: string, studentId: string): Promise<boolean>;

  // ================================================================
  // ✅ جلب معرفات المقررات المسجلة للطالب (NEW)
  // ================================================================

  /**
   * ✅ جلب معرفات المقررات المسجلة للطالب
   * @param studentId - معرف الطالب
   * @returns مصفوفة من معرفات المقررات
   */
  getStudentCourseIds(studentId: string): Promise<string[]>;

  // ================================================================
  // ✅ جلب المقررات المسجلة للطالب (كائنات كاملة) - NEW
  // ================================================================

  /**
   * ✅ جلب المقررات المسجلة للطالب (كائنات كاملة)
   * @param studentId - معرف الطالب
   * @returns مصفوفة من كائنات المقررات
   */
  findByStudent(studentId: string): Promise<ICourse[]>;
}