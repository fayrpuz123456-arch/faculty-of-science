/**
 * ================================================================
 * 📌 نموذج التقرير (Report Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IReportDocument extends Document {
  type: string;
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
  format: string;
  fileUrl?: string;
  size?: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReportDocument>(
  {
    type: {
      type: String,
      enum: ['attendance', 'absence', 'course', 'professor', 'student', 'daily', 'weekly', 'monthly', 'semester'],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    generatedBy: {
      type: String,
      required: true,
      index: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    parameters: {
      courseId: String,
      professorId: String,
      studentId: String,
      departmentId: String,
      fromDate: Date,
      toDate: Date,
      semester: String,
      year: Number,
    },
    data: {
      type: Schema.Types.Mixed,
      default: {},
    },
    format: {
      type: String,
      enum: ['pdf', 'excel', 'csv', 'json'],
      default: 'pdf',
    },
    fileUrl: {
      type: String,
    },
    size: {
      type: Number,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ReportSchema.index({ generatedBy: 1, createdAt: -1 });
ReportSchema.index({ type: 1, status: 1 });

export const ReportModel = mongoose.model<IReportDocument>('Report', ReportSchema);
export default ReportModel;