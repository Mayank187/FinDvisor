import { useState } from 'react';
import { useAccounts, useCreateAccount, useDeleteAccount } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/utils/format';
import { Plus, Trash2, Landmark, Wallet, CreditCard, PiggyBank, TrendingUp } from 'lucide-react';
import type { AccountCreate } from '@/types';

const ACCOUNT_TYPES = ['savings', 'current', 'cash', 'credit_card', 'wallet', 'loan', 'investment', 'emergency'];

const typeIcons: Record<string, any> = {
  savings: PiggyBank, current: Landmark, cash: Wallet, credit_card: CreditCard,
  wallet: Wallet, loan: Landmark, investment: TrendingUp, emergency: PiggyBank,
};
const typeColors: Record<string, string> = {
  savings: 'text-emerald-400', current: 'text-blue-400', cash: 'text-amber-400',
  credit_card: 'text-rose-400', wallet: 'text-purple-400', loan: 'text-red-400',
  investment: 'text-indigo-400', emergency: 'text-emerald-400',
};

export default function Accounts() {
  const { data: accounts, isLoading } = useAccounts();
  const createAcc = useCreateAccount();
  const deleteAcc = useDeleteAccount();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<AccountCreate>>({ type: 'savings', opening_balance: 0 });

  const totalBalance = accounts?.reduce((s: number, a: any) => s + (a.include_in_net_worth ? a.current_balance : 0), 0) || 0;

  const handleSubmit = () => {
    if (!form.name) return;
    createAcc.mutate(form as AccountCreate, { onSuccess: () => { setShowAdd(false); setForm({ type: 'savings', opening_balance: 0 }); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-zinc-500 text-sm">Total Balance (Net Worth Accounts)</p>
          <p className="text-3xl font-bold text-zinc-100">{formatCurrency(totalBalance)}</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Account</Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts?.map((acc: any) => {
            const Icon = typeIcons[acc.type] || Landmark;
            return (
              <Card key={acc.id} className="relative group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-zinc-800 ${typeColors[acc.type]}`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-zinc-200">{acc.name}</p>
                      <p className="text-xs text-zinc-500">{acc.institution || acc.type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <button onClick={() => deleteAcc.mutate(acc.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-2xl font-bold text-zinc-100 mb-2">{formatCurrency(acc.current_balance)}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={acc.include_in_net_worth ? 'success' : 'neutral'}>{acc.include_in_net_worth ? 'In Net Worth' : 'Excluded'}</Badge>
                  <Badge variant="info">{acc.type.replace('_', ' ')}</Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Account">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Name</label>
            <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., HDFC Savings" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Opening Balance (₹)</label>
              <input type="number" value={form.opening_balance || ''} onChange={e => setForm({ ...form, opening_balance: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Institution</label>
            <input type="text" value={form.institution || ''} onChange={e => setForm({ ...form, institution: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., HDFC Bank" />
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createAcc.isPending}>Add Account</Button>
        </div>
      </Modal>
    </div>
  );
}
