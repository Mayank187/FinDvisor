import { useState } from 'react';
import { useBudgets, useCreateBudget, useDeleteBudget, useCategories } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, getMonthString } from '@/utils/format';
import { Plus, Trash2 } from 'lucide-react';
import type { BudgetCreate } from '@/types';

export default function Budgets() {
  const [month, setMonth] = useState(getMonthString());
  const { data: budgets, isLoading } = useBudgets(month);
  const { data: categories } = useCategories('expense');
  const createBudget = useCreateBudget();
  const deleteBudget = useDeleteBudget();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<BudgetCreate>>({ month, amount: 0, alert_threshold: 80 });

  const totalBudget = budgets?.reduce((s: number, b: any) => s + b.amount, 0) || 0;
  const totalSpent = budgets?.reduce((s: number, b: any) => s + b.spent, 0) || 0;
  const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const handleSubmit = () => {
    if (!form.category_id || !form.amount) return;
    createBudget.mutate({ ...form, month } as BudgetCreate, { onSuccess: () => { setShowAdd(false); setForm({ month, amount: 0, alert_threshold: 80 }); } });
  };

  const pctColor = (pct: number) => pct >= 90 ? 'bg-rose-500' : pct >= 75 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300" />
          <div>
            <p className="text-sm text-zinc-500">Overall: {formatCurrency(totalSpent)} / {formatCurrency(totalBudget)}</p>
            <div className="w-48 h-2 bg-zinc-800 rounded-full mt-1">
              <div className={`h-2 rounded-full ${pctColor(overallPct)} transition-all`} style={{ width: `${Math.min(overallPct, 100)}%` }} />
            </div>
          </div>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Budget</Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : budgets?.length === 0 ? (
        <Card><p className="text-center text-zinc-500 py-8">No budgets set for this month. Add one to start tracking.</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets?.map((b: any) => (
            <Card key={b.id} className="relative group">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-medium text-zinc-200">{b.category_name || `Category #${b.category_id}`}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{b.percent_used}% used</p>
                </div>
                <button onClick={() => deleteBudget.mutate(b.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-400">{formatCurrency(b.spent)}</span>
                <span className="text-zinc-500">{formatCurrency(b.amount)}</span>
              </div>
              <div className="w-full h-2.5 bg-zinc-800 rounded-full">
                <div className={`h-2.5 rounded-full ${pctColor(b.percent_used)} transition-all`} style={{ width: `${Math.min(b.percent_used, 100)}%` }} />
              </div>
              <p className={`text-xs mt-2 ${b.remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {b.remaining >= 0 ? `${formatCurrency(b.remaining)} remaining` : `${formatCurrency(Math.abs(b.remaining))} over budget`}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Budget">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Category</label>
            <select value={form.category_id || ''} onChange={e => setForm({ ...form, category_id: Number(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
              <option value="">Select category...</option>
              {categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Budget Amount (₹)</label>
            <input type="number" value={form.amount || ''} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createBudget.isPending}>Add Budget</Button>
        </div>
      </Modal>
    </div>
  );
}
