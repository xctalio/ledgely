import { normalizeResult } from '@/lib/trade-metrics';
import { TradeResult } from '@/types/trade';

interface ResultBadgeProps {
  result: unknown;
  size?: 'sm' | 'md';
  long?: boolean;
  className?: string;
}

const LONG_LABELS: Record<TradeResult, string> = {
  WIN: 'Winning trade',
  LOSS: 'Losing trade',
  BE: 'Breakeven',
};

export function ResultBadge({ result, size = 'sm', long = false, className = '' }: ResultBadgeProps) {
  const normalized = normalizeResult(result);
  const tone =
    normalized === 'WIN'
      ? 'bg-zinc-950 text-white shadow-sm shadow-black/10 dark:bg-white dark:text-zinc-950 dark:shadow-white/10'
      : normalized === 'LOSS'
        ? 'border border-black/15 text-zinc-600 dark:border-white/20 dark:text-zinc-300'
        : 'bg-black/[0.05] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300';

  const sizing = size === 'md' ? 'px-2.5 py-1 text-[11px]' : 'px-2 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md font-semibold tracking-wide ${tone} ${sizing} ${className}`}
    >
      {long ? LONG_LABELS[normalized] : normalized}
    </span>
  );
}
