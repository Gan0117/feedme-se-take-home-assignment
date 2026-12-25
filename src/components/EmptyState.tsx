import type { ReactNode } from 'react';

interface EmptyStateProps {
  illustration?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  illustration,
  title,
  description,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-8 px-4' : 'py-12 px-6'
      }`}
    >
      {illustration && <div className="mb-3">{illustration}</div>}
      <h3 className={`font-bold text-ink-primary ${compact ? 'text-sm' : 'text-lg'}`}>{title}</h3>
      <p className={`mt-1 max-w-sm text-ink-secondary ${compact ? 'text-xs' : 'text-sm'}`}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
