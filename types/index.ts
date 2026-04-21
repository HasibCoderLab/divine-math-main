export interface User {
  email: string;
  role: 'teacher' | 'developer';
}

export interface Student {
  _id: string;
  name: string;
  schoolName: string;
  phone: string;
  parentPhone: string;
  class: string;
  subject: string;
  batchId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Batch {
  _id: string;
  nameBn: string;
  nameEn: string;
  class: string;
  subject: string;
  schedule: {
    days: string[];
    time: string;
  };
  studentIds: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Attendance {
  _id: string;
  batchId: string;
  studentId: string;
  date: string;
  weekNumber: number;
  year: number;
  isPresent: boolean;
}