"use client";
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { Users, BookOpen, CheckSquare, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const { students, batches, setStudents, setBatches } = useStore();

  useEffect(() => {
    setMounted(true);
    fetch('/api/students')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setStudents(data); })
      .catch(() => {});

    fetch('/api/batches')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setBatches(data); })
      .catch(() => {});
  }, [setStudents, setBatches]);

  const generalMath = students.filter((s) => s.subject === 'General Math').length;
  const higherMath = students.filter((s) => s.subject === 'Higher Math').length;

  const schoolCount: Record<string, number> = {};
  students.forEach((s) => {
    if (s.schoolName) schoolCount[s.schoolName] = (schoolCount[s.schoolName] || 0) + 1;
  });

  const classCount: Record<string, number> = {};
  students.forEach((s) => {
    if (s.class) classCount[s.class] = (classCount[s.class] || 0) + 1;
  });

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">ড্যাশবোর্ড</h1>
        <p className="text-slate-400 text-sm mt-1">Divine Private Home — সার্বিক তথ্য</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'মোট শিক্ষার্থী', value: students.length, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
          { label: 'সক্রিয় ব্যাচ', value: batches.length, icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'General Math', value: generalMath, icon: CheckSquare, color: 'text-amber-400', bg: 'bg-amber-400/10' },
          { label: 'Higher Math', value: higherMath, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-400/10' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5">
              <div className={`inline-flex p-2 rounded-lg ${stat.bg} mb-3`}>
                <Icon size={20} className={stat.color} />
              </div>
              <div className="text-3xl font-bold text-white">{stat.value}</div>
              <div className="text-slate-400 text-sm mt-1">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Class & School breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4">ক্লাস অনুযায়ী</h2>
          {Object.keys(classCount).length === 0 ? (
            <p className="text-slate-500 text-sm">কোনো ডেটা নেই</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(classCount).map(([cls, count]) => (
                <div key={cls} className="flex justify-between items-center">
                  <span className="text-slate-300 text-sm">{cls}</span>
                  <span className="text-indigo-400 font-bold">{count} জন</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4">স্কুল অনুযায়ী</h2>
          {Object.keys(schoolCount).length === 0 ? (
            <p className="text-slate-500 text-sm">কোনো ডেটা নেই</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(schoolCount)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([school, count]) => (
                  <div key={school} className="flex justify-between items-center">
                    <span className="text-slate-300 text-sm">{school}</span>
                    <span className="text-emerald-400 font-bold">{count} জন</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}