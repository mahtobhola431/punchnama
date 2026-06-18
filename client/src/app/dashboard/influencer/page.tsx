'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { statusBadge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project, Suggestion, Script } from '@/types';
import { Plus, FolderOpen, Lightbulb, ShoppingBag } from 'lucide-react';

interface DashboardData {
  activeProjects: Project[];
  recentSuggestions: (Suggestion & { project: Project })[];
  purchasedScripts: Script[];
}

export default function InfluencerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'influencer'],
    queryFn: () => api.get<ApiResponse<DashboardData>>('/dashboard/influencer').then((r) => r.data.data!),
  });

  return (
    <DashboardLayout requiredRole="INFLUENCER">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">My Dashboard</h1>
        <Link href="/projects/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Project
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center text-gray-500 py-20">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-4">
            <h2 className="font-semibold flex items-center gap-2 text-gray-700"><FolderOpen size={18}/> Active Projects</h2>
            {data?.activeProjects.length === 0 && <p className="text-gray-500 text-sm">No active projects. <Link href="/projects/new" className="text-brand-600 hover:underline">Create one.</Link></p>}
            {data?.activeProjects.map((p) => (
              <Link key={p._id} href={`/projects/${p._id}`} className="card block hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{p.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{p.category} · Due {formatDate(p.deadline)} · {formatCurrency(p.budget)}</p>
                  </div>
                  {statusBadge(p.status)}
                </div>
              </Link>
            ))}
            <Link href="/projects" className="text-sm text-brand-600 hover:underline">View all projects →</Link>
          </section>

          <aside className="space-y-6">
            <section>
              <h2 className="font-semibold flex items-center gap-2 text-gray-700 mb-3"><Lightbulb size={18}/> Recent Suggestions</h2>
              {data?.recentSuggestions.length === 0 && <p className="text-sm text-gray-500">No suggestions yet.</p>}
              {data?.recentSuggestions.map((s) => (
                <div key={s._id} className="card mb-3">
                  <p className="text-xs text-gray-500">{typeof s.project === 'object' ? s.project.title : ''}</p>
                  <p className="text-sm mt-1 line-clamp-2">{s.content}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-400">{s.author.username}</span>
                    {statusBadge(s.status)}
                  </div>
                </div>
              ))}
            </section>

            <section>
              <h2 className="font-semibold flex items-center gap-2 text-gray-700 mb-3"><ShoppingBag size={18}/> Purchased Scripts</h2>
              {data?.purchasedScripts.length === 0 && <p className="text-sm text-gray-500">No purchases yet. <Link href="/marketplace" className="text-brand-600 hover:underline">Browse scripts.</Link></p>}
              {data?.purchasedScripts.map((s) => (
                <Link key={s._id} href={`/marketplace/${s._id}`} className="card block mb-3 hover:shadow-md transition-shadow">
                  <p className="font-medium text-sm">{s.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{s.licenseType} · {formatCurrency(s.price)}</p>
                </Link>
              ))}
            </section>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}
