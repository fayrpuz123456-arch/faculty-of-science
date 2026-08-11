/**
 * ================================================================
 * 📌 نموذج المقرر الدراسي (Course Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface ICourseDocument extends Document {
  code: string;
  name: string;
  description?: string;
  credits: number;
  departmentId: string;
  departmentName: string;
  level: string;
  prerequisites?: string[];
  learningOutcomes?: string[];
  syllabus?: string;
  status: string;
  students?: mongoose.Types.ObjectId[]; // ✅ إضافة حقل الطلاب المسجلين
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourseDocument>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    departmentId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    departmentName: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: ['undergraduate', 'graduate', 'phd'],
      default: 'undergraduate',
    },
    prerequisites: [{
      type: String,
    }],
    learningOutcomes: [{
      type: String,
    }],
    syllabus: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active',
      index: true,
    },
    // ✅ إضافة حقل الطلاب المسجلين في المقرر
    students: [{
      type: Schema.Types.ObjectId,
      ref: 'Student',
      default: [],
    }],
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

CourseSchema.index({ code: 1 }, { unique: true });
CourseSchema.index({ departmentId: 1, status: 1 });
CourseSchema.index({ name: 'text', code: 'text' });
CourseSchema.index({ students: 1 }); // ✅ إضافة index لتحسين الأداء

export const CourseModel = mongoose.model<ICourseDocument>('Course', CourseSchema);
export default CourseModel;