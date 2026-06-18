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
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string().min(1),
  tags: z.string().optional(),
  price: z.coerce.number().min(0),
  licenseType: z.enum(['EXCLUSIVE', 'NON_EXCLUSIVE']),
  contentKey: z.string().min(1, 'S3 content key required (upload file first)'),
  previewText: z.string().min(10).max(500),
});
type FormData = z.infer<typeof schema>;

const categoryOptions = [
  { value: 'Comedy', label: 'Comedy' }, { value: 'Sketch', label: 'Sketch' },
  { value: 'Roast', label: 'Roast' }, { value: 'Podcast', label: 'Podcast' },
  { value: 'Reel', label: 'Reel / Short' }, { value: 'Other', label: 'Other' },
];
const licenseOptions = [
  { value: 'EXCLUSIVE', label: 'Exclusive (sold to one buyer)' },
  { value: 'NON_EXCLUSIVE', label: 'Non-exclusive (multiple buyers)' },
];

export default function NewScriptPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const create = useMutation({
    mutationFn: (data: FormData) => api.post('/scripts', {
      ...data,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['scripts'] });
      router.push(`/marketplace/${res.data.data._id}`);
    },
  });

  return (
    <DashboardLayout requiredRole="WRITER">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">List a Script</h1>

        <form onSubmit={handleSubmit((d) => create.mutate(d))} className="card space-y-5">
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-[100px]" {...register('description')} />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>
          <div>
            <label className="label">Preview Text (shown to non-buyers)</label>
            <textarea className="input min-h-[80px]" placeholder="First few lines of the script…" {...register('previewText')} />
            {errors.previewText && <p className="mt-1 text-xs text-red-600">{errors.previewText.message}</p>}
          </div>
          <Input label="S3 Content Key" placeholder="scripts/your-file-key" error={errors.contentKey?.message} {...register('contentKey')} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" options={categoryOptions} error={errors.category?.message} {...register('category')} />
            <Select label="License Type" options={licenseOptions} error={errors.licenseType?.message} {...register('licenseType')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price (INR)" type="number" min={0} error={errors.price?.message} {...register('price')} />
            <Input label="Tags (comma-separated)" placeholder="comedy, dark, reel" {...register('tags')} />
          </div>

          {create.error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {(create.error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed to create script'}
            </p>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={create.isPending}>Publish Script</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
