import { useState } from 'react';
import { useGoals, useCreateGoal, useDeleteGoal } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils/format';
import { Plus, Trash2, Target, CheckCircle, AlertTriangle } from 'lucide-react';
import type { GoalCreate } from '@/types';

export default function Goals() {
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const deleteGoal = useDeleteGoal();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<GoalCreate>>({ target_amount: 0, current_amount: 0, monthly_contribution: 0, priority: 'medium' });

  const handleSubmit = () => {
    if (!form.name || !form.target_amount) return;
    createGoal.mutate(form as GoalCreate, { onSuccess: () => { setShowAdd(false); setForm({ target_amount: 0, current_amount: 0, monthly_contribution: 0, priority: 'medium' }); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-zinc-500">{goals?.filter((g: any) => g.status === 'active').length || 0} active goals</p>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Goal</Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals?.map((g: any) => (
            <Card key={g.id} className="relative group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target size={18} className="text-indigo-400" />
                  <div>
                    <p className="font-medium text-zinc-200">{g.name}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant={g.priority === 'high' ? 'danger' : g.priority === 'medium' ? 'warning' : 'neutral'}>{g.priority}</Badge>
                      <Badge variant={g.status === 'active' ? 'success' : 'neutral'}>{g.status}</Badge>
                    </div>
                  </div>
                </div>
                <button onClick={() => deleteGoal.mutate(g.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-400">{formatCurrency(g.current_amount)}</span>
                <span className="text-zinc-500">{formatCurrency(g.target_amount)}</span>
              </div>
              <div className="w-full h-2.5 bg-zinc-800 rounded-full mb-2">
                <div className="h-2.5 rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.min(g.percent_complete, 100)}%` }} />
              </div>
              <div className="flex justify-between text-xs text-zinc-500">
                <span>{g.percent_complete}% complete</span>
                <span className="flex items-center gap-1">
                  {g.on_track ? <CheckCircle size={12} className="text-emerald-400" /> : <AlertTriangle size={12} className="text-amber-400" />}
                  {g.months_remaining != null ? `${g.months_remaining} months left` : 'No timeline set'}
                </span>
              </div>
              {g.monthly_contribution > 0 && (
                <p className="text-xs text-zinc-500 mt-2">Contributing {formatCurrency(g.monthly_contribution)}/month</p>
              )}
              {g.target_date && <p className="text-xs text-zinc-500">Target: {formatDate(g.target_date)}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Goal">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Goal Name</label>
            <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Emergency Fund" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Target Amount (₹)</label>
              <input type="number" value={form.target_amount || ''} onChange={e => setForm({ ...form, target_amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Current Amount (₹)</label>
              <input type="number" value={form.current_amount || ''} onChange={e => setForm({ ...form, current_amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Monthly Contribution (₹)</label>
              <input type="number" value={form.monthly_contribution || ''} onChange={e => setForm({ ...form, monthly_contribution: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Target Date</label>
              <input type="date" value={form.target_date || ''} onChange={e => setForm({ ...form, target_date: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Priority</label>
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createGoal.isPending}>Add Goal</Button>
        </div>
      </Modal>
    </div>
  );
}
