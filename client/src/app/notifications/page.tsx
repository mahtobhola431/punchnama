'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Notification } from '@/types';
import Button from '@/components/ui/Button';
import { Bell } from 'lucide-react';

export default function NotificationsPage() {
  const qc = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data.data ?? []),
  });

  const markRead = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2"><Bell size={22}/> Notifications</h1>
          {notifications && notifications.some((n) => !n.isRead) && (
            <Button variant="secondary" size="sm" onClick={() => markRead.mutate()} loading={markRead.isPending}>Mark all read</Button>
          )}
        </div>

        {isLoading && <div className="text-center py-20 text-gray-500">Loading…</div>}

        <div className="space-y-3">
          {notifications?.map((n) => (
            <div key={n._id} className={`card ${!n.isRead ? 'border-brand-300 bg-brand-50' : ''}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-sm">{n.title}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                </div>
                <span className="text-xs text-gray-400 shrink-0 ml-4">{formatDate(n.createdAt)}</span>
              </div>
            </div>
          ))}

          {!isLoading && notifications?.length === 0 && (
            <div className="text-center py-20 text-gray-500">No notifications yet.</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
