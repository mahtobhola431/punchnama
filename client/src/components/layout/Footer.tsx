import Link from 'next/link';
import { Twitter, Instagram, Youtube, ArrowRight } from 'lucide-react';

const PRODUCT = [
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Writers Room', href: '/projects' },
  { label: 'For Influencers', href: '/auth/register' },
  { label: 'For Writers', href: '/auth/register' },
];

const COMPANY = [
  { label: 'About', href: '#' },
  { label: 'Careers', href: '#' },
  { label: 'Blog', href: '#' },
  { label: 'Contact', href: '#' },
];

const LEGAL = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
  { label: 'NDA Policy', href: '#' },
  { label: 'Cookie Policy', href: '#' },
];

const SOCIALS = [
  { icon: Twitter, href: '#', label: 'Twitter / X' },
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Youtube, href: '#', label: 'YouTube' },
];

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white mb-4">{title}</h3>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-sm text-zinc-400 hover:text-white transition-colors duration-150"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/" className="inline-block font-display text-xl font-bold text-white mb-3">
              PunchNama
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">
              India&apos;s private writers room for creators. Where comedy is crafted, scripts are sold, and ideas stay protected.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-all duration-150"
                >
                  <Icon size={16} />
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <FooterColumn title="Product" links={PRODUCT} />
          <FooterColumn title="Company" links={COMPANY} />
          <FooterColumn title="Legal" links={LEGAL} />
        </div>

        {/* Newsletter */}
        <div className="border-t border-white/10 pt-10 pb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">Get creator updates</h3>
              <p className="text-xs text-zinc-500">Tips, new scripts, and platform news. No spam.</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 sm:w-64 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
              />
              <button className="btn-primary btn-md shrink-0 flex items-center gap-1.5">
                Subscribe <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-zinc-600">
            &copy; {new Date().getFullYear()} PunchNama. All rights reserved.
          </p>
          <p className="text-xs text-zinc-600 flex items-center gap-1">
            Made with passion in India 🇮🇳
          </p>
        </div>
      </div>
    </footer>
  );
}
