import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import { Shield, Zap, ShoppingBag, Users, CheckCircle2, ArrowRight, Star } from 'lucide-react';

const FEATURES = [
  {
    icon: Users,
    title: 'Private Writers Room',
    description: 'Invite comedy writers to your project in a fully private, NDA-protected space. Manage ideas, approve scripts, comment inline — all in real time.',
    accent: 'bg-brand-50 text-brand-600',
  },
  {
    icon: ShoppingBag,
    title: 'Script Marketplace',
    description: 'Browse and buy exclusive or non-exclusive scripts from verified comedy writers. Full license control — yours forever, nobody else can buy it if you want.',
    accent: 'bg-violet-50 text-violet-600',
  },
  {
    icon: Shield,
    title: 'NDA-First Privacy',
    description: 'Every writer signs a digital NDA before accessing your project. Your ideas are legally protected from day one — no handshakes required.',
    accent: 'bg-emerald-50 text-emerald-600',
  },
];

const STEPS_INFLUENCER = [
  { n: '01', title: 'Create a project', desc: 'Set your brief — category, tone, budget, deadline. Set it private or invite-only.' },
  { n: '02', title: 'Invite writers', desc: 'Find verified comedy writers and invite them. They sign an NDA before they see a word.' },
  { n: '03', title: 'Collaborate & approve', desc: 'Writers submit ideas in real time. You approve, reject, or comment — then publish.' },
];

const STEPS_WRITER = [
  { n: '01', title: 'Get invited', desc: 'Accept project invites from influencers. Sign the NDA digitally — takes 10 seconds.' },
  { n: '02', title: 'Submit your best work', desc: 'Write and submit ideas inside the platform. Get real-time feedback on your suggestions.' },
  { n: '03', title: 'Earn & sell scripts', desc: 'List your own scripts in the marketplace. Set your price and license type. Get paid directly.' },
];

const TESTIMONIALS = [
  {
    quote: "Finally stopped sending my scripts over WhatsApp. PunchNama keeps everything locked down — I feel like my ideas are actually mine again.",
    name: 'Aditya S.',
    role: 'Comedy Writer, Mumbai',
    avatar: 'AS',
  },
  {
    quote: "I ran a writers room for my YouTube channel with 6 writers in the same week I signed up. Real-time suggestions, NDAs sorted automatically — saved me hours.",
    name: 'Ritika M.',
    role: 'Influencer, 2.1M followers',
    avatar: 'RM',
  },
  {
    quote: "Sold my first script for ₹8,000 in 3 days. The marketplace is genuinely the missing piece for comedy writers in India.",
    name: 'Prashant K.',
    role: 'Scriptwriter, Pune',
    avatar: 'PK',
  },
];

function StepCard({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-brand-600 text-white text-sm font-bold font-display flex items-center justify-center">
        {n}
      </div>
      <div>
        <h4 className="font-semibold text-zinc-900 mb-1">{title}</h4>
        <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-zinc-950 min-h-screen">
      <Navbar />

      {/* Hero */}
      <HeroSection />

      {/* Features */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3">
              Everything you need
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 text-balance">
              Built for the way creators actually work
            </h2>
            <p className="mt-4 text-zinc-500 max-w-xl mx-auto text-balance">
              No more shared Google Docs, leaked ideas, or unpaid writers. PunchNama handles the whole pipeline — privately.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((f) => (
              <div key={f.title} className="group card-hover p-8 rounded-2xl border border-zinc-200">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${f.accent}`}>
                  <f.icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-zinc-50 py-24 border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900">How it works</h2>
            <p className="mt-3 text-zinc-500">Up and running in under 10 minutes.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600 bg-brand-50 border border-brand-200 rounded-full px-4 py-1.5 mb-8">
                <Zap size={12} /> For Influencers
              </div>
              <div className="space-y-8">
                {STEPS_INFLUENCER.map((s) => <StepCard key={s.n} {...s} />)}
              </div>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-600 bg-violet-50 border border-violet-200 rounded-full px-4 py-1.5 mb-8">
                <Star size={12} /> For Writers
              </div>
              <div className="space-y-8">
                {STEPS_WRITER.map((s) => <StepCard key={s.n} {...s} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust signals */}
      <section className="bg-white py-16 border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-zinc-400 uppercase tracking-widest font-semibold mb-8">What creators are saying</p>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card text-left">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">{t.avatar}</div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-800">{t.name}</p>
                    <p className="text-xs text-zinc-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature checklist */}
      <section className="bg-zinc-950 py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Everything included.<br />
                <span className="text-brand-400">No hidden fees.</span>
              </h2>
              <p className="text-zinc-400 text-balance">
                PunchNama takes a small 15% platform fee on marketplace sales. Everything else — writers rooms, NDAs, real-time collaboration — is included.
              </p>
              <Link href="/auth/register" className="inline-flex items-center gap-2 mt-8 btn-primary btn-lg">
                Start for free <ArrowRight size={16} />
              </Link>
            </div>
            <ul className="space-y-3">
              {[
                'Unlimited private projects',
                'Digital NDA signing',
                'Real-time suggestion feed',
                'Inline comments on scripts',
                'Script marketplace access',
                'Exclusive & non-exclusive licensing',
                'Razorpay-powered payments',
                'Role-based access control',
                'Notification system',
                'Writer earnings dashboard',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-brand-600 py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to punch above your weight?
          </h2>
          <p className="text-brand-100 mb-8 text-lg">
            Join hundreds of creators and writers already collaborating on PunchNama.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="btn bg-white text-brand-700 font-bold btn-xl hover:bg-brand-50 transition-colors">
              Start your writers room →
            </Link>
            <Link href="/marketplace" className="btn border-2 border-white/40 text-white font-semibold btn-xl hover:bg-white/10 transition-colors">
              Browse scripts
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
