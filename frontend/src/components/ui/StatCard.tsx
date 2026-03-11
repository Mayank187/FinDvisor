import { cn } from '@/utils/format';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  trend?: { value: number; positive: boolean };
  color?: 'indigo' | 'emerald' | 'rose' | 'amber' | 'blue';
}

const iconColors = {
  indigo: 'bg-indigo-500/15 text-indigo-400',
  emerald: 'bg-emerald-500/15 text-emerald-400',
  rose: 'bg-rose-500/15 text-rose-400',
  amber: 'bg-amber-500/15 text-amber-400',
  blue: 'bg-blue-500/15 text-blue-400',
};

export { StatCard };
export default function StatCard({ icon: Icon, label, value, trend, color = 'indigo' }: StatCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 animate-fade-in-up">
      <div className="flex items-center justify-between mb-3">
        <div className={cn('p-2 rounded-lg', iconColors[color])}>
          <Icon size={18} />
        </div>
        {trend && (
          <div className={cn('flex items-center gap-1 text-xs font-medium', trend.positive ? 'text-emerald-400' : 'text-rose-400')}>
            {trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend.value).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-zinc-100 tracking-tight">{value}</p>
      <p className="text-xs text-zinc-500 mt-1">{label}</p>
    </div>
  );
}
