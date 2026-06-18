'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { statusBadge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project } from '@/types';
import { useAuthStore } from '@/store/auth';
import { Plus } from 'lucide-react';

export default function ProjectsPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get<ApiResponse<Project[]>>('/projects').then((r) => r.data),
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Projects</h1>
        {user?.role === 'INFLUENCER' && (
          <Link href="/projects/new" className="btn-primary flex items-center gap-2 text-sm"><Plus size={16}/> New Project</Link>
        )}
      </div>

      {isLoading && <div className="text-center text-gray-500 py-20">Loading…</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data?.data?.map((project) => (
          <Link key={project._id} href={`/projects/${project._id}`} className="card hover:shadow-md transition-shadow block">
            <div className="flex items-start justify-between mb-2">
              <h2 className="font-semibold">{project.title}</h2>
              {statusBadge(project.status)}
            </div>
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">{project.description}</p>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span>{project.category}</span>
              <span>·</span>
              <span>Due {formatDate(project.deadline)}</span>
              <span>·</span>
              <span>{formatCurrency(project.budget)}</span>
            </div>
          </Link>
        ))}
      </div>

      {!isLoading && data?.data?.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p>No projects yet.</p>
          {user?.role === 'INFLUENCER' && <Link href="/projects/new" className="mt-2 inline-block text-brand-600 hover:underline">Create your first project</Link>}
        </div>
      )}
    </DashboardLayout>
  );
}
