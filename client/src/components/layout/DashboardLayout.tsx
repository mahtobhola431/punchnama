'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { UserRole } from '@/types';
import Sidebar from './Sidebar';
import { Menu, Bell } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ApiResponse, Notification } from '@/types';
import Link from 'next/link';
import Avatar from '@/components/ui/Avatar';

interface Props {
  children: React.ReactNode;
  requiredRole?: UserRole;
  title?: string;
}

function getPageTitle(pathname: string): string {
  const map: Record<string, string> = {
    '/dashboard/influencer': 'Dashboard',
    '/dashboard/writer': 'Dashboard',
    '/dashboard/admin': 'Admin Dashboard',
    '/projects': 'Projects',
    '/projects/new': 'New Project',
    '/marketplace': 'Marketplace',
    '/marketplace/new': 'List a Script',
    '/notifications': 'Notifications',
    '/profile': 'Profile',
  };
  if (map[pathname]) return map[pathname];
  if (pathname.startsWith('/projects/')) return 'Project Detail';
  if (pathname.startsWith('/marketplace/')) return 'Script Detail';
  return 'PunchNama';
}

export default function DashboardLayout({ children, requiredRole, title }: Props) {
  const { user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data.data ?? []),
    enabled: !!user,
    refetchInterval: 30_000,
  });
  const unread = notifications?.filter((n) => !n.isRead).length ?? 0;

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (requiredRole && user.role !== requiredRole) { router.replace('/'); }
  }, [user, requiredRole, router]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (!user) return null;

  const pageTitle = title ?? getPageTitle(pathname);

  return (
    <div className="min-h-screen bg-zinc-50">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Main area */}
      <div className="lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-200 h-14 flex items-center px-4 sm:px-6 gap-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-600 transition-colors"
          >
            <Menu size={20} />
          </button>

          <h1 className="font-display font-semibold text-zinc-900 text-base flex-1">{pageTitle}</h1>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              className="relative p-2 rounded-xl hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Link>
            <Link href="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-zinc-100 transition-colors">
              <Avatar name={user.username} src={user.avatar} size="sm" />
              <span className="hidden sm:block text-sm font-medium text-zinc-700">{user.username}</span>
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
