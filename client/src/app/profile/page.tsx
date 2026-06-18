'use client';

import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';

interface ProfileForm { username: string; bio: string; }

export default function ProfilePage() {
  const { user, setAuth, accessToken, refreshToken } = useAuthStore();
  const { register, handleSubmit } = useForm<ProfileForm>({
    defaultValues: { username: user?.username ?? '', bio: user?.bio ?? '' },
  });

  const update = useMutation({
    mutationFn: (data: ProfileForm) => api.patch('/auth/me', data).then((r) => r.data.data),
    onSuccess: (updated) => {
      if (user) setAuth({ ...user, ...updated }, accessToken!, refreshToken!);
    },
  });

  return (
    <DashboardLayout>
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-8">Profile</h1>
        <div className="card space-y-5">
          <div>
            <p className="label">Email</p>
            <p className="text-gray-700">{user?.email}</p>
          </div>
          <div>
            <p className="label">Role</p>
            <p className="text-gray-700">{user?.role}</p>
          </div>
          <form onSubmit={handleSubmit((d) => update.mutate(d))} className="space-y-4">
            <Input label="Username" {...register('username')} />
            <div>
              <label className="label">Bio</label>
              <textarea className="input min-h-[100px]" placeholder="Tell us about yourself…" {...register('bio')} />
            </div>
            <Button type="submit" loading={update.isPending} className="w-full">Save Changes</Button>
          </form>
          {update.isSuccess && <p className="text-sm text-green-600 text-center">Profile updated.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
}
