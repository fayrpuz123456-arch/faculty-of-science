/**
 * ================================================================
 * 📌 كيان التقرير (Report Entity)
 * ================================================================
 * Clean Architecture - Domain Layer
 */

export interface IReport {
  id: string;
  type: 'attendance' | 'absence' | 'course' | 'professor' | 'student' | 'daily' | 'weekly' | 'monthly' | 'semester';
  title: string;
  description?: string;
  generatedBy: string;
  generatedAt: Date;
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
  data: any;
  format: 'pdf' | 'excel' | 'csv' | 'json';
  fileUrl?: string;
  size?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export class ReportEntity implements IReport {
  id: string;
  type: 'attendance' | 'absence' | 'course' | 'professor' | 'student' | 'daily' | 'weekly' | 'monthly' | 'semester';
  title: string;
  description?: string;
  generatedBy: string;
  generatedAt: Date;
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
  data: any;
  format: 'pdf' | 'excel' | 'csv' | 'json';
  fileUrl?: string;
  size?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<IReport>) {
    this.id = data.id || '';
    this.type = data.type || 'attendance';
    this.title = data.title || '';
    this.description = data.description;
    this.generatedBy = data.generatedBy || '';
    this.generatedAt = data.generatedAt || new Date();
    this.parameters = data.parameters || {};
    this.data = data.data || {};
    this.format = data.format || 'pdf';
    this.fileUrl = data.fileUrl;
    this.size = data.size;
    this.status = data.status || 'pending';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get isCompleted(): boolean {
    return this.status === 'completed';
  }

  get isProcessing(): boolean {
    return this.status === 'processing';
  }

  get isFailed(): boolean {
    return this.status === 'failed';
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      title: this.title,
      description: this.description,
      generatedBy: this.generatedBy,
      generatedAt: this.generatedAt,
      parameters: this.parameters,
      data: this.data,
      format: this.format,
      fileUrl: this.fileUrl,
      size: this.size,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}