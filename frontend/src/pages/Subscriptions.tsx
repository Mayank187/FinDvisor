import { useState } from 'react';
import { useSubscriptions, useCreateSubscription, useDeleteSubscription, useCategories, useAccounts } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils/format';
import { Plus, Trash2 } from 'lucide-react';
import type { SubscriptionCreate } from '@/types';

export default function Subscriptions() {
  const { data: subs, isLoading } = useSubscriptions();
  const { data: categories } = useCategories('expense');
  const { data: accounts } = useAccounts();
  const createSub = useCreateSubscription();
  const deleteSub = useDeleteSubscription();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<SubscriptionCreate>>({ frequency: 'monthly', amount: 0 });

  const activeSubs = subs?.filter((s: any) => s.active) || [];
  const totalMonthly = activeSubs.reduce((s: number, sub: any) => {
    const mult: Record<string, number> = { monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
    return s + sub.amount * (mult[sub.frequency] || 1);
  }, 0);
  const totalYearly = activeSubs.reduce((s: number, sub: any) => s + (sub.yearly_cost || 0), 0);

  const handleSubmit = () => {
    if (!form.name || !form.amount) return;
    createSub.mutate(form as SubscriptionCreate, { onSuccess: () => { setShowAdd(false); setForm({ frequency: 'monthly', amount: 0 }); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-6">
          <div><p className="text-xs text-zinc-500">Monthly Cost</p><p className="text-xl font-bold text-zinc-100">{formatCurrency(totalMonthly)}</p></div>
          <div><p className="text-xs text-zinc-500">Yearly Cost</p><p className="text-xl font-bold text-zinc-100">{formatCurrency(totalYearly)}</p></div>
          <div><p className="text-xs text-zinc-500">Active</p><p className="text-xl font-bold text-zinc-100">{activeSubs.length}</p></div>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Subscription</Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 text-left">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Frequency</th>
                <th className="pb-3 font-medium">Yearly Cost</th>
                <th className="pb-3 font-medium">Next Due</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {subs?.map((sub: any) => (
                <tr key={sub.id} className="hover:bg-zinc-800/30">
                  <td className="py-3 text-zinc-200">{sub.name}</td>
                  <td className="py-3 text-zinc-300">{formatCurrency(sub.amount)}</td>
                  <td className="py-3 text-zinc-400 capitalize">{sub.frequency}</td>
                  <td className="py-3 text-zinc-400">{formatCurrency(sub.yearly_cost)}</td>
                  <td className="py-3 text-zinc-400">{sub.next_due_date ? formatDate(sub.next_due_date) : '—'}</td>
                  <td className="py-3">
                    <Badge variant={sub.active ? 'success' : 'neutral'}>{sub.active ? 'Active' : 'Inactive'}</Badge>
                    {sub.autopay && <Badge variant="info" className="ml-1">Auto</Badge>}
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => deleteSub.mutate(sub.id)} className="text-zinc-600 hover:text-rose-400"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {(!subs || subs.length === 0) && <tr><td colSpan={7} className="py-12 text-center text-zinc-600">No subscriptions</td></tr>}
            </tbody>
          </table>
        </Card>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Subscription">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Name</label>
            <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Netflix" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Amount (₹)</label>
              <input type="number" value={form.amount || ''} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Frequency</label>
              <select value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Next Due Date</label>
            <input type="date" value={form.next_due_date || ''} onChange={e => setForm({ ...form, next_due_date: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-400">
            <input type="checkbox" checked={form.autopay || false} onChange={e => setForm({ ...form, autopay: e.target.checked })} className="rounded" /> Autopay enabled
          </label>
          <Button onClick={handleSubmit} className="w-full" loading={createSub.isPending}>Add Subscription</Button>
        </div>
      </Modal>
    </div>
  );
}
