'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { useLogout } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ApiResponse, Notification } from '@/types';
import Avatar from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FolderOpen, ShoppingBag, Bell, User,
  LogOut, Settings, Users, BarChart2, Flag, Mic2,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

function useNavItems(role: string | undefined, unread: number): NavItem[] {
  if (role === 'INFLUENCER') return [
    { label: 'Dashboard', href: '/dashboard/influencer', icon: LayoutDashboard },
    { label: 'Projects', href: '/projects', icon: FolderOpen },
    { label: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
    { label: 'Notifications', href: '/notifications', icon: Bell, badge: unread },
    { label: 'Profile', href: '/profile', icon: User },
  ];
  if (role === 'WRITER') return [
    { label: 'Dashboard', href: '/dashboard/writer', icon: LayoutDashboard },
    { label: 'Projects', href: '/projects', icon: FolderOpen },
    { label: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
    { label: 'Notifications', href: '/notifications', icon: Bell, badge: unread },
    { label: 'Profile', href: '/profile', icon: User },
  ];
  return [
    { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/dashboard/admin', icon: Users },
    { label: 'Revenue', href: '/dashboard/admin', icon: BarChart2 },
    { label: 'Flagged', href: '/dashboard/admin', icon: Flag },
  ];
}

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const logout = useLogout();

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data.data ?? []),
    enabled: !!user,
    refetchInterval: 30_000,
  });
  const unread = notifications?.filter((n) => !n.isRead).length ?? 0;
  const navItems = useNavItems(user?.role, unread);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 pt-5 pb-4 border-b border-zinc-100">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shrink-0">
            <Mic2 size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-zinc-900 text-lg">PunchNama</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className={cn(active ? 'sidebar-link-active' : 'sidebar-link')}
            >
              <item.icon size={18} className="shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-zinc-100 space-y-0.5">
        <Link href="/profile" onClick={onClose} className="sidebar-link">
          <Settings size={18} className="shrink-0" />
          Settings
        </Link>
        <button
          onClick={() => logout.mutate()}
          className="sidebar-link w-full text-left hover:text-rose-600 hover:bg-rose-50"
        >
          <LogOut size={18} className="shrink-0" />
          Sign out
        </button>
        <div className="flex items-center gap-3 px-3 pt-3 mt-1 border-t border-zinc-100">
          <Avatar name={user?.username} size="sm" src={user?.avatar} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-800 truncate">{user?.username}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-60 bg-white border-r border-zinc-200 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 w-72 bg-white border-r border-zinc-200 z-50 lg:hidden transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
