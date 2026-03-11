import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, Percent, Plus, Bot, FileBarChart, AlertCircle } from 'lucide-react';
import { useDashboard, useIncomeVsExpense } from '@/hooks/useApi';
import { formatCurrency, formatPercent, getMonthString, formatDate } from '@/utils/format';
import StatCard from '@/components/ui/StatCard';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import SpendingChart from '@/components/charts/SpendingChart';
import IncomeExpenseChart from '@/components/charts/IncomeExpenseChart';
import { cn } from '@/utils/format';

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}

export default function Dashboard() {
  const [month] = useState(getMonthString());
  const { data, isLoading } = useDashboard(month);
  const { data: incomeExpenseData } = useIncomeVsExpense(6);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const d = data;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Wallet} label="Total Balance" value={formatCurrency(d?.total_balance ?? 0)} color="indigo" />
        <StatCard icon={TrendingUp} label="Month Income" value={formatCurrency(d?.month_income ?? 0)} color="emerald" trend={d?.savings_rate ? { value: d.savings_rate, positive: true } : undefined} />
        <StatCard icon={TrendingDown} label="Month Expenses" value={formatCurrency(d?.month_expenses ?? 0)} color="rose" />
        <StatCard icon={Percent} label="Savings Rate" value={formatPercent(d?.savings_rate ?? 0)} color="amber" trend={d?.savings_rate !== undefined ? { value: d.savings_rate, positive: d.savings_rate > 0 } : undefined} />
      </div>

      {/* Row 2: Spending + Budget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Spending by Category" subtitle="This month">
          <SpendingChart data={d?.top_categories ?? []} />
        </Card>

        <Card title="Budget Progress">
          {d?.budget_total ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Overall</span>
                  <span>{formatCurrency(d.budget_used)} / {formatCurrency(d.budget_total)}</span>
                </div>
                <div className="w-full bg-zinc-800 rounded-full h-2.5">
                  <div
                    className={cn('h-2.5 rounded-full transition-all', d.budget_used / d.budget_total > 0.9 ? 'bg-red-500' : d.budget_used / d.budget_total > 0.75 ? 'bg-amber-500' : 'bg-emerald-500')}
                    style={{ width: `${Math.min(100, (d.budget_used / d.budget_total) * 100)}%` }}
                  />
                </div>
              </div>
              {d.goal_progress?.slice(0, 4).map(goal => (
                <div key={goal.id}>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>{goal.name}</span>
                    <span>{formatPercent(goal.percent_complete ?? 0)}</span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.min(100, goal.percent_complete ?? 0)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 text-sm text-center py-8">No budgets set up yet</p>
          )}
        </Card>
      </div>

      {/* Row 3: Income vs Expense + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Income vs Expense" subtitle="Last 6 months">
          <IncomeExpenseChart data={incomeExpenseData ?? []} />
        </Card>

        <Card title="Goal Progress">
          {d?.goal_progress?.length ? (
            <div className="space-y-3">
              {d.goal_progress.map(goal => (
                <div key={goal.id} className="bg-zinc-800/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-zinc-200">{goal.name}</span>
                    <Badge variant={goal.on_track ? 'success' : 'warning'}>{goal.on_track ? 'On Track' : 'Behind'}</Badge>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500 mb-1">
                    <span>{formatCurrency(goal.current_amount)}</span>
                    <span>{formatCurrency(goal.target_amount)}</span>
                  </div>
                  <div className="w-full bg-zinc-700 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${Math.min(100, goal.percent_complete ?? 0)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 text-sm text-center py-8">No goals set</p>
          )}
        </Card>
      </div>

      {/* Row 4: Upcoming Bills + AI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Upcoming Bills">
          {d?.upcoming_bills?.length ? (
            <div className="space-y-2">
              {d.upcoming_bills.map(bill => (
                <div key={bill.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50 last:border-0">
                  <div>
                    <p className="text-sm text-zinc-200">{bill.name}</p>
                    <p className="text-xs text-zinc-500">{bill.next_due_date ? formatDate(bill.next_due_date) : 'No date'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-200">{formatCurrency(bill.amount)}</span>
                    {bill.autopay && <Badge variant="info">Auto</Badge>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 text-sm text-center py-8">No upcoming bills</p>
          )}
        </Card>

        <Card title="AI Summary" action={<Badge variant="info"><AlertCircle size={10} className="mr-1" />AI Generated</Badge>}>
          {d?.ai_summary ? (
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{d.ai_summary}</p>
          ) : (
            <p className="text-zinc-500 text-sm text-center py-8">AI summary will appear here after analysis</p>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('/transactions')}><Plus size={16} /> Add Transaction</Button>
        <Button variant="secondary" onClick={() => navigate('/advisor')}><Bot size={16} /> Ask AI</Button>
        <Button variant="secondary" onClick={() => navigate('/reports')}><FileBarChart size={16} /> View Reports</Button>
      </div>
    </div>
  );
}
