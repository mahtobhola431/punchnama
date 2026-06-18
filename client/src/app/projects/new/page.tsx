'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import api from '@/lib/api';

const schema = z.object({
  title: z.string().min(3, 'Min 3 chars'),
  description: z.string().min(10, 'Min 10 chars'),
  category: z.string().min(1, 'Required'),
  audienceType: z.string().min(1, 'Required'),
  tone: z.string().min(1, 'Required'),
  deadline: z.string().min(1, 'Required'),
  budget: z.coerce.number().min(0, 'Must be ≥ 0'),
  confidentiality: z.enum(['PRIVATE', 'INVITE_ONLY']),
});
type FormData = z.infer<typeof schema>;

const categoryOptions = [
  { value: 'Comedy', label: 'Comedy' },
  { value: 'Sketch', label: 'Sketch' },
  { value: 'Roast', label: 'Roast' },
  { value: 'Podcast', label: 'Podcast' },
  { value: 'Reel', label: 'Reel / Short' },
  { value: 'Other', label: 'Other' },
];

const confidentialityOptions = [
  { value: 'PRIVATE', label: 'Private' },
  { value: 'INVITE_ONLY', label: 'Invite-only (NDA required)' },
];

export default function NewProjectPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { confidentiality: 'INVITE_ONLY' },
  });

  const create = useMutation({
    mutationFn: (data: FormData) => api.post('/projects', { ...data, deadline: new Date(data.deadline).toISOString() }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      router.push(`/projects/${res.data.data._id}`);
    },
  });

  return (
    <DashboardLayout requiredRole="INFLUENCER">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Create New Project</h1>

        <form onSubmit={handleSubmit((d) => create.mutate(d))} className="card space-y-5">
          <Input label="Project Title" error={errors.title?.message} {...register('title')} />
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-[100px]" placeholder="What's this project about?" {...register('description')} />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" options={categoryOptions} error={errors.category?.message} {...register('category')} />
            <Input label="Audience Type" placeholder="e.g. Gen Z, Millennials" error={errors.audienceType?.message} {...register('audienceType')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tone" placeholder="e.g. Sarcastic, Dark, Wholesome" error={errors.tone?.message} {...register('tone')} />
            <Input label="Budget (INR)" type="number" min={0} error={errors.budget?.message} {...register('budget')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Deadline" type="datetime-local" error={errors.deadline?.message} {...register('deadline')} />
            <Select label="Confidentiality" options={confidentialityOptions} error={errors.confidentiality?.message} {...register('confidentiality')} />
          </div>

          {create.error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {(create.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed to create project'}
            </p>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={create.isPending}>Create Project</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
