import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/utils/format';

interface SpendingChartProps {
  data: { name: string; amount: number; percent: number }[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

export { SpendingChart };
export default function SpendingChart({ data }: SpendingChartProps) {
  if (!data.length) {
    return <div className="flex items-center justify-center h-64 text-zinc-500 text-sm">No spending data</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="amount"
          nameKey="name"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '0.5rem', fontSize: '0.75rem' }}
          itemStyle={{ color: '#e4e4e7' }}
          formatter={(value: number) => formatCurrency(value)}
        />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '0.7rem', color: '#a1a1aa' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
