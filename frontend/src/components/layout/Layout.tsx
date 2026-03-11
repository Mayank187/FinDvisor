import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/accounts': 'Accounts',
  '/budgets': 'Budgets',
  '/goals': 'Goals',
  '/subscriptions': 'Subscriptions',
  '/investments': 'Investments',
  '/liabilities': 'Liabilities',
  '/reports': 'Reports',
  '/advisor': 'AI Advisor',
  '/insights': 'Insights',
  '/settings': 'Settings',
};

export default function Layout() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Findvisor';

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Sidebar />
      <div className="flex-1 ml-60">
        <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/50 h-14 flex items-center px-6">
          <h1 className="text-lg font-semibold text-zinc-100">{title}</h1>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
