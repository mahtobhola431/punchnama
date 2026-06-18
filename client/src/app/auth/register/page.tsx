'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useRegister } from '@/hooks/useAuth';
import { Mic2, Mail, Lock, User, Video, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';

const schema = z.object({
  username: z.string().min(3, 'Min 3 chars').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscores only'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  role: z.enum(['INFLUENCER', 'WRITER']),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const register_ = useRegister();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'INFLUENCER' },
  });
  const selectedRole = watch('role');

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
            Join India&apos;s private<br />comedy writing platform.
          </h2>
          <p className="text-zinc-400 text-balance leading-relaxed">
            Whether you&apos;re an influencer looking for sharp writers or a scriptwriter ready to get paid for your craft — PunchNama is built for you.
          </p>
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
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
              <Mic2 size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-zinc-900 text-lg">PunchNama</span>
          </Link>

          <h1 className="text-2xl font-bold text-zinc-900 mb-1">Create your account</h1>
          <p className="text-sm text-zinc-500 mb-8">Free forever. No credit card needed.</p>

          <form onSubmit={handleSubmit((d) => register_.mutate(d))} className="space-y-4">
            {/* Role selector */}
            <div>
              <p className="label">I am a…</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'INFLUENCER', label: 'Influencer', sub: 'I create content', icon: Video },
                  { value: 'WRITER', label: 'Writer', sub: 'I write scripts', icon: PenLine },
                ].map(({ value, label, sub, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setValue('role', value as 'INFLUENCER' | 'WRITER')}
                    className={cn(
                      'flex flex-col items-start gap-2 p-4 rounded-xl border-2 text-left transition-all duration-150',
                      selectedRole === value
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    )}
                  >
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', selectedRole === value ? 'bg-brand-100' : 'bg-zinc-100')}>
                      <Icon size={16} className={selectedRole === value ? 'text-brand-600' : 'text-zinc-500'} />
                    </div>
                    <div>
                      <p className={cn('text-sm font-semibold', selectedRole === value ? 'text-brand-700' : 'text-zinc-800')}>{label}</p>
                      <p className="text-xs text-zinc-500">{sub}</p>
                    </div>
                  </button>
                ))}
              </div>
              {errors.role && <p className="mt-1.5 text-xs text-rose-600">{errors.role.message}</p>}
            </div>

            <Input
              label="Username"
              placeholder="your_handle"
              autoComplete="username"
              leftIcon={<User size={15} />}
              error={errors.username?.message}
              hint="Only letters, numbers and underscores"
              {...register('username')}
            />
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
              placeholder="Min 8 characters"
              autoComplete="new-password"
              leftIcon={<Lock size={15} />}
              error={errors.password?.message}
              {...register('password')}
            />

            {register_.error && (
              <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                <span className="text-rose-500 mt-0.5">⚠</span>
                <p className="text-sm text-rose-700">
                  {(register_.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Registration failed. Please try again.'}
                </p>
              </div>
            )}

            <Button type="submit" className="w-full mt-2" size="lg" loading={register_.isPending}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-medium text-brand-600 hover:text-brand-700 transition-colors">
              Sign in
            </Link>
          </p>
          <p className="mt-4 text-center text-xs text-zinc-400">
            By creating an account you agree to our{' '}
            <a href="#" className="underline hover:text-zinc-600">Terms</a> and{' '}
            <a href="#" className="underline hover:text-zinc-600">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
