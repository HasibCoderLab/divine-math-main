import mongoose, { Schema } from 'mongoose';

const StudentSchema = new Schema({
  name: { type: String, required: true },
  schoolName: { type: String, default: '' },
  phone: { type: String, default: '' },
  parentPhone: { type: String, default: '' },
  class: { type: String, required: true },
  subject: { type: String, required: true },
  batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const BatchSchema = new Schema({
  nameBn: { type: String, required: true },
  nameEn: { type: String, default: '' },
  class: { type: String, required: true },
  subject: { type: String, required: true },
  schedule: {
    days: [{ type: String }],
    time: { type: String, default: '' },
  },
  studentIds: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const AttendanceSchema = new Schema({
  batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  date: { type: Date, required: true },
  weekNumber: { type: Number, required: true },
  year: { type: Number, required: true },
  isPresent: { type: Boolean, default: false },
}, { timestamps: true });

export const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);
export const Batch = mongoose.models.Batch || mongoose.model('Batch', BatchSchema);
export const Attendance = mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema);