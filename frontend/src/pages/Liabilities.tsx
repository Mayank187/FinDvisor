import { useState } from 'react';
import { useLiabilities, useCreateLiability, useDeleteLiability } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils/format';
import { Plus, Trash2 } from 'lucide-react';
import type { LiabilityCreate } from '@/types';

const LOAN_TYPES = ['home_loan', 'vehicle_loan', 'personal_loan', 'credit_card', 'other'];

export default function Liabilities() {
  const { data: liabilities, isLoading } = useLiabilities();
  const createLiab = useCreateLiability();
  const deleteLiab = useDeleteLiability();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<LiabilityCreate>>({ type: 'personal_loan', interest_rate: 0, tenure_months: 12, emi: 0, outstanding_balance: 0, principal: 0 });

  const totalOutstanding = liabilities?.reduce((s: number, l: any) => s + l.outstanding_balance, 0) || 0;
  const totalEmi = liabilities?.reduce((s: number, l: any) => s + l.emi, 0) || 0;

  const handleSubmit = () => {
    if (!form.name || !form.principal) return;
    createLiab.mutate(form as LiabilityCreate, { onSuccess: () => { setShowAdd(false); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-6">
          <div><p className="text-xs text-zinc-500">Total Outstanding</p><p className="text-xl font-bold text-rose-400">{formatCurrency(totalOutstanding)}</p></div>
          <div><p className="text-xs text-zinc-500">Monthly EMI</p><p className="text-xl font-bold text-zinc-100">{formatCurrency(totalEmi)}</p></div>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Liability</Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {liabilities?.map((l: any) => {
            const paidPct = l.principal > 0 ? Math.round(l.total_paid / l.principal * 100) : 0;
            return (
              <Card key={l.id} className="relative group">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-medium text-zinc-200">{l.name}</p>
                    <Badge variant="warning">{l.type.replace('_', ' ')}</Badge>
                  </div>
                  <button onClick={() => deleteLiab.mutate(l.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400"><Trash2 size={14} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div><p className="text-zinc-500 text-xs">Principal</p><p className="text-zinc-300">{formatCurrency(l.principal)}</p></div>
                  <div><p className="text-zinc-500 text-xs">Outstanding</p><p className="text-rose-400">{formatCurrency(l.outstanding_balance)}</p></div>
                  <div><p className="text-zinc-500 text-xs">EMI</p><p className="text-zinc-300">{formatCurrency(l.emi)}/mo</p></div>
                  <div><p className="text-zinc-500 text-xs">Interest Rate</p><p className="text-zinc-300">{l.interest_rate}%</p></div>
                  <div><p className="text-zinc-500 text-xs">Remaining</p><p className="text-zinc-300">{l.remaining_months} months</p></div>
                  <div><p className="text-zinc-500 text-xs">Total Interest</p><p className="text-amber-400">{formatCurrency(l.total_interest)}</p></div>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full">
                  <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${paidPct}%` }} />
                </div>
                <p className="text-xs text-zinc-500 mt-1">{paidPct}% paid off</p>
              </Card>
            );
          })}
          {(!liabilities || liabilities.length === 0) && (
            <Card><p className="text-center text-zinc-500 py-8">No liabilities. Great job staying debt-free!</p></Card>
          )}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Liability">
        <div className="space-y-4">
          <div><label className="block text-xs text-zinc-500 mb-1">Name</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Home Loan - SBI" /></div>
          <div><label className="block text-xs text-zinc-500 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">{LOAN_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-zinc-500 mb-1">Principal (₹)</label><input type="number" value={form.principal || ''} onChange={e => setForm({ ...form, principal: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
            <div><label className="block text-xs text-zinc-500 mb-1">Outstanding (₹)</label><input type="number" value={form.outstanding_balance || ''} onChange={e => setForm({ ...form, outstanding_balance: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs text-zinc-500 mb-1">Rate %</label><input type="number" step="0.1" value={form.interest_rate || ''} onChange={e => setForm({ ...form, interest_rate: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
            <div><label className="block text-xs text-zinc-500 mb-1">Tenure (mo)</label><input type="number" value={form.tenure_months || ''} onChange={e => setForm({ ...form, tenure_months: parseInt(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
            <div><label className="block text-xs text-zinc-500 mb-1">EMI (₹)</label><input type="number" value={form.emi || ''} onChange={e => setForm({ ...form, emi: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" /></div>
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createLiab.isPending}>Add Liability</Button>
        </div>
      </Modal>
    </div>
  );
}
