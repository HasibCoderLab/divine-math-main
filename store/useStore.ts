import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Student, Batch, Attendance, User } from '@/types';

interface AppState {
  user: User | null;
  students: Student[];
  batches: Batch[];
  attendances: Attendance[];
  isOnline: boolean;
  isSidebarOpen: boolean;
  setUser: (user: User | null) => void;
  setStudents: (s: Student[]) => void;
  setBatches: (b: Batch[]) => void;
  setAttendances: (a: Attendance[]) => void;
  setOnline: (v: boolean) => void;
  setSidebarOpen: (v: boolean) => void;
  addStudent: (s: Student) => void;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addBatch: (b: Batch) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      students: [],
      batches: [],
      attendances: [],
      isOnline: true,
      isSidebarOpen: false,

      setUser: (user) => set({ user }),
      setStudents: (students) => set({ students }),
      setBatches: (batches) => set({ batches }),
      setAttendances: (attendances) => set({ attendances }),
      setOnline: (isOnline) => set({ isOnline }),
      setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),

      addStudent: (s) => set((state) => ({
        students: [s, ...state.students],
      })),

      updateStudent: (id, data) => set((state) => ({
        students: state.students.map((s) =>
          s._id === id ? { ...s, ...data } : s
        ),
      })),

      deleteStudent: (id) => set((state) => ({
        students: state.students.filter((s) => s._id !== id),
      })),

      addBatch: (b) => set((state) => ({
        batches: [b, ...state.batches],
      })),
    }),
    { name: 'divine-store' }
  )
);