'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useLogout } from '@/hooks/useAuth';
import { Bell, LogOut, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ApiResponse, Notification } from '@/types';

export default function Navbar() {
  const { user } = useAuthStore();
  const logout = useLogout();

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data.data ?? []),
    enabled: !!user,
    refetchInterval: 30_000,
  });

  const unread = notifications?.filter((n) => !n.isRead).length ?? 0;

  const dashboardHref =
    user?.role === 'INFLUENCER' ? '/dashboard/influencer' :
    user?.role === 'WRITER' ? '/dashboard/writer' : '/dashboard/admin';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href={user ? dashboardHref : '/'} className="text-xl font-bold text-brand-600">PunchNama</Link>

        <nav className="flex items-center gap-1">
          <Link href="/marketplace" className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">Marketplace</Link>

          {user && (
            <>
              <Link href={dashboardHref} className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">Dashboard</Link>
              {user.role !== 'ADMIN' && (
                <Link href="/projects" className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">Projects</Link>
              )}
              <Link href="/notifications" className="relative p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">{unread}</span>
                )}
              </Link>
              <Link href="/profile" className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                <User size={18} />
              </Link>
              <button onClick={() => logout.mutate()} className="p-2 text-gray-600 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors">
                <LogOut size={18} />
              </button>
            </>
          )}
          {!user && (
            <>
              <Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2">Log in</Link>
              <Link href="/auth/register" className="btn-primary text-sm ml-2">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
