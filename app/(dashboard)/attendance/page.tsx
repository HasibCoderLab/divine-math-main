"use client";
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const { batches, students } = useStore();
  const [selectedBatch, setSelectedBatch] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const batchStudents = students.filter(
    (s) => s.batchId === selectedBatch || 
    batches.find((b) => b._id === selectedBatch)?.class === s.class
  );

  const presentCount = Object.values(attendance).filter(Boolean).length;

  const toggleAll = (status: boolean) => {
    const newAtt: Record<string, boolean> = {};
    batchStudents.forEach((s) => (newAtt[s._id] = status));
    setAttendance(newAtt);
  };

  const handleSave = async () => {
    if (!selectedBatch) return toast.error('ব্যাচ নির্বাচন করুন');
    setSaving(true);
    try {
      const d = new Date(date);
      const start = new Date(d.getFullYear(), 0, 1);
      const weekNumber = Math.ceil(((d.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
      const records = batchStudents.map((s) => ({
        studentId: s._id,
        isPresent: attendance[s._id] ?? false,
      }));
      await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: selectedBatch,
          date,
          weekNumber,
          year: d.getFullYear(),
          records,
        }),
      });
      toast.success('উপস্থিতি সংরক্ষিত হয়েছে!');
    } catch {
      toast.error('সংরক্ষণ ব্যর্থ হয়েছে');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">উপস্থিতি</h1>
        <p className="text-slate-400 text-sm">ব্যাচ নির্বাচন করে উপস্থিতি নিন</p>
      </div>

      {/* Controls */}
      <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-sm text-slate-300 block mb-1">ব্যাচ নির্বাচন করুন</label>
          <select
            value={selectedBatch}
            onChange={(e) => {
              setSelectedBatch(e.target.value);
              setAttendance({});
            }}
            className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="">-- ব্যাচ সিলেক্ট করুন --</option>
            {batches.map((b) => (
              <option key={b._id} value={b._id}>{b.nameBn}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-slate-300 block mb-1">তারিখ</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Attendance Table */}
      {selectedBatch && (
        <div className="bg-[#1e293b] border border-[#334155] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#334155] flex justify-between items-center flex-wrap gap-3">
            <div className="text-sm text-slate-300">
              উপস্থিত:{' '}
              <span className="text-emerald-400 font-bold">{presentCount}</span>
              /{batchStudents.length} জন
              {batchStudents.length > 0 && (
                <span className="text-slate-500 ml-2">
                  ({Math.round((presentCount / batchStudents.length) * 100)}%)
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggleAll(true)}
                className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs hover:bg-emerald-500/30 transition-colors"
              >
                সবাই উপস্থিত
              </button>
              <button
                onClick={() => toggleAll(false)}
                className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
              >
                সবাই অনুপস্থিত
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium disabled:opacity-50 transition-colors"
              >
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </div>

          {batchStudents.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              এই ব্যাচে কোনো শিক্ষার্থী নেই
            </div>
          ) : (
            <div className="divide-y divide-[#334155]">
              {batchStudents.map((student, idx) => (
                <div
                  key={student._id}
                  className="flex items-center justify-between px-5 py-3 hover:bg-[#334155]/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 text-xs w-6">{idx + 1}</span>
                    <div>
                      <p className="text-white font-medium text-sm">{student.name}</p>
                      <p className="text-slate-500 text-xs">{student.schoolName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setAttendance((prev) => ({
                        ...prev,
                        [student._id]: !prev[student._id],
                      }))
                    }
                    className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                      attendance[student._id]
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#334155] text-slate-400 hover:bg-[#475569]'
                    }`}
                  >
                    {attendance[student._id] ? '✓ উপস্থিত' : '✗ অনুপস্থিত'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}