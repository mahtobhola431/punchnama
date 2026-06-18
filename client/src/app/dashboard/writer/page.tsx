'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { statusBadge } from '@/components/ui/Badge';
import { SkeletonCard, SkeletonStatCard } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Project, Suggestion, Script } from '@/types';
import { FolderOpen, Lightbulb, ShoppingBag, IndianRupee, ArrowRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface WriterDashboardData {
  assignedProjects: Project[];
  mySubmissions: (Suggestion & { project: Project })[];
  myScripts: Script[];
  earnings: { total: number; count: number };
}

const STAGGER = {
  container: { show: { transition: { staggerChildren: 0.07 } } },
  item: { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } },
};

export default function WriterDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'writer'],
    queryFn: () => api.get<ApiResponse<WriterDashboardData>>('/dashboard/writer').then((r) => r.data.data!),
  });

  return (
    <DashboardLayout requiredRole="WRITER">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Writer Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Track your projects, suggestions, and earnings.</p>
        </div>
        <Link href="/marketplace/new">
          <button className="btn btn-primary btn-md">
            <Plus size={15} /> List a Script
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {isLoading
          ? [...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)
          : [
              { icon: FolderOpen, label: 'Projects', value: data?.assignedProjects.length ?? 0, color: 'text-brand-600 bg-brand-50' },
              { icon: Lightbulb, label: 'Suggestions', value: data?.mySubmissions.length ?? 0, color: 'text-violet-600 bg-violet-50' },
              { icon: ShoppingBag, label: 'Scripts Listed', value: data?.myScripts.length ?? 0, color: 'text-sky-600 bg-sky-50' },
              { icon: IndianRupee, label: 'Total Earnings', value: formatCurrency(data?.earnings.total ?? 0), color: 'text-emerald-600 bg-emerald-50' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-xl font-bold text-zinc-900 tabular-nums">{value}</p>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              </div>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-zinc-800 flex items-center gap-2"><FolderOpen size={16} /> Active Projects</h2>
            <Link href="/projects" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1 font-medium">View all <ArrowRight size={12} /></Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : data?.assignedProjects.length === 0 ? (
            <div className="card">
              <EmptyState icon={FolderOpen} title="No active projects" description="You haven't been invited to any projects yet." />
            </div>
          ) : (
            <motion.div variants={STAGGER.container} initial="hidden" animate="show" className="space-y-3">
              {data?.assignedProjects.map((p) => (
                <motion.div key={p._id} variants={STAGGER.item}>
                  <Link href={`/projects/${p._id}`} className="card-hover flex items-start gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
                      <FolderOpen size={18} className="text-brand-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-zinc-900 truncate group-hover:text-brand-700 transition-colors">{p.title}</h3>
                        {statusBadge(p.status)}
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">{p.category} · Due {formatDate(p.deadline)}</p>
                    </div>
                    <ArrowRight size={16} className="text-zinc-300 group-hover:text-brand-500 transition-all shrink-0 mt-1" />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Right column */}
        <aside className="space-y-6">
          {/* My Suggestions */}
          <section>
            <h2 className="font-semibold text-zinc-800 flex items-center gap-2 mb-4"><Lightbulb size={16} /> My Suggestions</h2>
            {isLoading ? (
              <div className="space-y-3">{[...Array(2)].map((_, i) => <SkeletonCard key={i} />)}</div>
            ) : data?.mySubmissions.length === 0 ? (
              <div className="card">
                <EmptyState icon={Lightbulb} title="No suggestions yet" description="Submit ideas in your active projects to see them here." />
              </div>
            ) : (
              <div className="space-y-3">
                {data?.mySubmissions.map((s) => (
                  <div key={s._id} className="card">
                    <p className="text-sm text-zinc-700 line-clamp-2 mb-3">{s.content}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-400">{formatDate(s.createdAt)}</span>
                      {statusBadge(s.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Scripts */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-zinc-800 flex items-center gap-2"><ShoppingBag size={16} /> My Scripts</h2>
              <Link href="/marketplace/new" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1 font-medium">New <Plus size={12} /></Link>
            </div>
            {isLoading ? (
              <SkeletonCard />
            ) : data?.myScripts.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={ShoppingBag}
                  title="No scripts listed"
                  description="List your first script in the marketplace and start earning."
                  action={{ label: 'List a script', href: '/marketplace/new' }}
                />
              </div>
            ) : (
              <div className="space-y-3">
                {data?.myScripts.map((s) => (
                  <Link key={s._id} href={`/marketplace/${s._id}`} className="card-hover block">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-medium text-sm text-zinc-900 truncate">{s.title}</p>
                      {statusBadge(s.isPublished ? 'ACTIVE' : 'REMOVED')}
                    </div>
                    <p className="text-xs text-zinc-500">{s.licenseType} · {formatCurrency(s.price)} · {s.buyers.length} sale{s.buyers.length !== 1 ? 's' : ''}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </DashboardLayout>
  );
}
