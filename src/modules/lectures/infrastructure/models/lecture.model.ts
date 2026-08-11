/**
 * ================================================================
 * 📌 نموذج المحاضرة (Lecture Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface ILectureDocument extends Document {
  courseId: string;
  courseName?: string;
  courseCode?: string;
  professorId: string;
  professorName?: string;
  classroomId: string;
  classroomName?: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  dayOfWeek: number;
  semester: string;
  year: number;
  status: string;
  qrCode?: string;
  bleToken?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LectureSchema = new Schema<ILectureDocument>(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    courseName: {
      type: String,
      trim: true,
    },
    courseCode: {
      type: String,
      trim: true,
    },
    professorId: {
      type: String,
      required: true,
      index: true,
    },
    professorName: {
      type: String,
      trim: true,
    },
    classroomId: {
      type: String,
      required: true,
      index: true,
    },
    classroomName: {
      type: String,
      trim: true,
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
    date: {
      type: Date,
      required: true,
      index: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    semester: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
    qrCode: {
      type: String,
    },
    bleToken: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

LectureSchema.index({ courseId: 1, date: 1 });
LectureSchema.index({ professorId: 1, date: 1 });
LectureSchema.index({ classroomId: 1, date: 1 });
LectureSchema.index({ date: 1, status: 1 });

export const LectureModel = mongoose.model<ILectureDocument>('Lecture', LectureSchema);
export default LectureModel;