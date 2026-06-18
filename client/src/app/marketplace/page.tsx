'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Badge from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Script } from '@/types';
import { useAuthStore } from '@/store/auth';
import { Search, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = ['Comedy', 'Sketch', 'Roast', 'Podcast', 'Reel', 'Other'];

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
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <h1 className="text-2xl font-bold">Script Marketplace</h1>
          {user?.role === 'WRITER' && (
            <Link href="/marketplace/new" className="btn-primary text-sm">+ List Script</Link>
          )}
        </div>

        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input className="input pl-9" placeholder="Search scripts…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-gray-500"/>
            <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input w-auto" value={licenseType} onChange={(e) => setLicenseType(e.target.value)}>
              <option value="">All licenses</option>
              <option value="EXCLUSIVE">Exclusive</option>
              <option value="NON_EXCLUSIVE">Non-exclusive</option>
            </select>
          </div>
        </div>

        {!user && (
          <div className="text-center py-20">
            <p className="text-gray-600">Please <Link href="/auth/login" className="text-brand-600 hover:underline">sign in</Link> to browse scripts.</p>
          </div>
        )}

        {isLoading && <div className="text-center py-20 text-gray-500">Loading…</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((script) => (
            <Link key={script._id} href={`/marketplace/${script._id}`} className="card hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold">{script.title}</h3>
                <Badge label={script.licenseType === 'EXCLUSIVE' ? 'Exclusive' : 'Non-excl.'} variant={script.licenseType === 'EXCLUSIVE' ? 'orange' : 'blue'} />
              </div>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{script.description}</p>
              <p className="text-xs text-gray-500 mb-3 italic line-clamp-2">{script.previewText}</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-brand-600">{formatCurrency(script.price)}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{script.seller.username}</span>
                  <Badge label={script.category} variant="gray" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {!isLoading && filtered.length === 0 && user && (
          <div className="text-center py-20 text-gray-500">No scripts found.</div>
        )}
      </main>
    </div>
  );
}
