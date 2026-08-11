/**
 * ================================================================
 * 📌 نموذج الجدول الدراسي (Schedule Model)
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IScheduleDocument extends Document {
  courseId: string;
  courseCode: string;
  courseName: string;
  professorId: string;
  professorName: string;
  classroomId: string;
  classroomName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  semester: string;
  year: number;
  color?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduleSchema = new Schema<IScheduleDocument>(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
    },
    courseName: {
      type: String,
      required: true,
      trim: true,
    },
    professorId: {
      type: String,
      required: true,
      index: true,
    },
    professorName: {
      type: String,
      required: true,
      trim: true,
    },
    classroomId: {
      type: String,
      required: true,
      index: true,
    },
    classroomName: {
      type: String,
      required: true,
      trim: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
    },
    endTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
    },
    semester: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      default: '#2196F3',
    },
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

ScheduleSchema.index({ professorId: 1, dayOfWeek: 1, startTime: 1 });
ScheduleSchema.index({ classroomId: 1, dayOfWeek: 1, startTime: 1 });
ScheduleSchema.index({ courseId: 1, semester: 1, year: 1 });

export const ScheduleModel = mongoose.model<IScheduleDocument>('Schedule', ScheduleSchema);
export default ScheduleModel;