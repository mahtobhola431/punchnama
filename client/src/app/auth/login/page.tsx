'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useLogin } from '@/hooks/useAuth';
import { Mic2, Mail, Lock, Shield, Zap, Users } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Required'),
});
type FormData = z.infer<typeof schema>;

const PERKS = [
  { icon: Shield, text: 'NDA-protected collaboration' },
  { icon: Zap, text: 'Real-time writers room' },
  { icon: Users, text: '500+ creators already inside' },
];

export default function LoginPage() {
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-zinc-950 px-12 py-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5 mb-16">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Mic2 size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-xl">PunchNama</span>
          </Link>

          <h2 className="text-3xl font-bold text-white leading-tight mb-4">
            Your writers room<br />is waiting.
          </h2>
          <p className="text-zinc-400 text-balance leading-relaxed">
            Sign in to collaborate with your team, manage projects, and browse the script marketplace.
          </p>

          <div className="mt-10 space-y-4">
            {PERKS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-zinc-400">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-brand-400" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-zinc-600">
          &copy; {new Date().getFullYear()} PunchNama. Made in India 🇮🇳
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-zinc-50">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
              <Mic2 size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-zinc-900 text-lg">PunchNama</span>
          </Link>

          <h1 className="text-2xl font-bold text-zinc-900 mb-1">Welcome back</h1>
          <p className="text-sm text-zinc-500 mb-8">Sign in to your account to continue.</p>

          <form onSubmit={handleSubmit((d) => login.mutate(d))} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              leftIcon={<Mail size={15} />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              leftIcon={<Lock size={15} />}
              error={errors.password?.message}
              {...register('password')}
            />

            {login.error && (
              <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                <span className="text-rose-500 mt-0.5">⚠</span>
                <p className="text-sm text-rose-700">
                  {(login.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Invalid email or password. Please try again.'}
                </p>
              </div>
            )}

            <Button type="submit" className="w-full mt-2" size="lg" loading={login.isPending}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            No account?{' '}
            <Link href="/auth/register" className="font-medium text-brand-600 hover:text-brand-700 transition-colors">
              Create one free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
