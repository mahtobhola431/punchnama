'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useRegister } from '@/hooks/useAuth';

const schema = z.object({
  username: z.string().min(3, 'Min 3 chars').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscores only'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  role: z.enum(['INFLUENCER', 'WRITER']),
});
type FormData = z.infer<typeof schema>;

const roleOptions = [
  { value: 'INFLUENCER', label: 'Influencer' },
  { value: 'WRITER', label: 'Writer / Scriptwriter' },
];

export default function RegisterPage() {
  const register_ = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'INFLUENCER' },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="card w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-brand-600">PunchNama</h1>
          <p className="mt-2 text-gray-600">Create your account</p>
        </div>

        <form onSubmit={handleSubmit((d) => register_.mutate(d))} className="space-y-4">
          <Input label="Username" placeholder="your_username" error={errors.username?.message} {...register('username')} />
          <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" placeholder="Min 8 characters" error={errors.password?.message} {...register('password')} />
          <Select label="I am a…" options={roleOptions} error={errors.role?.message} {...register('role')} />

          {register_.error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {(register_.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Registration failed'}
            </p>
          )}

          <Button type="submit" className="w-full" loading={register_.isPending}>Create account</Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <Link href="/auth/login" className="text-brand-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
