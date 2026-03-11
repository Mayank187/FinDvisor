import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/format';
import {
  TrendingUp, LayoutDashboard, ArrowLeftRight, Landmark, Wallet,
  PieChart, Target, CreditCard, BarChart3, Scale,
  Bot, Lightbulb, FileBarChart, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const navSections = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    label: 'MONEY',
    items: [
      { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
      { to: '/accounts', icon: Landmark, label: 'Accounts' },
    ],
  },
  {
    label: 'PLANNING',
    items: [
      { to: '/budgets', icon: PieChart, label: 'Budgets' },
      { to: '/goals', icon: Target, label: 'Goals' },
      { to: '/subscriptions', icon: CreditCard, label: 'Subscriptions' },
    ],
  },
  {
    label: 'WEALTH',
    items: [
      { to: '/investments', icon: BarChart3, label: 'Investments' },
      { to: '/liabilities', icon: Scale, label: 'Liabilities' },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { to: '/advisor', icon: Bot, label: 'AI Advisor' },
      { to: '/insights', icon: Lightbulb, label: 'Insights' },
      { to: '/reports', icon: FileBarChart, label: 'Reports' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { to: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={cn('fixed left-0 top-0 h-full bg-zinc-900 border-r border-zinc-800 flex flex-col transition-all duration-200 z-40', collapsed ? 'w-16' : 'w-60')}>
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-zinc-800 shrink-0">
        <div className="bg-indigo-600 p-1.5 rounded-lg">
          <TrendingUp size={18} className="text-white" />
        </div>
        {!collapsed && <span className="text-base font-bold text-zinc-100 tracking-tight">Findvisor</span>}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {navSections.map(section => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{section.label}</p>
            )}
            <div className="space-y-0.5">
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800',
                    collapsed && 'justify-center px-0'
                  )}
                >
                  <item.icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center h-10 border-t border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
