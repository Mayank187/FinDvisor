import { useState } from 'react';
import { useTransactions, useCreateTransaction, useDeleteTransaction, useCategories, useAccounts } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils/format';
import { Plus, Search, Trash2, Edit2 } from 'lucide-react';
import type { TransactionFilters, TransactionCreate } from '@/types';

const PAYMENT_METHODS = ['upi', 'card', 'bank_transfer', 'cash', 'wallet', 'emi'];
const TXN_TYPES = ['expense', 'income', 'transfer', 'investment', 'loan_payment', 'refund'];

export default function Transactions() {
  const [filters, setFilters] = useState<TransactionFilters>({ page: 1, limit: 20 });
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const { data, isLoading } = useTransactions({ ...filters, search: search || undefined });
  const { data: categories } = useCategories();
  const { data: accounts } = useAccounts();
  const createTxn = useCreateTransaction();
  const deleteTxn = useDeleteTransaction();

  const [form, setForm] = useState<Partial<TransactionCreate>>({
    date: new Date().toISOString().slice(0, 10),
    type: 'expense',
    amount: 0,
    account_id: 1,
  });

  const handleSubmit = () => {
    if (!form.amount || !form.account_id) return;
    createTxn.mutate(form as TransactionCreate, {
      onSuccess: () => {
        setShowAdd(false);
        setForm({ date: new Date().toISOString().slice(0, 10), type: 'expense', amount: 0, account_id: 1 });
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-600 focus:border-indigo-500 outline-none"
          />
        </div>
        <select
          value={filters.type || ''}
          onChange={(e) => setFilters({ ...filters, type: e.target.value || undefined, page: 1 })}
          className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300"
        >
          <option value="">All Types</option>
          {TXN_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
        </select>
        <select
          value={filters.category_id || ''}
          onChange={(e) => setFilters({ ...filters, category_id: e.target.value ? Number(e.target.value) : undefined, page: 1 })}
          className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300"
        >
          <option value="">All Categories</option>
          {categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add
        </Button>
      </div>

      {/* Table */}
      <Card>
        {isLoading ? (
          <div className="text-center py-12 text-zinc-500">Loading...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 text-left">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Description</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Account</th>
                    <th className="pb-3 font-medium">Payment</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {data?.items?.map((txn: any) => (
                    <tr key={txn.id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="py-3 text-zinc-400">{formatDate(txn.date)}</td>
                      <td className="py-3 text-zinc-200">{txn.description || txn.merchant || '—'}</td>
                      <td className="py-3"><Badge variant="neutral">{txn.category_name || '—'}</Badge></td>
                      <td className="py-3 text-zinc-400">{txn.account_name || '—'}</td>
                      <td className="py-3 text-zinc-500 uppercase text-xs">{txn.payment_method || '—'}</td>
                      <td className={`py-3 text-right font-medium ${txn.type === 'income' ? 'text-emerald-400' : txn.type === 'expense' ? 'text-rose-400' : 'text-zinc-300'}`}>
                        {txn.type === 'income' ? '+' : txn.type === 'expense' ? '-' : ''}{formatCurrency(txn.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <button onClick={() => deleteTxn.mutate(txn.id)} className="text-zinc-600 hover:text-rose-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!data?.items || data.items.length === 0) && (
                    <tr><td colSpan={7} className="py-12 text-center text-zinc-600">No transactions found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {data && data.total > data.limit && (
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <span className="text-xs text-zinc-500">
                  Showing {(data.page - 1) * data.limit + 1}–{Math.min(data.page * data.limit, data.total)} of {data.total}
                </span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={data.page <= 1} onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}>Prev</Button>
                  <Button variant="secondary" size="sm" disabled={data.page * data.limit >= data.total} onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Add Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Transaction">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Date</label>
              <input type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Amount (₹)</label>
              <input type="number" value={form.amount || ''} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Type</label>
              <select value={form.type || 'expense'} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                {TXN_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Category</label>
              <select value={form.category_id || ''} onChange={e => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : undefined })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                <option value="">Select...</option>
                {categories?.filter((c: any) => c.type === (form.type === 'income' ? 'income' : 'expense')).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Account</label>
              <select value={form.account_id || ''} onChange={e => setForm({ ...form, account_id: Number(e.target.value) })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                <option value="">Select...</option>
                {accounts?.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Payment Method</label>
              <select value={form.payment_method || ''} onChange={e => setForm({ ...form, payment_method: e.target.value || undefined })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100">
                <option value="">Select...</option>
                {PAYMENT_METHODS.map(p => <option key={p} value={p}>{p.replace('_', ' ').toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Description</label>
            <input type="text" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Lunch at office" />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Merchant</label>
            <input type="text" value={form.merchant || ''} onChange={e => setForm({ ...form, merchant: e.target.value })} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100" placeholder="e.g., Swiggy" />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Notes</label>
            <textarea value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 resize-none" />
          </div>
          <Button onClick={handleSubmit} className="w-full" loading={createTxn.isPending}>Add Transaction</Button>
        </div>
      </Modal>
    </div>
  );
}
