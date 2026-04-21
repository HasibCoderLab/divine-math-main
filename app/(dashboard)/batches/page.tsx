"use client";
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { Batch } from '@/types';
import { Plus, X, Clock, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'];

export default function BatchesPage() {
  const { batches, setBatches, addBatch, students } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nameBn: '',
    nameEn: '',
    class: 'Class 10',
    subject: 'General Math',
    time: '',
    days: [] as string[],
  });

  useEffect(() => {
    fetch('/api/batches')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setBatches(data); })
      .catch(() => {});
  }, [setBatches]);

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn.trim()) return toast.error('ব্যাচের নাম দিন');
    if (!form.time.trim()) return toast.error('সময় দিন');
    setLoading(true);
    try {
      const res = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameBn: form.nameBn,
          nameEn: form.nameEn,
          class: form.class,
          subject: form.subject,
          schedule: { days: form.days, time: form.time },
          studentIds: [],
          isActive: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        addBatch(data);
        toast.success('নতুন ব্যাচ তৈরি হয়েছে!');
        setIsOpen(false);
        setForm({ nameBn: '', nameEn: '', class: 'Class 10', subject: 'General Math', time: '', days: [] });
      }
    } catch {
      toast.error('ব্যাচ তৈরি করা যায়নি');
    }
    setLoading(false);
  };

  const getStudentCount = (batch: Batch) =>
    students.filter((s) => s.batchId === batch._id || s.class === batch.class).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">ব্যাচ সমূহ</h1>
          <p className="text-slate-400 text-sm">মোট: {batches.length}টি ব্যাচ</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus size={16} /> নতুন ব্যাচ
        </button>
      </div>

      {/* Batch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {batches.length === 0 && (
          <div className="col-span-3 text-center py-16 text-slate-500">
            কোনো ব্যাচ নেই — নতুন ব্যাচ তৈরি করুন
          </div>
        )}
        {batches.map((batch) => (
          <div
            key={batch._id}
            className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5 hover:border-indigo-500/50 transition-colors"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs text-indigo-400 font-medium">
                  {batch.class} · {batch.subject}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{batch.nameBn}</h3>
                {batch.nameEn && (
                  <p className="text-slate-500 text-xs">{batch.nameEn}</p>
                )}
              </div>
            </div>

            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Clock size={14} />
                <span>{batch.schedule.time || 'সময় নির্ধারিত নয়'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Users size={14} />
                <span>{getStudentCount(batch)} জন শিক্ষার্থী</span>
              </div>
            </div>

            {batch.schedule.days?.length > 0 && (
              <div className="flex gap-1 mt-3 flex-wrap">
                {batch.schedule.days.map((day) => (
                  <span
                    key={day}
                    className="text-xs bg-indigo-600/20 text-indigo-300 px-2 py-0.5 rounded-lg"
                  >
                    {day}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e293b] border border-[#334155] rounded-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b border-[#334155]">
              <h2 className="text-lg font-bold text-white">নতুন ব্যাচ তৈরি করুন</h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-sm text-slate-300 block mb-1">ব্যাচের নাম (বাংলা) *</label>
                <input
                  type="text"
                  value={form.nameBn}
                  onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                  placeholder="যেমন: ক্লাস ১০ সকাল ব্যাচ"
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 block mb-1">ব্যাচের নাম (English)</label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  placeholder="Class 10 Morning Batch"
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-300 block mb-1">ক্লাস</label>
                  <select
                    value={form.class}
                    onChange={(e) => setForm({ ...form, class: e.target.value })}
                    className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                  >
                    <option>Class 9</option>
                    <option>Class 10</option>
                    <option>Inter 1st Year</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-300 block mb-1">বিষয়</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                  >
                    <option>General Math</option>
                    <option>Higher Math</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-300 block mb-1">সময় *</label>
                <input
                  type="text"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder="যেমন: সকাল ১০:০০"
                  className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 block mb-2">সাপ্তাহিক দিন</label>
                <div className="flex gap-2 flex-wrap">
                  {DAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        form.days.includes(day)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-[#334155] text-slate-400 hover:bg-[#475569]'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                {loading ? 'তৈরি হচ্ছে...' : 'ব্যাচ তৈরি করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}