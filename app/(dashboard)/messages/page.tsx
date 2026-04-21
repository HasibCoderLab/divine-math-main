"use client";
import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Send, RefreshCw, Wifi } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';

export default function MessagesPage() {
  const { batches, students } = useStore();
  const [waStatus, setWaStatus] = useState<{
    isConnected: boolean;
    qrCodeUrl: string | null;
  }>({ isConnected: false, qrCodeUrl: null });
  const [selectedBatch, setSelectedBatch] = useState('');
  const [template, setTemplate] = useState(
`🎓 *Divine Private Home*
_Check out your child information_

*ছাত্র/ছাত্রী:* {name}
*ক্লাস:* {class}
*বিষয়:* {subject}

_সাপ্তাহিক রিপোর্টের জন্য যোগাযোগ করুন।_
✨ Divine Private Home`
  );
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [statusLoading, setStatusLoading] = useState(true);

  const checkStatus = async () => {
    try {
      const res = await fetch('/api/whatsapp/status');
      const data = await res.json();
      setWaStatus(data);
    } catch {
      setWaStatus({ isConnected: false, qrCodeUrl: null });
    }
    setStatusLoading(false);
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const targetStudents = selectedBatch
    ? students.filter(
        (s) =>
          s.batchId === selectedBatch ||
          batches.find((b) => b._id === selectedBatch)?.class === s.class
      )
    : students;

  const handleSend = async () => {
    if (!waStatus.isConnected) return toast.error('WhatsApp সংযুক্ত নয়!');
    const toSend = targetStudents.filter((s) => s.parentPhone);
    if (toSend.length === 0) return toast.error('কোনো অভিভাবকের নম্বর নেই');

    setSending(true);
    setProgress({ done: 0, total: toSend.length });
    let success = 0;

    for (const student of toSend) {
      const message = template
        .replace('{name}', student.name)
        .replace('{class}', student.class)
        .replace('{subject}', student.subject);

      try {
        const res = await fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: student.parentPhone, message }),
        });
        if (res.ok) success++;
      } catch {
        console.error('Failed:', student.name);
      }

      setProgress((p) => ({ ...p, done: p.done + 1 }));
      await new Promise((r) => setTimeout(r, 2000));
    }

    setSending(false);
    toast.success(`${success}টি মেসেজ পাঠানো হয়েছে!`);
    setProgress({ done: 0, total: 0 });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">WhatsApp মেসেজ</h1>
        <p className="text-slate-400 text-sm">অভিভাবকদের সাপ্তাহিক রিপোর্ট পাঠান</p>
      </div>

      {/* WhatsApp Status */}
      <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-semibold">WhatsApp সংযোগ</h2>
          <button
            onClick={checkStatus}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {statusLoading ? (
          <p className="text-slate-400 text-sm">লোড হচ্ছে...</p>
        ) : waStatus.isConnected ? (
          <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <p className="text-emerald-400 font-medium text-sm">সংযুক্ত আছে</p>
              <p className="text-slate-400 text-xs">মেসেজ পাঠানো যাবে</p>
            </div>
          </div>
        ) : waStatus.qrCodeUrl ? (
          <div className="text-center space-y-3">
            <p className="text-slate-300 text-sm">
              WhatsApp অ্যাপ খুলুন → Linked Devices → QR কোড স্ক্যান করুন
            </p>
            <div className="inline-block bg-white p-3 rounded-xl">
              <Image
                src={waStatus.qrCodeUrl}
                alt="QR Code"
                width={200}
                height={200}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <Wifi size={16} className="text-amber-400" />
            <p className="text-amber-400 text-sm">QR কোড তৈরি হচ্ছে...</p>
          </div>
        )}
      </div>

      {/* Send Panel */}
      <div className={`bg-[#1e293b] border border-[#334155] rounded-2xl p-5 space-y-4 ${!waStatus.isConnected && 'opacity-50 pointer-events-none'}`}>
        <h2 className="text-white font-semibold">মেসেজ পাঠান</h2>

        <div>
          <label className="text-sm text-slate-300 block mb-1">
            ব্যাচ নির্বাচন করুন
          </label>
          <select
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
            className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="">সব শিক্ষার্থী ({students.length} জন)</option>
            {batches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.nameBn}
              </option>
            ))}
          </select>
          <p className="text-slate-500 text-xs mt-1">
            নির্বাচিত: {targetStudents.filter((s) => s.parentPhone).length} জনের নম্বর আছে
          </p>
        </div>

        <div>
          <label className="text-sm text-slate-300 block mb-1">
            মেসেজ টেমপ্লেট (সম্পাদনা করুন)
          </label>
          <textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            rows={8}
            className="w-full bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none font-mono"
          />
          <p className="text-slate-500 text-xs mt-1">
            ব্যবহার করুন: {'{name}'} {'{class}'} {'{subject}'}
          </p>
        </div>

        {sending && progress.total > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>পাঠানো হচ্ছে...</span>
              <span>{progress.done}/{progress.total}</span>
            </div>
            <div className="w-full bg-[#334155] rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleSend}
          disabled={sending}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {sending ? (
            <><RefreshCw size={16} className="animate-spin" /> পাঠানো হচ্ছে...</>
          ) : (
            <><Send size={16} /> সবাইকে মেসেজ পাঠান</>
          )}
        </button>
      </div>
    </div>
  );
}