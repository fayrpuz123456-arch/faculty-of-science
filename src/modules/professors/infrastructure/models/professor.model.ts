/**
 * ================================================================
 * 📌 نموذج الدكتور (Professor Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IProfessorDocument extends Document {
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  departmentId: string;
  departmentName: string;
  academicRank: string;
  specialization?: string;
  office?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProfessorSchema = new Schema<IProfessorDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      index: true,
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
      trim: true,
      lowercase: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    departmentId: {
      type: String,
      required: true,
      index: true,
    },
    departmentName: {
      type: String,
      required: true,
      trim: true,
    },
    academicRank: {
      type: String,
      required: true,
      default: 'محاضر',
    },
    specialization: {
      type: String,
      trim: true,
    },
    office: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ProfessorSchema.index({ userId: 1 });
ProfessorSchema.index({ employeeId: 1 }, { unique: true });
ProfessorSchema.index({ departmentId: 1, status: 1 });

export const ProfessorModel = mongoose.model<IProfessorDocument>('Professor', ProfessorSchema);
export default ProfessorModel;