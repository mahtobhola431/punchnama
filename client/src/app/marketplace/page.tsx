'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Badge from '@/components/ui/Badge';
import { SkeletonScriptCard } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import Avatar from '@/components/ui/Avatar';
import { formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Script } from '@/types';
import { useAuthStore } from '@/store/auth';
import { Search, SlidersHorizontal, ShoppingBag, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = ['Comedy', 'Sketch', 'Roast', 'Podcast', 'Reel', 'Other'];

function ScriptCard({ script }: { script: Script }) {
  return (
    <Link href={`/marketplace/${script._id}`} className="group flex flex-col bg-white rounded-2xl border border-zinc-200 hover:border-zinc-300 hover:shadow-card-hover transition-all duration-200 overflow-hidden">
      {/* Color band by category */}
      <div className={`h-1.5 w-full ${
        script.category === 'Comedy' ? 'bg-brand-500' :
        script.category === 'Roast' ? 'bg-rose-500' :
        script.category === 'Sketch' ? 'bg-violet-500' :
        script.category === 'Podcast' ? 'bg-sky-500' :
        script.category === 'Reel' ? 'bg-amber-500' :
        'bg-zinc-400'
      }`} />
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-zinc-900 group-hover:text-brand-700 transition-colors leading-snug line-clamp-2">{script.title}</h3>
          <Badge
            label={script.licenseType === 'EXCLUSIVE' ? 'Exclusive' : 'Non-excl.'}
            variant={script.licenseType === 'EXCLUSIVE' ? 'orange' : 'blue'}
            className="shrink-0"
          />
        </div>

        <p className="text-sm text-zinc-500 line-clamp-2 mb-3 leading-relaxed">{script.description}</p>

        {script.previewText && (
          <div className="bg-zinc-50 border border-zinc-100 rounded-xl px-3 py-2.5 mb-4">
            <p className="text-xs text-zinc-500 italic line-clamp-2 leading-relaxed">&ldquo;{script.previewText}&rdquo;</p>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-zinc-100">
          <span className="font-bold text-brand-600 text-lg tabular-nums">{formatCurrency(script.price)}</span>
          <div className="flex items-center gap-2">
            <Avatar name={script.seller.username} size="sm" />
            <div>
              <p className="text-xs font-medium text-zinc-700 leading-none">{script.seller.username}</p>
              <p className="text-[10px] text-zinc-400 mt-0.5">{script.category}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function MarketplacePage() {
  const { user } = useAuthStore();
  const [category, setCategory] = useState('');
  const [licenseType, setLicenseType] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['scripts', { category, licenseType }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (licenseType) params.set('licenseType', licenseType);
      return api.get<ApiResponse<Script[]>>(`/scripts?${params}`).then((r) => r.data.data ?? []);
    },
    enabled: !!user,
  });

  const filtered = data?.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase())) ?? [];

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pt-24">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Script Marketplace</h1>
            <p className="text-sm text-zinc-500 mt-1">Browse and license exclusive scripts from verified comedy writers.</p>
          </div>
          {user?.role === 'WRITER' && (
            <Link href="/marketplace/new" className="btn btn-primary btn-md">
              <Plus size={15} /> List a script
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              className="input pl-10 w-full"
              placeholder="Search by title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-zinc-400 shrink-0" />
            <select className="input w-auto min-w-[130px]" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input w-auto min-w-[140px]" value={licenseType} onChange={(e) => setLicenseType(e.target.value)}>
              <option value="">All licenses</option>
              <option value="EXCLUSIVE">Exclusive</option>
              <option value="NON_EXCLUSIVE">Non-exclusive</option>
            </select>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setCategory('')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${!category ? 'bg-brand-600 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c === category ? '' : c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${c === category ? 'bg-brand-600 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Not signed in */}
        {!user && (
          <div className="py-20 text-center">
            <EmptyState
              icon={ShoppingBag}
              title="Sign in to browse scripts"
              description="Create a free account to browse and license scripts from verified writers."
              action={{ label: 'Sign in', href: '/auth/login' }}
            />
          </div>
        )}

        {/* Grid */}
        {user && (
          <>
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => <SkeletonScriptCard key={i} />)}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No scripts found"
                description={search || category || licenseType ? 'Try adjusting your filters.' : 'No scripts have been listed yet.'}
                action={user.role === 'WRITER' ? { label: 'List your first script', href: '/marketplace/new' } : undefined}
              />
            ) : (
              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filtered.map((script) => (
                  <motion.div
                    key={script._id}
                    variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
                  >
                    <ScriptCard script={script} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Count */}
            {!isLoading && filtered.length > 0 && (
              <p className="text-center text-xs text-zinc-400 mt-8">
                Showing {filtered.length} script{filtered.length !== 1 ? 's' : ''}
              </p>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
