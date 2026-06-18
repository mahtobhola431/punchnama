'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { Menu, X, Mic2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

const NAV_LINKS = [
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'For Influencers', href: '/auth/register' },
  { label: 'For Writers', href: '/auth/register' },
];

export default function Navbar() {
  const { user } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const dashboardHref = user?.role === 'INFLUENCER' ? '/dashboard/influencer' : user?.role === 'WRITER' ? '/dashboard/writer' : '/dashboard/admin';

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-all duration-300',
          scrolled ? 'bg-zinc-950/95 backdrop-blur-md border-b border-white/10 shadow-lg' : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
              <Mic2 size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">PunchNama</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-sm text-zinc-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link href={dashboardHref}>
                <Button variant="primary" size="md">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" size="md" className="text-zinc-300 hover:text-white hover:bg-white/10">Log in</Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="primary" size="md">Get started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-zinc-950/98 backdrop-blur-md md:hidden pt-16">
          <nav className="flex flex-col p-6 gap-2">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="text-lg font-medium text-zinc-300 hover:text-white py-3 border-b border-white/10 transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-6">
              {user ? (
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" size="lg">Go to Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full" size="lg">Log in</Button>
                  </Link>
                  <Link href="/auth/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" size="lg">Get started free</Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
