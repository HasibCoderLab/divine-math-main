"use client";
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { Student } from '@/types';
import { Trash2, Plus, Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const CLASSES = [
  'Class 9',
  'Class 10',
  'SSC Batch',
  'HSC 1st Year',
  'HSC 2nd Year',
  'HSC Final Preparation'
];

export default function StudentsPage() {
  const { students, setStudents, addStudent, updateStudent, deleteStudent } = useStore();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(CLASSES[0]);
  const [filterSubject, setFilterSubject] = useState('');
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/students')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setStudents(data); })
      .catch(() => {});
  }, [setStudents]);

  const handleAddRow = () => {
    const newStudent: Student = {
      _id: `temp-${Date.now()}`,
      name: '',
      schoolName: '',
      phone: '',
      parentPhone: '',
      class: activeTab,
      subject: 'General Math',
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    addStudent(newStudent);
  };

  const handleChange = (id: string, field: string, value: string) => {
    updateStudent(id, { [field]: value });
  };

  const handleSave = useCallback(async (student: Student) => {
    if (!student.name.trim()) return;
    setSaving((prev) => ({ ...prev, [student._id]: true }));
    const isTemp = student._id.startsWith('temp-');
    try {
      const res = await fetch(
        isTemp ? '/api/students' : `/api/students/${student._id}`,
        {
          method: isTemp ? 'POST' : 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(student),
        }
      );
      const data = await res.json();
      if (res.ok && isTemp) {
        deleteStudent(student._id);
        addStudent(data);
      }
    } catch {
      toast.error('সংরক্ষণ ব্যর্থ হয়েছে');
    }
    setSaving((prev) => ({ ...prev, [student._id]: false }));
  }, [addStudent, deleteStudent]);

  const handleDelete = async (id: string) => {
    if (!confirm('এই শিক্ষার্থীকে মুছে ফেলবেন?')) return;
    deleteStudent(id);
    if (!id.startsWith('temp-')) {
      await fetch(`/api/students/${id}`, { method: 'DELETE' });
    }
    toast.success('মুছে ফেলা হয়েছে');
  };

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.includes(search) ||
        s.schoolName.toLowerCase().includes(search.toLowerCase());
      const matchClass = s.class === activeTab;
      const matchSubject = !filterSubject || s.subject === filterSubject;
      return matchSearch && matchClass && matchSubject;
    });
  }, [students, search, activeTab, filterSubject]);

  const inputClass =
    'w-full bg-transparent px-3 py-2.5 text-white text-sm outline-none focus:bg-indigo-950/30 transition-colors';
  const selectClass =
    'w-full bg-[#0f172a] px-3 py-2.5 text-white text-sm outline-none cursor-pointer';

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center bg-[#1e293b]/50 p-6 rounded-3xl border border-[#334155]/50 backdrop-blur-xl">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Users className="text-indigo-500" /> শিক্ষার্থী তালিকা
          </h1>
          <p className="text-slate-400 text-sm mt-1">সব ক্লাসের শিক্ষার্থীদের এখানে ব্যবস্থাপনা করুন</p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-black text-indigo-500">{filtered.length}</p>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">মোট শিক্ষার্থী</p>
        </div>
      </div>

      {/* Tabs / Sections */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {CLASSES.map((cls) => (
          <button
            key={cls}
            onClick={() => setActiveTab(cls)}
            className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
              activeTab === cls
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-[#1e293b] text-slate-400 border border-[#334155] hover:border-indigo-500/50 hover:bg-[#334155]'
            }`}
          >
            {cls}
          </button>
        ))}
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="নাম, নম্বর বা স্কুল খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1e293b] border border-[#334155] rounded-2xl pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="bg-[#1e293b] border border-[#334155] rounded-2xl px-6 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 cursor-pointer min-w-[160px]"
        >
          <option value="">সব বিষয়</option>
          <option>General Math</option>
          <option>Higher Math</option>
        </select>
      </div>

      {/* Excel Table */}
      <div className="flex-1 bg-[#1e293b] border border-[#334155] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <div className="overflow-auto flex-1">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#334155]/80 backdrop-blur-md text-slate-300">
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] w-12 text-xs uppercase tracking-wider">#</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] text-xs uppercase tracking-wider">নাম</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] text-xs uppercase tracking-wider">স্কুলের নাম</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] text-xs uppercase tracking-wider">মোবাইল</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] text-xs uppercase tracking-wider">অভিভাবক নম্বর</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] w-36 text-xs uppercase tracking-wider">ক্লাস</th>
                <th className="px-4 py-4 text-left font-semibold border-b border-[#475569] w-40 text-xs uppercase tracking-wider">বিষয়</th>
                <th className="px-4 py-4 text-center font-semibold border-b border-[#475569] w-14"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {filtered.map((student, idx) => (
                <tr
                  key={student._id}
                  className="hover:bg-indigo-500/5 group transition-colors"
                >
                  <td className="px-4 py-1 text-slate-500 font-mono text-[10px]">{idx + 1}</td>
                  {(['name', 'schoolName', 'phone', 'parentPhone'] as const).map((field) => (
                    <td key={field} className="border-l border-[#334155]/50 p-0">
                      <input
                        type="text"
                        value={student[field] as string}
                        onChange={(e) => handleChange(student._id, field, e.target.value)}
                        onBlur={() => handleSave(student)}
                        className={inputClass}
                        placeholder={
                          field === 'name' ? 'নাম লিখুন' :
                          field === 'schoolName' ? 'স্কুলের নাম' :
                          '01XXXXXXXXX'
                        }
                      />
                    </td>
                  ))}
                  <td className="border-l border-[#334155]/50 p-0">
                    <select
                      value={student.class}
                      onChange={(e) => { 
                        handleChange(student._id, 'class', e.target.value); 
                        handleSave({ ...student, class: e.target.value }); 
                      }}
                      className={selectClass}
                    >
                      {CLASSES.map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </td>
                  <td className="border-l border-[#334155]/50 p-0">
                    <select
                      value={student.subject}
                      onChange={(e) => { 
                        handleChange(student._id, 'subject', e.target.value); 
                        handleSave({ ...student, subject: e.target.value }); 
                      }}
                      className={selectClass}
                    >
                      <option>General Math</option>
                      <option>Higher Math</option>
                    </select>
                  </td>
                  <td className="border-l border-[#334155]/50 p-0 text-center">
                    <button
                      onClick={() => handleDelete(student._id)}
                      className="p-3 text-slate-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100"
                    >
                      {saving[student._id] ? (
                        <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-20 text-center bg-[#1e293b]/20">
                    <Users size={48} className="mx-auto text-slate-600 mb-4 opacity-20" />
                    <p className="text-slate-500 font-medium">এই সেকশনে কোনো শিক্ষার্থী নেই</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <button
          onClick={handleAddRow}
          className="flex items-center justify-center gap-2 px-6 py-5 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all font-bold border-t border-[#334155] text-sm group"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> নতুন সারি যোগ করুন ({activeTab})
        </button>
      </div>
    </div>
  );
}