// src/app/dashboard/layout.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Inbox,
  Send,
  FileText,
  FolderKanban,
  Printer,
  Settings,
  LogOut,
  Menu,
  X,
  Loader2,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/surat-masuk', label: 'Surat Masuk', icon: Inbox },
  { href: '/dashboard/surat-keluar', label: 'Surat Keluar', icon: Send },
  { href: '/dashboard/sk', label: 'Arsip SK', icon: FileText },
  { href: '/dashboard/master/klasifikasi', label: 'Klasifikasi & Gudep', icon: FolderKanban },
  { href: '/dashboard/laporan', label: 'Laporan & Cetak', icon: Printer },
  { href: '/dashboard/pengaturan', label: 'Pengaturan', icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      const verified =
        typeof window !== 'undefined' &&
        localStorage.getItem('sikwacimekar_verified') === 'true';
      if (!user || !verified) {
        router.replace('/auth/login');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-orange-600" />
      </div>
    );
  }

  const handleLogout = async () => {
    localStorage.removeItem('sikwacimekar_verified');
    await logout();
    router.replace('/auth/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-192.png"
              alt="Logo SIKWACIMEKAR"
              className="w-9 h-9 rounded-xl object-contain shrink-0 bg-white border border-slate-200 p-0.5"
            />
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">SIKWACIMEKAR</p>
              <p className="text-[11px] text-slate-500">Kwarran Cigandamekar</p>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                // Menu aktif dengan gradasi cokelat + oranye
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-900 to-orange-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <div className="px-3 py-2 rounded-lg bg-slate-50">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {profile?.nama || user.displayName || 'Pengurus'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b-2 border-orange-500/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20 print:hidden">
          <button
            type="button"
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <p className="text-xs sm:text-sm font-medium text-slate-500 truncate">
            Kwartir Ranting Gerakan Pramuka Cigandamekar
          </p>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto print:p-0 print:max-w-none">
          {children}
        </main>
      </div>
    </div>
  );
}