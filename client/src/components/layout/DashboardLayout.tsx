'use client';

import Navbar from './Navbar';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { UserRole } from '@/types';

interface Props {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export default function DashboardLayout({ children, requiredRole }: Props) {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.replace('/auth/login'); return; }
    if (requiredRole && user.role !== requiredRole) { router.replace('/'); }
  }, [user, requiredRole, router]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  );
}
