/**
 * ================================================================
 * 📌 نموذج الطالب (Student Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IStudentDocument extends Document {
  userId: mongoose.Types.ObjectId;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  programId?: string;
  programName?: string;
  departmentId?: string;
  departmentName?: string;
  enrollmentDate: Date;
  status: string;
  gpa?: number;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudentDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    programId: {
      type: String,
      trim: true,
    },
    programName: {
      type: String,
      trim: true,
    },
    departmentId: {
      type: String,
      trim: true,
    },
    departmentName: {
      type: String,
      trim: true,
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'graduated', 'suspended'],
      default: 'active',
      index: true,
    },
    gpa: {
      type: Number,
      min: 0,
      max: 4,
    },
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

StudentSchema.index({ userId: 1 }, { unique: true });
StudentSchema.index({ studentId: 1 }, { unique: true });
StudentSchema.index({ email: 1 });
StudentSchema.index({ departmentId: 1, status: 1 });

export const StudentModel = mongoose.model<IStudentDocument>('Student', StudentSchema);
export default StudentModel;