import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/utils/format';
import type { IncomeVsExpense } from '@/types';

interface IncomeExpenseChartProps {
  data: IncomeVsExpense[];
}

export { IncomeExpenseChart };
export default function IncomeExpenseChart({ data }: IncomeExpenseChartProps) {
  if (!data.length) {
    return <div className="flex items-center justify-center h-64 text-zinc-500 text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis dataKey="month" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={{ stroke: '#3f3f46' }} />
        <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={{ stroke: '#3f3f46' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip
          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '0.5rem', fontSize: '0.75rem' }}
          itemStyle={{ color: '#e4e4e7' }}
          formatter={(value: number) => formatCurrency(value)}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '0.7rem' }} />
        <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
        <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Expense" />
      </BarChart>
    </ResponsiveContainer>
  );
}
