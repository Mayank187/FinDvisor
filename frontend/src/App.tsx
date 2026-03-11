import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Accounts from './pages/Accounts';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Subscriptions from './pages/Subscriptions';
import Investments from './pages/Investments';
import Liabilities from './pages/Liabilities';
import Reports from './pages/Reports';
import Advisor from './pages/Advisor';
import Insights from './pages/Insights';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/investments" element={<Investments />} />
        <Route path="/liabilities" element={<Liabilities />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/advisor" element={<Advisor />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
