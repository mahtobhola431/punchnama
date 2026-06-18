'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { User, UserRole } from '@/types';

interface LoginPayload { email: string; password: string; }
interface RegisterPayload { username: string; email: string; password: string; role: UserRole; }
interface AuthResponse { accessToken: string; refreshToken: string; user: User; }

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginPayload) => api.post<{ data: AuthResponse }>('/auth/login', data).then((r) => r.data.data),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      const role = data.user.role;
      router.push(role === 'INFLUENCER' ? '/dashboard/influencer' : role === 'WRITER' ? '/dashboard/writer' : '/dashboard/admin');
    },
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterPayload) => api.post<{ data: AuthResponse }>('/auth/register', data).then((r) => r.data.data),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      router.push(data.user.role === 'INFLUENCER' ? '/dashboard/influencer' : '/dashboard/writer');
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => { logout(); router.push('/auth/login'); },
  });
}
