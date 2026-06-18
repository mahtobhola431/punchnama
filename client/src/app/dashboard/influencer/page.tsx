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
import { Plus, FolderOpen, Lightbulb, ShoppingBag, ArrowRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import Avatar from '@/components/ui/Avatar';

interface DashboardData {
  activeProjects: Project[];
  recentSuggestions: (Suggestion & { project: Project })[];
  purchasedScripts: Script[];
}

const STAGGER = {
  container: { show: { transition: { staggerChildren: 0.07 } } },
  item: { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } },
};

export default function InfluencerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'influencer'],
    queryFn: () => api.get<ApiResponse<DashboardData>>('/dashboard/influencer').then((r) => r.data.data!),
  });

  return (
    <DashboardLayout requiredRole="INFLUENCER">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Manage your projects and track writer activity.</p>
        </div>
        <Link href="/projects/new">
          <button className="btn btn-primary btn-md">
            <Plus size={15} /> New Project
          </button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {isLoading
          ? [...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)
          : [
              { icon: FolderOpen, label: 'Active Projects', value: data?.activeProjects.length ?? 0, color: 'text-brand-600 bg-brand-50' },
              { icon: Lightbulb, label: 'Suggestions', value: data?.recentSuggestions.length ?? 0, color: 'text-violet-600 bg-violet-50' },
              { icon: ShoppingBag, label: 'Scripts Bought', value: data?.purchasedScripts.length ?? 0, color: 'text-sky-600 bg-sky-50' },
              { icon: TrendingUp, label: 'This Month', value: '—', color: 'text-emerald-600 bg-emerald-50' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-xl font-bold text-zinc-900">{value}</p>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              </div>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Projects */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-zinc-800 flex items-center gap-2"><FolderOpen size={16} /> Active Projects</h2>
            <Link href="/projects" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1 font-medium">View all <ArrowRight size={12} /></Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : data?.activeProjects.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={FolderOpen}
                title="No active projects"
                description="Create your first writers room and invite comedy writers to collaborate privately."
                action={{ label: 'Create project', href: '/projects/new' }}
              />
            </div>
          ) : (
            <motion.div variants={STAGGER.container} initial="hidden" animate="show" className="space-y-3">
              {data?.activeProjects.map((p) => (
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
                      <p className="text-xs text-zinc-500 mt-1">{p.category} · Due {formatDate(p.deadline)} · {formatCurrency(p.budget)}</p>
                    </div>
                    <ArrowRight size={16} className="text-zinc-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Recent Suggestions */}
          <section>
            <h2 className="font-semibold text-zinc-800 flex items-center gap-2 mb-4"><Lightbulb size={16} /> Recent Suggestions</h2>
            {isLoading ? (
              <div className="space-y-3">{[...Array(2)].map((_, i) => <SkeletonCard key={i} />)}</div>
            ) : data?.recentSuggestions.length === 0 ? (
              <div className="card">
                <EmptyState icon={Lightbulb} title="No suggestions yet" description="Writers will submit ideas once they join your projects." />
              </div>
            ) : (
              <div className="space-y-3">
                {data?.recentSuggestions.map((s) => (
                  <div key={s._id} className="card">
                    <p className="text-xs font-medium text-zinc-500 mb-1.5">
                      {typeof s.project === 'object' ? s.project.title : ''}
                    </p>
                    <p className="text-sm text-zinc-700 line-clamp-2">{s.content}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar name={s.author.username} size="sm" />
                        <span className="text-xs text-zinc-500">{s.author.username}</span>
                      </div>
                      {statusBadge(s.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Purchased Scripts */}
          <section>
            <h2 className="font-semibold text-zinc-800 flex items-center gap-2 mb-4"><ShoppingBag size={16} /> Purchased Scripts</h2>
            {isLoading ? (
              <SkeletonCard />
            ) : data?.purchasedScripts.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={ShoppingBag}
                  title="No purchases yet"
                  description="Browse the marketplace to find and license scripts from verified writers."
                  action={{ label: 'Browse scripts', href: '/marketplace' }}
                />
              </div>
            ) : (
              <div className="space-y-3">
                {data?.purchasedScripts.map((s) => (
                  <Link key={s._id} href={`/marketplace/${s._id}`} className="card-hover block">
                    <p className="font-medium text-sm text-zinc-900">{s.title}</p>
                    <p className="text-xs text-zinc-500 mt-1">{s.licenseType} · {formatCurrency(s.price)}</p>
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
