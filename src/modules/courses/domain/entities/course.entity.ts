/**
 * ================================================================
 * 📌 كيان المقرر الدراسي (Course Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface ICourse {
  id: string;
  code: string;
  name: string;
  description?: string;
  credits: number;
  departmentId: string;
  departmentName: string;
  level: 'undergraduate' | 'graduate' | 'phd';
  prerequisites?: string[];
  learningOutcomes?: string[];
  syllabus?: string;
  status: 'active' | 'inactive' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

export class CourseEntity implements ICourse {
  id: string;
  code: string;
  name: string;
  description?: string;
  credits: number;
  departmentId: string;
  departmentName: string;
  level: 'undergraduate' | 'graduate' | 'phd';
  prerequisites?: string[];
  learningOutcomes?: string[];
  syllabus?: string;
  status: 'active' | 'inactive' | 'archived';
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<ICourse>) {
    this.id = data.id || '';
    this.code = data.code || '';
    this.name = data.name || '';
    this.description = data.description;
    this.credits = data.credits || 3;
    this.departmentId = data.departmentId || '';
    this.departmentName = data.departmentName || '';
    this.level = data.level || 'undergraduate';
    this.prerequisites = data.prerequisites || [];
    this.learningOutcomes = data.learningOutcomes || [];
    this.syllabus = data.syllabus;
    this.status = data.status || 'active';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get isActive(): boolean {
    return this.status === 'active';
  }

  get levelName(): string {
    switch (this.level) {
      case 'undergraduate': return 'بكالوريوس';
      case 'graduate': return 'ماجستير';
      case 'phd': return 'دكتوراه';
      default: return this.level;
    }
  }

  toJSON() {
    return {
      id: this.id,
      code: this.code,
      name: this.name,
      description: this.description,
      credits: this.credits,
      departmentId: this.departmentId,
      departmentName: this.departmentName,
      level: this.level,
      levelName: this.levelName,
      prerequisites: this.prerequisites,
      learningOutcomes: this.learningOutcomes,
      syllabus: this.syllabus,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}