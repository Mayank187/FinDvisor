import { useState } from 'react';
import { useIncomeVsExpense, useSavingsRate } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart';
import { TrendChart } from '@/components/charts/TrendChart';
import { formatCurrency } from '@/utils/format';

const PERIODS = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '12 Months', value: 12 },
];

export default function Reports() {
  const [months, setMonths] = useState(6);
  const [tab, setTab] = useState<'income-expense' | 'savings'>('income-expense');
  const { data: ieData } = useIncomeVsExpense(months);
  const { data: savingsData } = useSavingsRate(months);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex bg-zinc-800 rounded-lg p-0.5">
          <button onClick={() => setTab('income-expense')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${tab === 'income-expense' ? 'bg-zinc-700 text-zinc-200' : 'text-zinc-500 hover:text-zinc-400'}`}>Income vs Expense</button>
          <button onClick={() => setTab('savings')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${tab === 'savings' ? 'bg-zinc-700 text-zinc-200' : 'text-zinc-500 hover:text-zinc-400'}`}>Savings Rate</button>
        </div>
        <div className="flex gap-2">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setMonths(p.value)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${months === p.value ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-300'}`}>{p.label}</button>
          ))}
        </div>
      </div>

      {tab === 'income-expense' && (
        <>
          <Card title="Income vs Expense">
            {ieData && <IncomeExpenseChart data={ieData.map((d: any) => ({ month: d.month, income: d.income, expense: d.expense }))} />}
          </Card>
          <Card title="Monthly Breakdown">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-zinc-800 text-zinc-500"><th className="pb-2 text-left">Month</th><th className="pb-2 text-right">Income</th><th className="pb-2 text-right">Expense</th><th className="pb-2 text-right">Savings</th></tr></thead>
              <tbody className="divide-y divide-zinc-800/50">
                {ieData?.map((d: any) => (
                  <tr key={d.month}>
                    <td className="py-2 text-zinc-400">{d.month}</td>
                    <td className="py-2 text-right text-emerald-400">{formatCurrency(d.income)}</td>
                    <td className="py-2 text-right text-rose-400">{formatCurrency(d.expense)}</td>
                    <td className={`py-2 text-right ${d.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatCurrency(d.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {tab === 'savings' && (
        <Card title="Savings Rate Trend">
          {savingsData && (
            <TrendChart data={savingsData.map((d: any) => ({ month: d.month, rate: d.rate }))} dataKey="rate" xKey="month" />
          )}
          <table className="w-full text-sm mt-4">
            <thead><tr className="border-b border-zinc-800 text-zinc-500"><th className="pb-2 text-left">Month</th><th className="pb-2 text-right">Income</th><th className="pb-2 text-right">Expenses</th><th className="pb-2 text-right">Savings</th><th className="pb-2 text-right">Rate</th></tr></thead>
            <tbody className="divide-y divide-zinc-800/50">
              {savingsData?.map((d: any) => (
                <tr key={d.month}>
                  <td className="py-2 text-zinc-400">{d.month}</td>
                  <td className="py-2 text-right text-zinc-300">{formatCurrency(d.income)}</td>
                  <td className="py-2 text-right text-zinc-300">{formatCurrency(d.expenses)}</td>
                  <td className="py-2 text-right text-zinc-300">{formatCurrency(d.savings)}</td>
                  <td className={`py-2 text-right font-medium ${d.rate >= 20 ? 'text-emerald-400' : d.rate >= 10 ? 'text-amber-400' : 'text-rose-400'}`}>{d.rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
