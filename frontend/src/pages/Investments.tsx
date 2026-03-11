import { useState } from 'react';
import { useInvestments, useInvestmentSummary, useCreateInvestment, useDeleteInvestment } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { SpendingChart } from '@/components/charts/SpendingChart';
import { formatCurrency } from '@/utils/format';
import { Plus, Trash2, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import type { InvestmentCreate } from '@/types';

const INV_TYPES = ['sip', 'mutual_fund', 'stock', 'fd', 'rd', 'ppf', 'epf', 'nps', 'gold', 'crypto', 'other'];

export default function Investments() {
  const { data: investments, isLoading } = useInvestments();
  const { data: summary } = useInvestmentSummary();
  const createInv = useCreateInvestment();
  const deleteInv = useDeleteInvestment();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<InvestmentCreate>>({ type: 'sip', invested_amount: 0, current_value: 0, monthly_contribution: 0 });

  const handleSubmit = () => {
    if (!form.name) return;
    createInv.mutate(form as InvestmentCreate, { onSuccess: () => { setShowAdd(false); setForm({ type: 'sip', invested_amount: 0, current_value: 0, monthly_contribution: 0 }); } });
  };

  return (
    <div className="space-y-6">
      {/* Disclaimer */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
        <AlertTriangle size={16} className="text-amber-400 shrink-0" />
        <p className="text-xs text-amber-300">Investment tracking is for personal reference. Returns shown are based on manually entered values.</p>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard label="Total Invested" value={formatCurrency(summary.total_invested)} icon={TrendingUp} />
          <StatCard label="Current Value" value={formatCurrency(summary.total_current_value)} icon={TrendingUp} color="emerald" />
          <StatCard label="Total Return" value={formatCurrency(summary.total_return)} icon={summary.total_return >= 0 ? TrendingUp : TrendingDown} color={summary.total_return >= 0 ? 'emerald' : 'rose'} />
          <StatCard label="Return %" value={`${summary.overall_return_percent}%`} icon={TrendingUp} color={summary.overall_return_percent >= 0 ? 'emerald' : 'rose'} />
        </div>
      )}

      {/* Allocation chart + list */}
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-zinc-400">Portfolio</h3>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Investment</Button>
      </div>

      {summary?.allocation && summary.allocation.length > 0 && (
        <Card title="Allocation by Type">
          <SpendingChart data={summary.allocation.map((a: any) => ({ name: a.type.toUpperCase(), amount: a.value, percent: 0 }))} />
        </Card>
      )}

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {investments?.map((inv: any) => (
            <Card key={inv.id} className="relative group">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-medium text-zinc-200">{inv.name}</p>
                  <Badge variant="info">{inv.type.replace('_', ' ').toUpperCase()}</Badge>
                </div>
                <button onClick={() => deleteInv.mutate(inv.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400"><Trash2 size={14} /></button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                <div><p className="text-zinc-500 text-xs">Invested</p><p className="text-zinc-300">{formatCurrency(inv.invested_amount)}</p></div>
                <div><p className="text-zinc-500 text-xs">Current</p><p className="text-zinc-300">{formatCurrency(inv.current_value)}</p></div>
                <div><p className="text-zinc-500 text-xs">Return</p><p className={inv.return_percent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{inv.return_percent}%</p></div>
                {inv.monthly_contribution > 0 && <div><p className="text-zinc-500 text-xs">Monthly SIP</p><p className="text-zinc-300">{formatCurrency(inv.monthly_contribution)}</p></div>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Investment">
        <div className="space-y-4">
          <div><label className="block text-xs text-zinc-500 mb-1">Name</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Axis Bluechip SIP" /></div>
          <div><label className="block text-xs text-zinc-500 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">{INV_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>)}</select></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs text-zinc-500 mb-1">Invested (₹)</label><input type="number" value={form.invested_amount || ''} onChange={e => setForm({ ...form, invested_amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
            <div><label className="block text-xs text-zinc-500 mb-1">Current (₹)</label><input type="number" value={form.current_value || ''} onChange={e => setForm({ ...form, current_value: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
            <div><label className="block text-xs text-zinc-500 mb-1">Monthly (₹)</label><input type="number" value={form.monthly_contribution || ''} onChange={e => setForm({ ...form, monthly_contribution: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createInv.isPending}>Add Investment</Button>
        </div>
      </Modal>
    </div>
  );
}
