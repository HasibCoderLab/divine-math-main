"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, BookOpen,
  CheckSquare, MessageCircle, Terminal, LogOut, X
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import toast from 'react-hot-toast';

const menuItems = [
  { href: '/', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { href: '/students', label: 'শিক্ষার্থী', icon: Users },
  { href: '/batches', label: 'ব্যাচ সমূহ', icon: BookOpen },
  { href: '/attendance', label: 'উপস্থিতি', icon: CheckSquare },
  { href: '/messages', label: 'WhatsApp', icon: MessageCircle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, isSidebarOpen, setSidebarOpen } = useStore();

  const handleLogout = () => {
    setUser(null);
    document.cookie = 'auth_token=; path=/; max-age=0';
    toast.success('লগআউট হয়েছে');
    router.push('/login');
    setSidebarOpen(false);
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-50 w-64 bg-[#1e293b] border-r border-[#334155] 
      transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
      ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      flex flex-col shrink-0
    `}>
      <div className="p-6 border-b border-[#334155] flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">
            Divine <span className="text-indigo-400">Private</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Math Tuition Manager</p>
        </div>
        <button 
          onClick={closeSidebar}
          className="md:hidden p-2 text-slate-400 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeSidebar}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-[#334155] hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}

        {user?.role === 'developer' && (
          <Link
            href="/developer"
            onClick={closeSidebar}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              pathname === '/developer'
                ? 'bg-red-900 text-red-300'
                : 'text-slate-500 hover:bg-[#334155] hover:text-red-400'
            }`}
          >
            <Terminal size={18} />
            <span className="font-medium text-sm">Developer</span>
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-[#334155]">
        <div className="text-xs text-slate-500 mb-3 px-2 truncate">
          {user?.email}
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-all"
        >
          <LogOut size={18} />
          <span className="font-medium text-sm">লগআউট</span>
        </button>
      </div>
    </aside>
  );
}