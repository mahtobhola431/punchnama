import { cn } from '@/lib/utils';

type BadgeVariant = 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'orange';

const variantClasses: Record<BadgeVariant, string> = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-700',
  orange: 'bg-brand-100 text-brand-800',
};

export default function Badge({ label, variant = 'gray' }: { label: string; variant?: BadgeVariant }) {
  return <span className={cn('badge', variantClasses[variant])}>{label}</span>;
}

export function statusBadge(status: string) {
  const map: Record<string, BadgeVariant> = {
    PENDING: 'yellow', APPROVED: 'green', REJECTED: 'red',
    OPEN: 'blue', IN_PROGRESS: 'orange', CLOSED: 'gray', ARCHIVED: 'gray',
    PAID: 'green', CREATED: 'yellow', FAILED: 'red',
    ACTIVE: 'green', REMOVED: 'red',
  };
  return <Badge label={status} variant={map[status] ?? 'gray'} />;
}
