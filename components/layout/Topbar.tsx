"use client";
import { Wifi, WifiOff, Menu } from 'lucide-react';
import { useStore } from '@/store/useStore';

export default function Topbar() {
  const isOnline = useStore((s) => s.isOnline);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);

  return (
    <header className="h-14 bg-[#1e293b] border-b border-[#334155] flex items-center justify-between px-4 md:px-6 shrink-0">
      <button 
        onClick={() => setSidebarOpen(true)}
        className="md:hidden p-2 text-slate-400 hover:text-white"
      >
        <Menu size={20} />
      </button>

      <div className="flex items-center gap-2 text-sm ml-auto">
        {isOnline ? (
          <span className="flex items-center gap-1.5 text-emerald-400">
            <Wifi size={15} /> অনলাইন
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-red-400">
            <WifiOff size={15} /> অফলাইন
          </span>
        )}
      </div>
    </header>
  );
}