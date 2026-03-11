import { useState } from 'react';
import { useInsights, useGenerateInsights, useMarkInsightRead } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Lightbulb, AlertTriangle, TrendingDown, Target, CreditCard, Sparkles } from 'lucide-react';
import { formatDate } from '@/utils/format';

const typeIcons: Record<string, any> = {
  anomaly: AlertTriangle, budget_warning: TrendingDown, savings_opportunity: Sparkles,
  goal_delay: Target, debt_risk: CreditCard, general: Lightbulb, coaching: Lightbulb,
  subscription_waste: CreditCard, summary: Sparkles,
};
const severityColors: Record<string, 'info' | 'warning' | 'danger'> = {
  info: 'info', warning: 'warning', alert: 'danger',
};

export default function Insights() {
  const { data: insights, isLoading } = useInsights();
  const generateInsights = useGenerateInsights();
  const markRead = useMarkInsightRead();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const handleClick = (id: number, isRead: boolean) => {
    setExpandedId(expandedId === id ? null : id);
    if (!isRead) markRead.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{insights?.filter((i: any) => !i.is_read).length || 0} unread insights</p>
        <Button onClick={() => generateInsights.mutate()} loading={generateInsights.isPending}>
          <Sparkles size={16} /> Generate Insights
        </Button>
      </div>

      {isLoading ? (
        <div className="text-zinc-500 text-center py-12">Loading...</div>
      ) : (!insights || insights.length === 0) ? (
        <Card><p className="text-center text-zinc-500 py-12">No insights yet. Click "Generate Insights" to analyze your finances.</p></Card>
      ) : (
        <div className="space-y-3">
          {insights.map((insight: any) => {
            const Icon = typeIcons[insight.type] || Lightbulb;
            const isExpanded = expandedId === insight.id;
            return (
              <div
                key={insight.id}
                onClick={() => handleClick(insight.id, insight.is_read)}
                className={`bg-zinc-900 border rounded-xl p-4 cursor-pointer transition-all ${insight.is_read ? 'border-zinc-800' : 'border-indigo-500/30 bg-indigo-500/5'}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${insight.severity === 'alert' ? 'bg-rose-500/10 text-rose-400' : insight.severity === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`text-sm font-medium ${insight.is_read ? 'text-zinc-400' : 'text-zinc-200'}`}>{insight.title}</p>
                      <Badge variant={severityColors[insight.severity] || 'info'}>{insight.severity}</Badge>
                      {!insight.is_read && <span className="w-2 h-2 rounded-full bg-indigo-400" />}
                    </div>
                    <p className={`text-xs text-zinc-500 ${isExpanded ? '' : 'line-clamp-2'}`}>{insight.content}</p>
                    <p className="text-[10px] text-zinc-600 mt-2">{formatDate(insight.created_at)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
