'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { statusBadge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project, Suggestion, Script } from '@/types';
import { Briefcase, Lightbulb, BookOpen, IndianRupee } from 'lucide-react';

interface WriterDashboardData {
  assignedProjects: Project[];
  mySubmissions: (Suggestion & { project: Project })[];
  myScripts: Script[];
  earnings: { total: number; count: number };
}

export default function WriterDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'writer'],
    queryFn: () => api.get<ApiResponse<WriterDashboardData>>('/dashboard/writer').then((r) => r.data.data!),
  });

  return (
    <DashboardLayout requiredRole="WRITER">
      <h1 className="text-2xl font-bold mb-8">Writer Dashboard</h1>

      {isLoading ? (
        <div className="text-center text-gray-500 py-20">Loading…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Briefcase, label: 'Projects', value: data?.assignedProjects.length ?? 0 },
              { icon: Lightbulb, label: 'Suggestions', value: data?.mySubmissions.length ?? 0 },
              { icon: BookOpen, label: 'Scripts Listed', value: data?.myScripts.length ?? 0 },
              { icon: IndianRupee, label: 'Total Earned', value: formatCurrency(data?.earnings.total ?? 0) },
            ].map((stat) => (
              <div key={stat.label} className="card text-center">
                <stat.icon className="mx-auto text-brand-500 mb-2" size={24} />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section>
              <h2 className="font-semibold text-gray-700 mb-3">Assigned Projects</h2>
              {data?.assignedProjects.length === 0 && <p className="text-sm text-gray-500">Not assigned to any projects yet.</p>}
              {data?.assignedProjects.map((p) => (
                <Link key={p._id} href={`/projects/${p._id}`} className="card block mb-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium">{p.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">Due {formatDate(p.deadline)}</p>
                    </div>
                    {statusBadge(p.status)}
                  </div>
                </Link>
              ))}
            </section>

            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-700">My Scripts</h2>
                <Link href="/marketplace/new" className="text-sm text-brand-600 hover:underline">+ List script</Link>
              </div>
              {data?.myScripts.length === 0 && <p className="text-sm text-gray-500">No scripts listed yet.</p>}
              {data?.myScripts.map((s) => (
                <Link key={s._id} href={`/marketplace/${s._id}`} className="card block mb-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-sm">{s.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">{s.licenseType} · {formatCurrency(s.price)}</p>
                    </div>
                    {statusBadge(s.isPublished ? 'ACTIVE' : 'REMOVED')}
                  </div>
                </Link>
              ))}
            </section>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
