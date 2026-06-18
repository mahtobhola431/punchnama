'use client';

import { useParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { ApiResponse, Script } from '@/types';
import { useAuthStore } from '@/store/auth';
import { Lock, Unlock, Tag, Calendar } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

export default function ScriptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();

  const { data: script, isLoading, refetch } = useQuery({
    queryKey: ['script', id],
    queryFn: () => api.get<ApiResponse<Script>>(`/scripts/${id}`).then((r) => r.data.data!),
    enabled: !!user,
  });

  const createOrder = useMutation({
    mutationFn: () => api.post<ApiResponse<{ orderId: string; amount: number; currency: string; razorpayKeyId: string }>>(`/scripts/${id}/order`).then((r) => r.data.data!),
    onSuccess: (order) => {
      const rzp = new window.Razorpay({
        key: order.razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'PunchNama',
        description: script?.title,
        handler: async (response: Record<string, string>) => {
          await api.post(`/scripts/${id}/verify`, {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          refetch();
        },
      });
      rzp.open();
    },
  });

  const isOwner = user?.id === script?.seller?.id;
  const hasBought = !!script?.contentUrl;

  if (isLoading) return <DashboardLayout><div className="text-center py-20 text-gray-500">Loading…</div></DashboardLayout>;
  if (!script) return <DashboardLayout><div className="text-center py-20 text-gray-500">Script not found.</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="card">
          <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
            <div>
              <h1 className="text-2xl font-bold">{script.title}</h1>
              <p className="text-gray-500 mt-1">by {script.seller.username}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge label={script.licenseType === 'EXCLUSIVE' ? 'Exclusive' : 'Non-exclusive'} variant={script.licenseType === 'EXCLUSIVE' ? 'orange' : 'blue'} />
              <Badge label={script.category} variant="gray" />
            </div>
          </div>

          <p className="text-gray-700 mb-4">{script.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
            {script.tags.map((t) => (
              <span key={t} className="flex items-center gap-1"><Tag size={12}/>{t}</span>
            ))}
            <span className="flex items-center gap-1"><Calendar size={12}/> Listed {formatDate(script.createdAt)}</span>
          </div>

          <div className="border rounded-xl p-4 bg-gray-50">
            <div className="flex items-center gap-2 mb-3">
              {hasBought || isOwner ? <Unlock size={16} className="text-green-600"/> : <Lock size={16} className="text-gray-400"/>}
              <span className="font-medium text-sm">{hasBought || isOwner ? 'Full Content' : 'Preview'}</span>
            </div>

            {hasBought || isOwner ? (
              script.contentUrl ? (
                <a href={script.contentUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">Download / View Script</a>
              ) : (
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{script.previewText}</p>
              )
            ) : (
              <div className="relative">
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{script.previewText}</p>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-50/50 to-gray-50 rounded-lg" />
              </div>
            )}
          </div>
        </div>

        <div className="card flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-brand-600">{formatCurrency(script.price)}</p>
            <p className="text-sm text-gray-500">{script.licenseType === 'EXCLUSIVE' ? 'One-time exclusive license' : 'Non-exclusive license'}</p>
          </div>

          {!isOwner && !hasBought && (
            <Button size="lg" onClick={() => createOrder.mutate()} loading={createOrder.isPending}>
              Buy Now
            </Button>
          )}
          {hasBought && <Badge label="Purchased" variant="green" />}
          {isOwner && <Badge label="Your Script" variant="blue" />}
        </div>
      </div>
    </DashboardLayout>
  );
}
