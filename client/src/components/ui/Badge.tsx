import { cn } from '@/lib/utils';

type BadgeVariant = 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'orange' | 'violet';

const variantClasses: Record<BadgeVariant, string> = {
  green:  'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  red:    'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  yellow: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  blue:   'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  gray:   'bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200',
  orange: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const dotColors: Record<BadgeVariant, string> = {
  green: 'bg-emerald-500', red: 'bg-rose-500', yellow: 'bg-amber-500',
  blue: 'bg-sky-500', gray: 'bg-zinc-400', orange: 'bg-brand-500', violet: 'bg-violet-500',
};

export default function Badge({ label, variant = 'gray', dot = false, className }: BadgeProps) {
  return (
    <span className={cn('badge', variantClasses[variant], className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {label}
    </span>
  );
}

export function statusBadge(status: string) {
  const map: Record<string, BadgeVariant> = {
    PENDING: 'yellow', APPROVED: 'green', REJECTED: 'red',
    OPEN: 'blue', IN_PROGRESS: 'orange', CLOSED: 'gray', ARCHIVED: 'gray',
    PAID: 'green', CREATED: 'yellow', FAILED: 'red',
    ACTIVE: 'green', REMOVED: 'red',
  };
  return <Badge label={status.replace('_', ' ')} variant={map[status] ?? 'gray'} dot />;
}
