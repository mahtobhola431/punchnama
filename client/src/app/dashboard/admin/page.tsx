'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project, Suggestion, Script, User } from '@/types';
import { Users, FolderOpen, Flag, IndianRupee } from 'lucide-react';
import Button from '@/components/ui/Button';

interface AdminData {
  userStats: { _id: string; count: number }[];
  projectStats: { _id: string; count: number }[];
  flaggedProjects: (Project & { owner: User })[];
  flaggedSuggestions: (Suggestion & { author: User; project: Project })[];
  flaggedScripts: (Script & { seller: User })[];
  revenue: { totalRevenue: number; platformEarnings: number; transactions: number };
}

interface AdminUsersData {
  users: User[];
  total: number;
}

export default function AdminDashboard() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: () => api.get<ApiResponse<AdminData>>('/dashboard/admin').then((r) => r.data.data!),
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => api.get<ApiResponse<AdminUsersData>>('/dashboard/admin/users').then((r) => r.data.data!),
  });

  const toggleUser = useMutation({
    mutationFn: (userId: string) => api.patch(`/dashboard/admin/users/${userId}/toggle`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });

  const totalUsers = data?.userStats.reduce((acc, s) => acc + s.count, 0) ?? 0;
  const totalProjects = data?.projectStats.reduce((acc, s) => acc + s.count, 0) ?? 0;

  return (
    <DashboardLayout requiredRole="ADMIN">
      <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>

      {isLoading ? (
        <div className="text-center text-gray-500 py-20">Loading…</div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Users, label: 'Total Users', value: totalUsers },
              { icon: FolderOpen, label: 'Total Projects', value: totalProjects },
              { icon: Flag, label: 'Flagged Items', value: (data?.flaggedProjects.length ?? 0) + (data?.flaggedSuggestions.length ?? 0) + (data?.flaggedScripts.length ?? 0) },
              { icon: IndianRupee, label: 'Platform Earnings', value: formatCurrency(data?.revenue.platformEarnings ?? 0) },
            ].map((stat) => (
              <div key={stat.label} className="card text-center">
                <stat.icon className="mx-auto text-brand-500 mb-2" size={24} />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>

          <section>
            <h2 className="font-semibold text-gray-700 mb-3">User Management</h2>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2 pr-4">Username</th><th className="pb-2 pr-4">Email</th><th className="pb-2 pr-4">Role</th><th className="pb-2">Status</th></tr></thead>
                <tbody>
                  {usersData?.users.map((u) => (
                    <tr key={u.id} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-medium">{u.username}</td>
                      <td className="py-2 pr-4 text-gray-500">{u.email}</td>
                      <td className="py-2 pr-4">{u.role}</td>
                      <td className="py-2">
                        <Button
                          variant={u.isActive ? 'danger' : 'secondary'}
                          size="sm"
                          loading={toggleUser.isPending}
                          onClick={() => toggleUser.mutate(u.id)}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {(data?.flaggedProjects.length ?? 0) > 0 && (
            <section>
              <h2 className="font-semibold text-red-600 mb-3 flex items-center gap-2"><Flag size={16}/> Flagged Projects</h2>
              {data?.flaggedProjects.map((p) => (
                <div key={p._id} className="card mb-2">
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-gray-500">Owner: {p.owner.username}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
