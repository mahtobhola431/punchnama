'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Zap, Star } from 'lucide-react';

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.55, ease: 'easeOut' as const },
  };
}

const MOCK_SUGGESTIONS = [
  { user: 'AR', text: 'Opening with the chai wala who becomes a motivational speaker 🔥', status: 'APPROVED', color: 'bg-brand-100 text-brand-700' },
  { user: 'PK', text: 'Reverse sting — what if it\'s the parents who need a life coach?', status: 'PENDING', color: 'bg-violet-100 text-violet-700' },
  { user: 'SM', text: 'Cut to the friend giving unsolicited advice about everything except the actual problem.', status: 'PENDING', color: 'bg-sky-100 text-sky-700' },
];

const STATUS_STYLES: Record<string, string> = {
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
};

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 pb-24 overflow-hidden">
      {/* Background gradient layers */}
      <div className="absolute inset-0 bg-zinc-950" />
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0 bg-mesh" />
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left: Copy */}
          <div>
            {/* Eyebrow */}
            <motion.div {...fadeUp(0)}>
              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-xs font-medium text-zinc-300 mb-7">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Real-time collaboration · NDA protected
              </div>
            </motion.div>

            <motion.h1
              {...fadeUp(0.1)}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] text-balance"
            >
              Your private{' '}
              <span className="relative inline-block">
                <span className="text-brand-400">writers room.</span>
                <motion.span
                  initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                  transition={{ delay: 0.8, duration: 0.5, ease: 'easeOut' }}
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-brand-500 origin-left"
                />
              </span>
              <br />Finally built right.
            </motion.h1>

            <motion.p
              {...fadeUp(0.2)}
              className="mt-6 text-lg text-zinc-400 leading-relaxed max-w-lg text-balance"
            >
              PunchNama connects influencers with verified comedy writers in an NDA-protected, real-time workspace. Hire writers, manage ideas, and license scripts — without the chaos.
            </motion.p>

            <motion.div {...fadeUp(0.3)} className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/auth/register"
                className="btn btn-primary btn-lg shadow-glow group"
              >
                Start your room free
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link href="/marketplace" className="btn btn-ghost btn-lg text-zinc-400 hover:text-white hover:bg-white/10">
                Browse scripts
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div {...fadeUp(0.4)} className="mt-10 flex flex-wrap items-center gap-5">
              {[
                { icon: Shield, text: 'NDA on every project' },
                { icon: Zap, text: 'Real-time collaboration' },
                { icon: Star, text: '15% platform fee only' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-zinc-500">
                  <Icon size={13} className="text-brand-500" />
                  {text}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Mock UI */}
          <motion.div
            initial={{ opacity: 0, x: 30, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="hidden lg:block"
          >
            <div className="relative">
              {/* Glow */}
              <div className="absolute -inset-4 bg-brand-600/10 rounded-3xl blur-2xl" />

              {/* Mock card */}
              <div className="relative bg-zinc-900 border border-white/10 rounded-2xl p-5 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                  <div>
                    <p className="text-xs text-zinc-500 mb-0.5">Project</p>
                    <h3 className="text-sm font-semibold text-white">Mumbai Comedy Special — S2</h3>
                  </div>
                  <span className="badge bg-emerald-900/50 text-emerald-400 ring-1 ring-emerald-500/30 text-xs">Active</span>
                </div>

                {/* NDA chip */}
                <div className="flex items-center gap-2 mb-4 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                  <Shield size={13} className="text-amber-400 shrink-0" />
                  <span className="text-xs text-amber-300">3 writers signed NDA · 2 pending</span>
                </div>

                {/* Suggestions */}
                <div className="space-y-3">
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Recent suggestions</p>
                  {MOCK_SUGGESTIONS.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + i * 0.15, duration: 0.4 }}
                      className="flex items-start gap-3 bg-white/5 rounded-xl p-3 border border-white/[0.06]"
                    >
                      <div className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${s.color}`}>
                        {s.user}
                      </div>
                      <p className="text-xs text-zinc-300 flex-1 leading-relaxed">{s.text}</p>
                      <span className={`badge text-[10px] shrink-0 ${STATUS_STYLES[s.status]}`}>{s.status}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Typing indicator */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5, duration: 0.5 }}
                  className="mt-3 flex items-center gap-2 px-3 py-2 text-xs text-zinc-600"
                >
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, delay: i * 0.15, duration: 0.8 }}
                        className="w-1.5 h-1.5 rounded-full bg-zinc-600"
                      />
                    ))}
                  </div>
                  SM is typing…
                </motion.div>
              </div>

              {/* Floating stat cards */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.5 }}
                className="absolute -left-10 -bottom-6 bg-white rounded-2xl border border-zinc-200 shadow-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <span className="text-lg">💸</span>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Scripts sold</p>
                  <p className="font-bold text-zinc-900 text-sm">200+</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3, duration: 0.5 }}
                className="absolute -right-8 -top-6 bg-white rounded-2xl border border-zinc-200 shadow-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center">
                  <span className="text-lg">🔒</span>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">NDAs signed</p>
                  <p className="font-bold text-zinc-900 text-sm">500+</p>
                </div>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
